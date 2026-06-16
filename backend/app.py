import io
import json
import logging
import os
import base64
from typing import Optional
from urllib import response
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
import fitz  # PyMuPDF
import google.generativeai as genai
from dotenv import load_dotenv
from google import genai

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("BharatDocAI")

load_dotenv()

PROJECT_ID = "multilingual-document-copilot"

client = genai.Client(
    vertexai=True,
    project=PROJECT_ID,
    location="us-central1",
)

logger.info("Vertex AI Gemini initialized successfully")

app = FastAPI(title="BharatDoc AI Backend", version="2.0.0")

# Enable CORS for frontend development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

QA_SYSTEM_PROMPT = """
You are BharatDoc AI, an expert Indian document intelligence assistant.
You have been provided with one or more pages of a document. 

Follow these instructions strictly:
1. Identify the language of the user's question. If the user asks in Hindi, answer in Hindi. If the user asks in Kannada, answer in Kannada. If they ask in English, answer in English.
2. Based on the contents of ALL uploaded page images, answer the user's question accurately. Reasoning can span multiple pages.
3. Keep your answers concise, clear, and professional. 
4. Format your answer using clean, readable Markdown (headings, lists, bold text, tables where appropriate).
5. If the answer cannot be found in the document, state that politely in the same language as the question.
"""

EXTRACTION_SYSTEM_PROMPT = """
You are a structured information extraction AI for Indian documents.
Analyze the provided document page image(s) and classify it into one of these standard Indian document types:
- Aadhaar Card
- PAN Card
- Driving License
- Marks Card
- Bank Statement
- Electricity Bill
- Insurance Policy
- Government Form
- Other

Extract the following fields from across ALL pages, merging results into a single consolidated JSON:
- name: Full name of the individual/cardholder/consumer/insured.
- dob: Date of birth (or date of issue/date of statement/policy start date). Format as DD/MM/YYYY if possible.
- id_number: Document identification number (e.g. Aadhaar Number (12 digits), PAN Number (10 alphanumeric), DL Number, Roll/Register Number, Account Number, Consumer ID, Policy Number, etc.).
- address: Complete address if visible anywhere in the document.

You must return a valid JSON object matching the following structure:
{
  "document_type": "One of the standard types listed above",
  "name": "extracted name or null",
  "dob": "extracted DOB/date or null",
  "id_number": "extracted ID number or null",
  "address": "extracted address or null"
}

Do not include any wrapper markdown, quotes, or code block syntax. Just return raw JSON.
"""

def process_file_to_images(file_name: str, file_bytes: bytes, dpi: int = 150) -> list[Image.Image]:
    """
    Converts uploaded file (PDF or Image) into a list of PIL Images.
    Supports converting PDF pages to images using PyMuPDF.
    Performs comprehensive error checks for corrupted, password-protected, empty, and oversized PDFs.
    """
    images = []
    
    if file_name.lower().endswith(".pdf"):
        logger.info("Checking and processing PDF file using PyMuPDF")
        
        # 1. Check for corrupted PDF
        try:
            doc = fitz.open(stream=file_bytes, filetype="pdf")
        except fitz.FileDataError:
            logger.error("Failed to open PDF: File is corrupted or not a valid PDF")
            raise HTTPException(status_code=400, detail="The PDF file appears to be corrupted or invalid.")
        except Exception as e:
            logger.error(f"Error opening PDF: {str(e)}")
            raise HTTPException(status_code=400, detail=f"Failed to load PDF file: {str(e)}")
            
        # 2. Check for password-protected PDF
        if doc.is_encrypted:
            logger.error("PDF is password protected")
            raise HTTPException(
                status_code=400, 
                detail="The PDF is password-protected/encrypted. Please decrypt it before uploading."
            )
            
        # 3. Check for empty PDF
        if len(doc) == 0:
            logger.error("PDF contains 0 pages")
            raise HTTPException(status_code=400, detail="The uploaded PDF contains 0 pages (empty file).")
            
        # 4. Check for large PDF (Max 15 pages)
        if len(doc) > 15:
            logger.error(f"PDF exceeds page limit: {len(doc)} pages")
            raise HTTPException(
                status_code=400, 
                detail=f"PDF exceeds the 15-page limit. Uploaded file contains {len(doc)} pages."
            )
            
        try:
            for page_num in range(len(doc)):
                page = doc.load_page(page_num)
                # Render page to a high-quality pixmap for Gemini OCR
                pix = page.get_pixmap(dpi=dpi)
                img_data = pix.tobytes("png")
                images.append(Image.open(io.BytesIO(img_data)))
            logger.info(f"Successfully converted {len(images)} PDF pages to images")
        except Exception as e:
            logger.error(f"Error converting PDF pages to images: {str(e)}")
            raise HTTPException(status_code=400, detail=f"Failed to process PDF pages: {str(e)}")
            
    else:
        logger.info("Processing image file")
        try:
            img = Image.open(io.BytesIO(file_bytes))
            # Verify image file is not corrupted by trying to load it
            img.verify()
            # Re-open after verify() since verify() closes the stream
            images.append(Image.open(io.BytesIO(file_bytes)))
        except Exception as e:
            logger.error(f"Error opening image: {str(e)}")
            raise HTTPException(status_code=400, detail="The image file appears to be corrupted or invalid.")
            
    return images

