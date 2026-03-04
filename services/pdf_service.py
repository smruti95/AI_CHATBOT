from PyPDF2 import PdfReader

def extract_text_from_pdf(file):
    try:
        reader = PdfReader(file)
        text = ""
        for page in reader.pages:
            content = page.extract_text()
            if content:
                text += content + "\n"
        return text if text.strip() else "[No readable text found in PDF]"
    except Exception as e:
        return f"[PDF Parsing Error: {str(e)}]"