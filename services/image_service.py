from PIL import Image
import pytesseract
import os

# If you have tesseract installed but it's not in your PATH, 
# uncomment and update the line below:
# pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'

def extract_text_from_image(file):
    try:
        image = Image.open(file)
        text = pytesseract.image_to_string(image)
        return text
    except Exception as e:
        return f"[Image OCR Error: {str(e)}]"