def generate_base64_thumbnails(file_name: str, file_bytes: bytes) -> list[str]:
    """
    Generates lightweight, low-resolution base64 PNG strings of all document pages
    for the frontend to display in thumbnails and preview panes.
    """
    thumbnails = []
    if file_name.lower().endswith(".pdf"):
        try:
            doc = fitz.open(stream=file_bytes, filetype="pdf")
            for page_num in range(len(doc)):
                page = doc.load_page(page_num)
                # Low DPI (50) to minimize transmission size
                pix = page.get_pixmap(dpi=50)
                img_data = pix.tobytes("png")
                b64_str = base64.b64encode(img_data).decode('utf-8')
                thumbnails.append(f"data:image/png;base64,{b64_str}")
        except Exception as e:
            logger.error(f"Failed to generate thumbnails: {str(e)}")
    else:
        try:
            img = Image.open(io.BytesIO(file_bytes))
            # Resize image to a thumbnail boundary
            img.thumbnail((320, 320))
            buf = io.BytesIO()
            img.save(buf, format="PNG")
            b64_str = base64.b64encode(buf.getvalue()).decode('utf-8')
            thumbnails.append(f"data:image/png;base64,{b64_str}")
        except Exception as e:
            logger.error(f"Failed to generate thumbnail for image: {str(e)}")
            
    return thumbnails

def get_default_suggested_questions(doc_type: str) -> list[str]:
    """
    Returns suggested questions based on the detected document type.
    """
    questions = {
        "Aadhaar Card": [
            "What is the Aadhaar Number?",
            "What is the Date of Birth?",
            "What is the gender of the cardholder?",
            "What is the complete address?"
        ],
        "PAN Card": [
            "What is the PAN Number?",
            "What is the father's name?",
            "What is the Date of Birth?",
            "Is it an individual or business PAN?"
        ],
        "Driving License": [
            "What is the License Number?",
            "What is the validity period of the license?",
            "What is the address of the holder?"
        ],
        "Marks Card": [
            "What is the student's roll or register number?",
            "What are the total marks or percentage obtained?",
            "List the marks obtained in each subject."
        ],
        "Bank Statement": [
            "What is the account holder's name and account number?",
            "What is the closing balance?",
            "List the largest debit and credit transactions."
        ],
        "Electricity Bill": [
            "What is the Consumer ID or Account Number?",
            "What is the total amount due?",
            "What is the due date for payment?"
        ],
        "Insurance Policy": [
            "What is the Policy Number and insurer name?",
            "What is the sum assured / cover amount?",
            "What is the premium amount and frequency?",
            "What is the policy start and end date?",
            "Who is the nominee listed in the policy?"
        ],
        "Government Form": [
            "What is the title/purpose of this form?",
            "What fields need to be filled in this form?"
        ]
    }
    return questions.get(doc_type, [
        "What is the main purpose of this document?",
        "Can you summarize this document?",
        "What are the key dates mentioned in this document?"
    ])

@app.post("/ask")
async def ask_document(
    file: UploadFile = File(...),
    question: str = Form(...)
):
    """
    Accepts a document and a question, automatically detects PDF or image,
    converts all pages to images, passes them all to Gemini for multi-page reasoning,
    and returns the answer in the language of the prompt.
    """
    logger.info(
        f"Received /ask request. File: {file.filename}, Question: {question}"
    )

    try:
        file_bytes = await file.read()

        # Convert PDF/image into page images
        images = process_file_to_images(
            file.filename,
            file_bytes,
            dpi=150
        )

        # Build prompt contents
        contents = (
            [QA_SYSTEM_PROMPT]
            + images
            + [f"Question: {question}"]
        )

        # Vertex AI Gemini call
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=contents
        )

        return {
            "answer": response.text
        }

    except HTTPException as he:
        raise he

    except Exception as e:
        logger.error(f"Error in /ask: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Error analyzing document: {str(e)}"
        )
@app.post("/extract")
async def extract_document(
    file: UploadFile = File(...)
):
    """
    Analyzes all pages of a document, classifies it, extracts structured fields as consolidated JSON,
    generates base64 page thumbnails, and returns suggestions.
    """
    logger.info(f"Received /extract request. File: {file.filename}")
    
    try:
        file_bytes = await file.read()
        
        # 1. Convert pages to high-quality images for Gemini OCR processing
        images = process_file_to_images(file.filename, file_bytes, dpi=150)
        
        # 2. Generate lightweight base64 thumbnails for frontend rendering
        thumbnails = generate_base64_thumbnails(file.filename, file_bytes)
        
        # 3. Analyze across ALL pages using Gemini
        contents = [EXTRACTION_SYSTEM_PROMPT] + images
        response = client.models.generate_content(
    model="gemini-2.5-flash",
    contents=contents
)
        
        # Parse extracted JSON
        try:
            extracted_data = json.loads(response.text)
        except Exception as json_err:
            logger.error(f"Failed to parse JSON response: {response.text}")
            clean_text = response.text.replace("```json", "").replace("```", "").strip()
            try:
                extracted_data = json.loads(clean_text)
            except Exception:
                extracted_data = {
                    "document_type": "Other",
                    "name": None,
                    "dob": None,
                    "id_number": None,
                    "address": None
                }
        
        doc_type = extracted_data.get("document_type", "Other")
        suggested_qs = get_default_suggested_questions(doc_type)
        
        return {
            "extracted_data": extracted_data,
            "suggested_questions": suggested_qs,
            "page_count": len(images),
            "pages": thumbnails
        }
    except HTTPException as he:
        raise he
    except Exception as e:
        logger.error(f"Error in /extract: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error extracting structured fields: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app:app", host="127.0.0.1", port=8000, reload=True)