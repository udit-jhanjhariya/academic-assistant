import os
import uuid
from flask import Flask, request, jsonify, session
from flask_cors import CORS
from werkzeug.utils import secure_filename
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_google_genai import GoogleGenerativeAIEmbeddings, ChatGoogleGenerativeAI
from langchain_community.vectorstores import FAISS
from langchain_core.prompts import ChatPromptTemplate
from dotenv import load_dotenv

# Load secret environment variables (like API keys) from a .env file
load_dotenv()

# Serve static files from the React build directory
app = Flask(__name__, static_folder='ui/dist', static_url_path='/')
app.secret_key = os.environ.get("SECRET_KEY", "academic-assistant-super-secret-key")
# Enable CORS so our HTML frontend can talk to this API
CORS(app)

# Enforce a 50MB maximum file upload size
app.config['MAX_CONTENT_LENGTH'] = 50 * 1024 * 1024

@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve(path):
    # If the path is an API route, this catch-all shouldn't handle it, 
    # but Flask routes are matched specifically first.
    if path != "" and os.path.exists(os.path.join(app.static_folder, path)):
        return app.send_static_file(path)
    else:
        return app.send_static_file('index.html')

UPLOAD_FOLDER = 'uploads'
FAISS_FOLDER = 'faiss_indexes'
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(FAISS_FOLDER, exist_ok=True)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

def get_session_id():
    if 'session_id' not in session:
        session['session_id'] = str(uuid.uuid4())
    return session['session_id']

def get_gemini_api_key():
    return os.environ.get("GEMINI_API_KEY")

@app.route('/api/upload', methods=['POST'])
def upload_file():
    session_id = get_session_id()
    
    if not get_gemini_api_key():
        return jsonify({"error": "GEMINI_API_KEY is not set. Please add it to your .env file."}), 400

    if 'files' not in request.files:
        return jsonify({"error": "No file part"}), 400
        
    files = request.files.getlist('files')
    if not files or files[0].filename == '':
        return jsonify({"error": "No selected file"}), 400

    session_upload_dir = os.path.join(app.config['UPLOAD_FOLDER'], session_id)
    os.makedirs(session_upload_dir, exist_ok=True)
    
    documents = []
    
    # Save files to disk and parse them
    for file in files:
        filename = secure_filename(file.filename)
        filepath = os.path.join(session_upload_dir, filename)
        file.save(filepath)
        
        try:
            # We only extract PDFs for this prototype
            if filename.lower().endswith('.pdf'):
                loader = PyPDFLoader(filepath)
                documents.extend(loader.load())
        except Exception as e:
            print(f"Error loading {filename}: {e}")
            
    if not documents:
        return jsonify({"error": "No valid PDF documents were uploaded or parsed."}), 400
        
    # Split text into chunks that the LLM can process easily
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=800, 
        chunk_overlap=150,
        separators=["\n\n", "\n", " ", ""]
    )
    splits = text_splitter.split_documents(documents)
    
    if not splits:
        return jsonify({"error": "No readable text could be extracted! This PDF might be a scanned image or empty."}), 400
    
    # Add chunk_id to metadata (PyPDFLoader already adds 'source' and 'page')
    for i, split in enumerate(splits):
        split.metadata['chunk_id'] = i
    
    # Create text embeddings and store them in the FAISS vector database
    try:
        embeddings = GoogleGenerativeAIEmbeddings(model="models/gemini-embedding-001")
        index_path = os.path.join(FAISS_FOLDER, session_id)
        
        if os.path.exists(index_path):
            vector_store = FAISS.load_local(index_path, embeddings, allow_dangerous_deserialization=True)
            vector_store.add_documents(splits)
        else:
            vector_store = FAISS.from_documents(splits, embeddings)
            
        vector_store.save_local(index_path)
        # Note: We are no longer deleting uploaded files here so they can be served to the PDF Viewer.
                
        return jsonify({"success": True, "message": f"Successfully indexed {len(files)} file(s)."})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/pdf/<filename>')
def serve_pdf(filename):
    session_id = get_session_id()
    from flask import send_from_directory
    session_upload_dir = os.path.join(app.config['UPLOAD_FOLDER'], session_id)
    return send_from_directory(session_upload_dir, secure_filename(filename))

