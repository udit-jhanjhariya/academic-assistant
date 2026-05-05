# AI Academic Assistant Pro

**🚀 Live Demo:** [https://academic-assistant-77ej.onrender.com](https://academic-assistant-77ej.onrender.com)

AI Academic Assistant Pro is a robust, production-ready Retrieval-Augmented Generation (RAG) web application. Designed for students, researchers, and professionals, it allows users to upload academic documents (PDFs, syllabi, research papers) and interactively extract insights from them using powerful natural language processing.

Powered by **Google's Gemini** models and **LangChain**, this system heavily reduces AI hallucinations by strictly grounding its responses in the retrieved document context.

## 🌟 Key Features

- **Advanced RAG & Retrieval Quality**: Uses precise, overlap-based chunking and semantic similarity search (Top-K retrieval) to ensure optimal and highly relevant context selection.
- **Dynamic Study Modes**:
  - **Standard Q&A**: Ask conversational questions and get direct, helpful answers based purely on your syllabus or textbook.
  - **Structured Research Extraction**: Automatically parses complex research papers and extracts the *Objective, Method, Results, and Conclusion* in a clean format.
- **Interactive & Responsive UI**: Features a highly polished, React-based frontend built with Vite and Tailwind CSS (v4), providing a seamless, dynamic user experience with rich markdown support and customized structured data components.
- **High-Performance Streaming**: Utilizes the TextDecoder API alongside the lightweight `gemini-2.5-flash` model to stream generated tokens in real-time, drastically reducing perceived latency.
- **Source Citations & Transparency**: Every response provides clickable "Source Pills" indicating the exact document name and page number where the information was found.
- **Session-Isolated Architecture**: Employs session-based UUID tracking so multiple users can upload documents simultaneously without data crossover. FAISS indexes are securely saved to disk per session.
- **Offline Evaluation Logging (RAGAS)**: Automatically logs all queries, retrieved contexts, and generated responses to an async JSONL file. The pipeline is designed to be evaluated using RAGAS, specifically targeting *Context Relevance* and *Faithfulness* metrics.

## 💻 Tech Stack

**Backend:**
- Python 3.8+
- Flask (Web Framework & Session Management)
- LangChain (LLM Orchestration & Document Chunking)
- Google Generative AI (`gemini-2.5-flash` & `gemini-embedding-001`)
- FAISS (Vector Database for similarity search)

**Frontend (`ui/` directory):**
- React 18 & Vite
- Tailwind CSS v4 (with custom shadcn-inspired theme)
- `marked.js` (Markdown parsing & HTML sanitization)
- `lucide-react` (Vector icons)
- TextDecoder API (Server-Sent Event Streaming)

## 🚀 Installation & Setup

This project uses a decoupled architecture, meaning you need to run the Flask Backend and the React Frontend simultaneously.

### 1. Setup the Python Backend

1. **Clone the repository** and navigate to the project directory:
   ```bash
   cd "avcademic assistant"
   ```

2. **Create a Virtual Environment** (Recommended):
   ```bash
   python -m venv venv
   # On Windows:
   venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```

3. **Install Dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Set up Environment Variables**:
   Create a `.env` file in the root directory and add your Gemini API key (and optionally a Flask secret key):
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   SECRET_KEY=your_flask_secret_key_here
   ```

5. **Start the Flask Server**:
   ```bash
   python app.py
   ```
   *The backend will run on `http://127.0.0.1:5000`.*

### 2. Setup the React Frontend

Open a **second terminal window** and navigate to the `ui/` folder:

1. **Navigate to the UI directory**:
   ```bash
   cd ui
   ```

2. **Install Node Dependencies**:
   ```bash
   npm install
   ```
   *(Note: If you are on Windows PowerShell and encounter execution policy errors, run `npm.cmd install` or use Command Prompt).*

3. **Start the Vite Dev Server**:
   ```bash
   npm run dev
   ```

4. **Open the Application**:
   Open your browser and navigate to `http://localhost:5173`. The Vite proxy will automatically route all `/api` requests to your Flask backend!

## 💡 Usage

1. Open your web browser and go to `http://localhost:5173`.
2. Drag and drop your academic PDFs into the central upload zone and wait for the files to say "Ready".
3. Click **Start Chatting**.
4. Use the mode toggle in the chat interface to switch between **Standard Q&A** and **Research Extraction**.
5. Ask your question! The AI will stream the response in real-time along with interactive source citations.

## 🌍 Cloud Deployment (Render)

This repository is pre-configured for easy deployment on [Render.com](https://render.com) using a Unified Web Service.

1. **Connect to Render**: Create a new **Web Service** on Render and link this GitHub repository.
2. **Build Settings**:
   - **Environment**: `Python 3`
   - **Build Command**: `./build.sh` (This automatically installs Python requirements and builds the Vite React frontend)
   - **Start Command**: `gunicorn app:app`
3. **Environment Variables**: Add your `GEMINI_API_KEY` and `SECRET_KEY` in the Render dashboard.
4. **Deploy**: Click Deploy! The React UI will be served natively through the Flask backend.

## 📁 Project Structure

```text
├── app.py                      # Main Flask application, routing, and RAG logic
├── requirements.txt            # Python dependencies
├── .env                        # Environment variables (API keys)
├── uploads/                    # Temporary storage for uploaded PDFs (auto-cleaned)
├── faiss_indexes/              # Persistent on-disk vector stores (isolated by session UUID)
├── ragas_evaluation_logs.jsonl # Automatically generated log file for offline evaluation
└── ui/                         # React frontend source code
    ├── package.json            # Node.js dependencies
    ├── vite.config.ts          # Vite build and proxy configuration
    └── src/
        ├── main.tsx            # React application entry point
        ├── app/                # Main application components (App.tsx, ChatInterface.tsx)
        └── styles/             # Tailwind v4 configuration and global CSS themes
```

## ⚠️ Architecture Note

- **FAISS Scalability Limitations**: This project utilizes FAISS vector stores saved to the local disk, scoped by a unique session ID. While this successfully isolates user data and demonstrates engineering awareness of multi-tenant principles, generating a new on-disk FAISS index for every session is **not highly scalable** for a massive production environment. A commercial production system should migrate to a dedicated, scalable vector database (like Pinecone, Qdrant, or pgvector) to handle thousands of concurrent users efficiently.
