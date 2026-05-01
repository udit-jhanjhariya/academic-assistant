# AI Academic Assistant Pro

AI Academic Assistant Pro is a Retrieval-Augmented Generation (RAG) based web application that allows students, researchers, and professionals to upload academic documents (like PDFs, syllabi, research papers, or notes) and interactively query them using natural language. 

Powered by **Google's Gemini** models and **Langchain**, this tool extracts information from your documents and uses it as context to provide accurate, specific, and relevant answers to your questions.

## 🌟 Features

- **Document Upload**: Easily upload PDF documents to build a custom knowledge base.
- **Interactive Chat Interface**: A modern, responsive chat UI with Light and Dark mode support.
- **RAG Architecture**: Uses FAISS vector store and Google Generative AI Embeddings to retrieve relevant context from uploaded documents.
- **Powered by Gemini**: Utilizes `gemini-2.5-flash` for fast, intelligent, and context-aware responses.
- **Privacy First**: Documents are processed locally on the server into vector embeddings.

## 💻 Tech Stack

**Backend:**
- Python 3
- Flask (Web Framework)
- LangChain (LLM Orchestration)
- Google Generative AI (`gemini-2.5-flash` & `gemini-embedding-001`)
- FAISS (Vector Database for similarity search)
- PyPDF (Document Parsing)

**Frontend:**
- HTML5 / CSS3 / Vanilla JavaScript
- FontAwesome (Icons)
- Google Fonts (Outfit)
- Modern Glassmorphism UI Design

## 📋 Prerequisites

Before you begin, ensure you have met the following requirements:
- Python 3.8+ installed on your machine.
- A **Google Gemini API Key**. You can get one from [Google AI Studio](https://aistudio.google.com/).

## 🚀 Installation & Setup

1. **Clone the repository** (if applicable) or navigate to the project directory:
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

3. **Install the Dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Set up Environment Variables**:
   Create a `.env` file in the root directory of the project and add your Gemini API key:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

5. **Run the Application**:
   ```bash
   python app.py
   ```
   The application will start running on `http://127.0.0.1:5000`.

## 💡 Usage

1. Open your web browser and go to `http://127.0.0.1:5000`.
2. Click on **Upload Documents** in the sidebar to upload your PDF files.
3. Wait for the success message confirming that your files have been indexed.
4. Use the chat interface to ask questions about the contents of your uploaded documents!

## 📁 Project Structure

```text
├── app.py               # Main Flask application and API endpoints
├── index.html           # Frontend UI layout
├── style.css            # Custom styling and animations
├── script.js            # Frontend logic and API integration
├── requirements.txt     # Python dependencies
├── .env                 # Environment variables (API keys)
├── .gitignore           # Ignored files for git
└── uploads/             # Directory where uploaded PDFs are temporarily stored
```

## ⚠️ Notes
- The current prototype supports `.pdf` files.
- The FAISS vector database is kept in memory. Restarting the server will clear the indexed documents.