@app.route('/api/feedback', methods=['POST'])
def feedback():
    data = request.json
    message_id = data.get('message_id')
    score = data.get('score')
    
    if not message_id or score is None:
        return jsonify({"error": "Missing message_id or score"}), 400
        
    try:
        import json
        with open("ragas_evaluation_logs.jsonl", "a") as f:
            log_entry = {
                "type": "feedback",
                "message_id": message_id,
                "score": score
            }
            f.write(json.dumps(log_entry) + "\n")
        return jsonify({"success": True})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/chat', methods=['POST'])
def chat():
    session_id = get_session_id()
    
    if not get_gemini_api_key():
        return jsonify({"error": "GEMINI_API_KEY is not set. Please add it to your .env file."}), 400

    data = request.json
    question = data.get('message')
    mode = data.get('mode', 'qna')
    
    if not question:
        return jsonify({"error": "No message provided"}), 400
        
    index_path = os.path.join(FAISS_FOLDER, session_id)
    if not os.path.exists(index_path):
        return jsonify({"error": "Please upload a document before asking questions!"}), 400
        
    try:
        embeddings = GoogleGenerativeAIEmbeddings(model="models/gemini-embedding-001")
        vector_store = FAISS.load_local(index_path, embeddings, allow_dangerous_deserialization=True)
        
        # Initialize Google's Gemini Flash model for fast generation
        llm = ChatGoogleGenerativeAI(model="gemini-2.5-flash", temperature=0.3)
        retriever = vector_store.as_retriever(search_kwargs={"k": 4})
        
        # Manually retrieve context
        docs = retriever.invoke(question)
        
        # Log retrieved chunks to console for debugging
        print(f"\n--- RETRIEVED CHUNKS FOR QUESTION: '{question}' ---")
        for i, doc in enumerate(docs):
            source = os.path.basename(doc.metadata.get('source', 'Unknown'))
            page = doc.metadata.get('page', 'Unknown')
            print(f"Chunk {i+1} [Source: {source}, Page: {page}]:\n{doc.page_content[:200]}...\n")
        print("---------------------------------------------------\n")
        
        context = "\n\n".join([doc.page_content for doc in docs])
        
        # Determine the system prompt based on the selected mode
        if mode == 'research':
            system_prompt = "You are an expert AI research assistant. Extract and format the following from the context: \n1. **Objective**\n2. **Method**\n3. **Results**\n4. **Conclusion**\n\nIf the information is not present in the context, explicitly state so.\n\nContext:\n{context}"
        else:
            system_prompt = "You are a helpful AI academic assistant. Use the following context extracted from the user's uploaded documents to answer their question. If the answer is not in the context, clearly state that you don't know based on the provided documents. Try to provide structured, clear answers (use markdown formatting like bolding or bullet points where helpful).\n\nContext:\n{context}"
        
        # Construct and invoke prompt directly
        prompt = ChatPromptTemplate.from_messages([
            ("system", system_prompt),
            ("user", "{input}")
        ])
        
        chain = prompt | llm
        response = chain.invoke({"context": context, "input": question})
        
        # Extract source metadata to send back to UI
        sources = []
        for doc in docs:
            filename = os.path.basename(doc.metadata.get('source', 'Unknown'))
            page = doc.metadata.get('page', 0)
            sources.append({"filename": filename, "page": page})
            
        # Deduplicate sources
        unique_sources = [dict(t) for t in {tuple(d.items()) for d in sources}]
        
        message_id = str(uuid.uuid4())

        def generate():
            import json
            yield f"MESSAGE_ID: {message_id}\n\n"
            yield f"SOURCES: {json.dumps(unique_sources)}\n\n"
            
            full_response = ""
            for chunk in chain.stream({"context": context, "input": question}):
                if chunk.content:
                    full_response += chunk.content
                    yield chunk.content
            
            # Async logging for RAGAS Evaluation
            try:
                log_entry = {
                    "type": "generation",
                    "message_id": message_id,
                    "question": question,
                    "contexts": [doc.page_content for doc in docs],
                    "answer": full_response,
                    "mode": mode,
                    "session_id": session_id
                }
                with open("ragas_evaluation_logs.jsonl", "a") as f:
                    f.write(json.dumps(log_entry) + "\n")
            except Exception as e:
                print(f"Error logging for evaluation: {e}")
                    
        from flask import Response
        return Response(generate(), mimetype='text/plain')
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    print("Starting AI Academic Assistant Backend...")
    print("API running on http://127.0.0.1:5000")
    app.run(debug=True, port=5000)
