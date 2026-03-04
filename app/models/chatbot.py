


from django.db import models

class Chat(models.Model):
    user_message = models.TextField(blank=True, null=True)
    bot_response = models.TextField()
    uploaded_file = models.FileField(upload_to="uploads/", null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)