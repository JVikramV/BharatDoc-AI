import io
import requests
import fitz  # PyMuPDF

def generate_valid_pdf() -> bytes:
    doc = fitz.open()
    # Page 1
    page1 = doc.new_page(width=595, height=842) # A4 size
    page1.insert_text((50, 100), "BHARATDOC INSURANCE POLICY RECORD", fontsize=16, color=(0,0,1))
    page1.insert_text((50, 150), "Insured Name: JAYANTH SHIKAR", fontsize=12)
    page1.insert_text((50, 180), "Policy Number: POL-998877665", fontsize=12)
    page1.insert_text((50, 210), "Date of Birth: 15/08/1995", fontsize=12)
    
    # Page 2
    page2 = doc.new_page(width=595, height=842)
    page2.insert_text((50, 100), "POLICY COVER DETAILS", fontsize=16, color=(0,0,1))
    page2.insert_text((50, 150), "Sum Assured: INR 10,00,000", fontsize=12)
    page2.insert_text((50, 180), "Premium Amount: INR 12,500 per Annum", fontsize=12)
    page2.insert_text((50, 210), "Policy Start Date: 01/06/2026", fontsize=12)
    page2.insert_text((50, 240), "Cover Type: Comprehensive Health Insurance", fontsize=12)
    
    buf = io.BytesIO()
    doc.save(buf)
    doc.close()
    return buf.getvalue()

def generate_encrypted_pdf() -> bytes:
    doc = fitz.open()
    page = doc.new_page(width=500, height=500)
    page.insert_text((50, 50), "Classified Document - Private Details")
    
    buf = io.BytesIO()
    # Save with owner/user password encryption
    doc.save(buf, encryption=fitz.PDF_ENCRYPT_AES_128, user_pw="secret", owner_pw="secret")
    doc.close()
    return buf.getvalue()

def generate_large_pdf() -> bytes:
    doc = fitz.open()
    for i in range(16):
        page = doc.new_page(width=400, height=400)
        page.insert_text((50, 50), f"Page {i+1} content")
    buf = io.BytesIO()
    doc.save(buf)
    doc.close()
    return buf.getvalue()

def test_pdf_upgrades():
    print("Generating test PDF files...")
    valid_pdf = generate_valid_pdf()
    encrypted_pdf = generate_encrypted_pdf()
    large_pdf = generate_large_pdf()
    corrupted_pdf = b"%PDF-1.4\n%this file is totally corrupted\n"
    
    print("\n==============================================")
    print("TEST 1: Test valid multi-page PDF structured extraction (/extract)")
    print("==============================================")
    files = {'file': ('policy.pdf', valid_pdf, 'application/pdf')}
    try:
        res = requests.post("http://127.0.0.1:8000/extract", files=files)
        print("Status Code:", res.status_code)
        if res.status_code == 200:
            data = res.json()
            print("Detected Page Count:", data.get("page_count"))
            print("Extracted Thumbnails Count:", len(data.get("pages", [])))
            print("Consolidated JSON Output:")
            print(data.get("extracted_data"))
            print("Recommended Questions:")
            print(data.get("suggested_questions"))
        else:
            print("Fail:", res.text)
    except Exception as e:
        print("Error:", e)

    print("\n==============================================")
    print("TEST 2: Test valid multi-page PDF Q&A (/ask with question spanning pages)")
    print("==============================================")
    files = {'file': ('policy.pdf', valid_pdf, 'application/pdf')}
    # Ask a question that requires information on Page 1 (Insured name) and Page 2 (Premium amount)
    data = {'question': "Compare the policy number on page 1 with the premium amount on page 2. What are they?"}
    try:
        res = requests.post("http://127.0.0.1:8000/ask", files=files, data=data)
        print("Status Code:", res.status_code)
        if res.status_code == 200:
            print("Answer:")
            print(res.json().get("answer"))
        else:
            print("Fail:", res.text)
    except Exception as e:
        print("Error:", e)

    print("\n==============================================")
    print("TEST 3: Test password-protected PDF rejection")
    print("==============================================")
    files = {'file': ('encrypted.pdf', encrypted_pdf, 'application/pdf')}
    try:
        res = requests.post("http://127.0.0.1:8000/extract", files=files)
        print("Status Code:", res.status_code)
        print("Response Text:", res.text)
    except Exception as e:
        print("Error:", e)

    print("\n==============================================")
    print("TEST 4: Test oversized PDF (>15 pages) rejection")
    print("==============================================")
    files = {'file': ('too_large.pdf', large_pdf, 'application/pdf')}
    try:
        res = requests.post("http://127.0.0.1:8000/extract", files=files)
        print("Status Code:", res.status_code)
        print("Response Text:", res.text)
    except Exception as e:
        print("Error:", e)

    print("\n==============================================")
    print("TEST 5: Test corrupted PDF rejection")
    print("==============================================")
    files = {'file': ('corrupted.pdf', corrupted_pdf, 'application/pdf')}
    try:
        res = requests.post("http://127.0.0.1:8000/extract", files=files)
        print("Status Code:", res.status_code)
        print("Response Text:", res.text)
    except Exception as e:
        print("Error:", e)

if __name__ == "__main__":
    test_pdf_upgrades()
