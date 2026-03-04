"""
URL configuration for chatbot project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import path
from app.views import chatbot_api, chatbot_view, get_chat_details, edit_chat, delete_chat

urlpatterns = [
    path('admin/', admin.site.urls),
    path('', chatbot_view, name="chatbot"),
    path('api/', chatbot_api, name="chatbot_api"),
    path('api/chat/<int:chat_id>/', get_chat_details, name="get_chat_details"),
    path('api/chat/<int:chat_id>/edit/', edit_chat, name="edit_chat"),
    path('api/chat/<int:chat_id>/delete/', delete_chat, name="delete_chat"),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
