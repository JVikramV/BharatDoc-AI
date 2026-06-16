🇮🇳 BharatDoc AI

Multilingual Document Intelligence Platform for Indian Documents powered by Vision-Language Models

BharatDoc AI is a multimodal document intelligence system that enables users to upload Indian documents, extract structured information, and interact with them using natural language in multiple Indian languages.

The platform leverages Vision-Language Models (VLMs) to understand document layouts, text, forms, tables, and images, enabling multilingual question answering and information extraction from real-world documents such as Aadhaar Cards, PAN Cards, Marks Cards, Bank Statements, Government Forms, and Insurance Policies.

⸻

🚀 Features

📄 Multi-Page PDF Understanding

* Upload PDFs up to 15 pages
* Automatic PDF-to-image conversion using PyMuPDF
* Cross-page reasoning and document understanding

🖼️ Image Document Analysis

* Supports JPG, JPEG, PNG, and scanned documents
* Handles photographs, scans, and screenshots

🌏 Multilingual Question Answering

Ask questions in:

* English
* Hindi (हिन्दी)
* Kannada (ಕನ್ನಡ)

The system automatically responds in the same language as the user’s query.

🔍 Structured Information Extraction

Automatically extracts:

* Name
* Date of Birth
* Identification Numbers
* Address
* Policy Numbers
* Account Numbers
* Consumer IDs

📑 Document Classification

Automatically classifies documents into:

* Aadhaar Card
* PAN Card
* Driving License
* Marks Card
* Bank Statement
* Electricity Bill
* Insurance Policy
* Government Form
* Other

⚡ AI-Powered Suggestions

Generates context-aware suggested questions based on document type.

🎨 Modern User Interface

* Responsive React frontend
* Drag-and-drop uploads
* Indian-inspired visual design
* Real-time document previews

⸻

🏗️ System Architecture

User Upload
     │
     ▼
React Frontend
     │
     ▼
FastAPI Backend
     │
     ▼
Document Processing Layer
     │
 ┌───┴───────────┐
 │               │
 ▼               ▼
Image         PDF
Processing    Processing
                 │
                 ▼
        PDF → Image Conversion
           (PyMuPDF)
                 │
                 ▼
         Vision-Language Model
           (Gemini Vision)
                 │
     ┌───────────┴───────────┐
     │                       │
     ▼                       ▼
Question Answering   Structured Extraction
     │                       │
     └───────────┬───────────┘
                 ▼
            User Response

⸻

🛠️ Tech Stack

Frontend

* React
* Vite
* Tailwind CSS
* Axios

Backend

* FastAPI
* Python
* Uvicorn
* PyMuPDF
* Pillow

AI & ML

* Gemini Vision
* Vertex AI
* Vision-Language Models (VLMs)

Cloud

* Google Cloud Platform
* Vertex AI

⸻

📋 Supported Documents

Document Type	Supported
Aadhaar Card	✅
PAN Card	✅
Driving License	✅
Marks Card	✅
Bank Statement	✅
Electricity Bill	✅
Insurance Policy	✅
Government Forms	✅
Custom Documents	✅

⸻

💡 Example Queries

English

What is the Aadhaar number?
Summarize this document.
What is the account balance?

Hindi

इस दस्तावेज़ में नाम क्या है?
जन्म तिथि क्या है?

Kannada

ಈ ದಾಖಲೆಯಲ್ಲಿ ಹೆಸರು ಏನು?
ಜನ್ಮ ದಿನಾಂಕ ಏನು?

⸻

📸 Screenshots

<img width="1710" height="945" alt="sss" src="https://github.com/user-attachments/assets/e6fb11fe-0b65-439b-b440-45ba1c4e2726" />
<img width="1610" height="903" alt="image" src="https://github.com/user-attachments/assets/98ecaf35-83c2-45df-820d-432b4ff83fb4" />
<img width="1617" height="907" alt="image" src="https://github.com/user-attachments/assets/5f6f00e3-4c67-4e68-98ef-d5c77aafa39e" />
<img width="1596" height="885" alt="image" src="https://github.com/user-attachments/assets/6e29e3eb-8783-48de-80a4-5ed14984e9c8" />

⸻

⚙️ Installation

Clone Repository

git clone https://github.com/JVikramV/BharatDoc-AI.git
cd BharatDoc-AI

⸻

Backend Setup

cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

Start Backend

python3 -m uvicorn app:app --reload

Backend will run on:

http://localhost:8000

⸻

Frontend Setup

cd frontend
npm install
npm run dev

Frontend will run on:

http://localhost:5173

⸻

🎯 Project Motivation

India generates billions of documents every year across multiple languages and formats.

Most AI document systems are optimized primarily for English and struggle with:

* Regional languages
* Scanned documents
* Government forms
* Indian document layouts
* Multilingual user interaction

BharatDoc AI explores how Vision-Language Models can bridge this gap by enabling natural, multilingual interaction with Indian documents.

⸻

🔮 Future Improvements

Multilingual Expansion

* Support all 22 Scheduled Indian Languages
* Language-specific prompting strategies
* Native multilingual evaluation benchmarks

Advanced Document Intelligence

* Table extraction and reasoning
* Form understanding
* Handwritten document support
* Signature detection
* Stamp and seal recognition

Retrieval-Augmented Generation (RAG)

* Long-document memory
* Semantic search across documents
* Multi-document reasoning
* Enterprise knowledge bases

Vision-Language Research

* Benchmarking VLM performance across Indian languages
* Evaluation on multilingual OCR tasks
* Fine-tuning open-source VLMs for Indian documents
* Synthetic data generation pipelines

Production Features

* User authentication
* Document history
* Batch document processing
* API key management
* Usage analytics

Enterprise Features

* Bank statement analysis
* Insurance claim processing
* KYC automation
* Government form automation
* Document workflow integration

Infrastructure Improvements

* Docker deployment
* Kubernetes support
* Distributed inference
* Caching and optimization
* Monitoring and observability

AI Improvements

* Fine-tuned Indian Vision-Language Models
* Sarvam Vision integration
* Open-source multimodal model support
* Agentic document workflows
* Structured reasoning chains

⸻

📈 Potential Applications

* Digital Governance
* Financial Services
* Insurance
* Education
* Healthcare
* Enterprise Document Processing
* Legal Document Analysis
* Citizen Services

⸻

👨‍💻 Author

Jayanth Shikar

Built as an exploration into multilingual document intelligence and Vision-Language AI systems for India.

⸻

⭐ If you found this project interesting

Consider starring the repository and sharing feedback.
