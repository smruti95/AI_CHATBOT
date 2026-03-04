import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

# Initialize Google Gemini Client
genai.configure(api_key=os.getenv("GOOGLE_API_KEY"))

# Create model configuration updated to use the latest functional flash model
model = genai.GenerativeModel("gemini-flash-latest")

def get_ai_response(user_input):
    try:
        # Generate content using Gemini
        response = model.generate_content(user_input)
        
        # Extract text response safely
        if response and response.candidates:
            candidate = response.candidates[0]
            # Check if there is actual text in the parts
            if candidate.content.parts:
                return candidate.content.parts[0].text
            else:
                return f"AI response error: No content generated (Finish Reason: {candidate.finish_reason})"
        
        return "AI response error: Empty response received."
    except Exception as e:
        return f"Gemini AI Service Error: {str(e)}"