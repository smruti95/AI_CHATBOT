from django.shortcuts import render

# Create your views here.
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from .models.chatbot import Chat
from services.ai_service import get_ai_response
from services.pdf_service import extract_text_from_pdf
from services.image_service import extract_text_from_image
import json

@csrf_exempt
def chatbot_api(request):
    if request.method == "POST":

        user_text = request.POST.get("message")
        uploaded_file = request.FILES.get("file")

        extracted_text = ""

        if uploaded_file:
            if uploaded_file.name.endswith(".pdf"):
                extracted_text = extract_text_from_pdf(uploaded_file)

            elif uploaded_file.name.lower().endswith(("png","jpg","jpeg")):
                extracted_text = extract_text_from_image(uploaded_file)

        final_input = ""
        if user_text:
            final_input += f"User Message: {user_text}\n"
        if extracted_text:
            final_input += f"Extracted Context from File: {extracted_text}"

        if not final_input:
            return JsonResponse({"response": "Please provide a message or a file."})

        ai_response = get_ai_response(final_input)

        chat = Chat.objects.create(
            user_message=final_input,
            bot_response=ai_response,
            uploaded_file=uploaded_file
        )

        return JsonResponse({
            "response": ai_response,
            "id": chat.id
        })

def get_chat_details(request, chat_id):
    try:
        chat = Chat.objects.get(id=chat_id)
        return JsonResponse({
            "user_message": chat.user_message,
            "bot_response": chat.bot_response,
            "file_url": chat.uploaded_file.url if chat.uploaded_file else None
        })
    except Chat.DoesNotExist:
        return JsonResponse({"error": "Chat not found"}, status=404)

def chatbot_view(request):
    chats = Chat.objects.all().order_by('-created_at')[:20]
    return render(request, "chatbot/chatbot.html", {"chats": chats})

@csrf_exempt
def delete_chat(request, chat_id):
    if request.method == "DELETE":
        try:
            chat = Chat.objects.get(id=chat_id)
            chat.delete()
            return JsonResponse({"status": "success"})
        except Chat.DoesNotExist:
            return JsonResponse({"error": "Chat not found"}, status=404)
    return JsonResponse({"error": "Method not allowed"}, status=405)

@csrf_exempt
def edit_chat(request, chat_id):
    if request.method == "POST":
        try:
            chat = Chat.objects.get(id=chat_id)
            data = json.loads(request.body)
            new_message = data.get("message")
            if new_message:
                chat.user_message = new_message
                chat.save()
                return JsonResponse({"status": "success", "message": chat.user_message})
            return JsonResponse({"error": "No message provided"}, status=400)
        except Chat.DoesNotExist:
            return JsonResponse({"error": "Chat not found"}, status=404)
    return JsonResponse({"error": "Method not allowed"}, status=405)
