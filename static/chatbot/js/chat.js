document.addEventListener("DOMContentLoaded", function () {
    const chatForm = document.getElementById("chat-form");
    const chatInput = document.getElementById("chat-input");
    const chatBox = document.getElementById("chat-box");
    const fileInput = document.getElementById("file-input");
    const fileIndicator = document.getElementById("file-indicator");

    // Auto-resize textarea
    chatInput.addEventListener('input', function () {
        this.style.height = 'auto';
        this.style.height = (this.scrollHeight) + 'px';
    });

    fileInput.addEventListener('change', function () {
        if (this.files && this.files.length > 0) {
            fileIndicator.textContent = "📎 " + this.files[0].name;
        } else {
            fileIndicator.textContent = "";
        }
    });

    function appendMessage(role, text) {
        const row = document.createElement("div");
        row.className = `message-row ${role}`;

        const content = document.createElement("div");
        content.className = "message-content";

        const avatar = document.createElement("div");
        avatar.className = "avatar";
        avatar.textContent = role === 'bot' ? 'AI' : 'U';

        const textDiv = document.createElement("div");
        textDiv.className = "text";
        textDiv.innerHTML = text.replace(/\n/g, '<br>'); // Simple formatting

        content.appendChild(avatar);
        content.appendChild(textDiv);
        row.appendChild(content);
        chatBox.appendChild(row);

        // Scroll to bottom
        chatBox.scrollTop = chatBox.scrollHeight;
        return textDiv;
    }

    chatForm.addEventListener("submit", function (e) {
        e.preventDefault();

        const message = chatInput.value.trim();
        const file = fileInput.files[0];

        if (!message && !file) return;

        // Reset input
        chatInput.value = "";
        chatInput.style.height = 'auto';
        fileIndicator.textContent = "";

        // Show user message
        let userDisplay = message;
        if (file) {
            userDisplay += (message ? "\n" : "") + "📎 [" + file.name + "]";
        }
        appendMessage('user', userDisplay);

        // Show loading
        const botTextContainer = appendMessage('bot', '<div class="loading-dots"><span></span><span></span><span></span></div>');

        // Create form data
        let formData = new FormData();
        formData.append("message", message);
        if (file) {
            formData.append("file", file);
        }

        fetch("/api/", {
            method: "POST",
            body: formData,
            headers: {
                'X-CSRFToken': getCookie('csrftoken')
            }
        })
            .then(response => response.json())
            .then(data => {
                botTextContainer.innerHTML = data.response.replace(/\n/g, '<br>');
                // Reset file input
                fileInput.value = "";
                // Add to history sidebar
                addHistoryItem(message || "[File Upload]", data.id);
            })
            .catch(err => {
                botTextContainer.innerHTML = "Error: Could not connect to the API.";
                console.error(err);
            });
    });

    function addHistoryItem(text, id) {
        const historyList = document.querySelector(".history-list");
        if (!historyList) return;

        const item = document.createElement("div");
        item.className = "history-item";
        item.setAttribute("data-id", id);

        const truncatedText = text.length > 30 ? text.substring(0, 27) + "..." : text;

        item.innerHTML = `
            <div class="history-content">
                <svg stroke="currentColor" fill="none" stroke-width="2" viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round" height="14" width="14" xmlns="http://www.w3.org/2000/svg"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                <span class="chat-title">${truncatedText}</span>
            </div>
            <div class="history-actions">
                <button class="edit-chat-btn" title="Edit">
                    <svg stroke="currentColor" fill="none" stroke-width="2" viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round" height="14" width="14" xmlns="http://www.w3.org/2000/svg"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                </button>
                <button class="delete-chat-btn" title="Delete">
                    <svg stroke="currentColor" fill="none" stroke-width="2" viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round" height="14" width="14" xmlns="http://www.w3.org/2000/svg"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                </button>
            </div>
        `;

        historyList.prepend(item);
    }

    // Handle history item clicks
    document.addEventListener("click", function (e) {
        const editBtn = e.target.closest(".edit-chat-btn");
        const deleteBtn = e.target.closest(".delete-chat-btn");
        const item = e.target.closest(".history-item");

        if (deleteBtn) {
            e.stopPropagation();
            const historyItem = deleteBtn.closest(".history-item");
            const chatId = historyItem.getAttribute("data-id");
            if (confirm("Are you sure you want to delete this chat?")) {
                fetch(`/api/chat/${chatId}/delete/`, {
                    method: "DELETE",
                    headers: {
                        'X-CSRFToken': getCookie('csrftoken')
                    }
                })
                    .then(res => res.json())
                    .then(data => {
                        if (data.status === "success") {
                            historyItem.remove();
                            // If it was the active chat, clear main chat
                            if (historyItem.classList.contains("active")) {
                                newChatBtn.click();
                            }
                        }
                    });
            }
            return;
        }

        if (editBtn) {
            e.stopPropagation();
            const historyItem = editBtn.closest(".history-item");
            const chatId = historyItem.getAttribute("data-id");
            const titleSpan = historyItem.querySelector(".chat-title");
            const oldTitle = titleSpan.textContent;
            const newTitle = prompt("Edit chat title/message:", oldTitle);

            if (newTitle && newTitle !== oldTitle) {
                fetch(`/api/chat/${chatId}/edit/`, {
                    method: "POST",
                    body: JSON.stringify({ message: newTitle }),
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRFToken': getCookie('csrftoken')
                    }
                })
                    .then(res => res.json())
                    .then(data => {
                        if (data.status === "success") {
                            titleSpan.textContent = data.message.length > 30 ? data.message.substring(0, 27) + "..." : data.message;
                        }
                    });
            }
            return;
        }

        if (!item) return;

        const chatId = item.getAttribute("data-id");
        if (!chatId) return;

        // Reset sidebar active state
        document.querySelectorAll(".history-item").forEach(i => i.classList.remove("active"));
        item.classList.add("active");

        // Clear chat box or show loading
        chatBox.innerHTML = '<div class="message-row bot"><div class="message-content"><div class="loading-dots"><span></span><span></span><span></span></div></div></div>';

        fetch(`/api/chat/${chatId}/`)
            .then(res => res.json())
            .then(data => {
                chatBox.innerHTML = ""; // Clear loader

                // Show user message
                appendMessage('user', data.user_message);

                // Show bot response
                appendMessage('bot', data.bot_response);

                // If there was a file, we could show a link, but the model has it in text usually
            })
            .catch(err => {
                chatBox.innerHTML = '<div class="message-row bot"><div class="message-content"><div class="text">Error loading chat history.</div></div></div>';
                console.error(err);
            });
    });

    const newChatBtn = document.querySelector(".new-chat-btn");

    newChatBtn.addEventListener("click", function () {
        // Clear chat box except for initial welcome message
        chatBox.innerHTML = `
            <div class="message-row bot">
                <div class="message-content">
                    <div class="avatar">AI</div>
                    <div class="text">Hello! I'm your AI assistant. You can send me messages or upload PDF and images for analysis. How can I help you today?</div>
                </div>
            </div>
        `;

        // Reset inputs
        chatInput.value = "";
        chatInput.style.height = 'auto';
        fileInput.value = "";
        fileIndicator.textContent = "";

        // Optional: focus back to input
        chatInput.focus();
    });

    function getCookie(name) {
        let cookieValue = null;
        if (document.cookie && document.cookie !== '') {
            const cookies = document.cookie.split(';');
            for (let i = 0; i < cookies.length; i++) {
                const cookie = cookies[i].trim();
                if (cookie.substring(0, name.length + 1) === (name + '=')) {
                    cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                    break;
                }
            }
        }
        return cookieValue;
    }
});
