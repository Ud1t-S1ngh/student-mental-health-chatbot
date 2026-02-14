

// frontend/script.js

// DOM elements
const chatWindow = document.getElementById("chat-window");
const userInput = document.getElementById("user-input");
const sendBtn = document.getElementById("send-btn");
const typingIndicator = document.getElementById("typing-indicator");
const historyList = document.getElementById("history-list");
const newChatBtn = document.getElementById("new-chat-btn");

// Markdown configuration
marked.setOptions({ breaks: true, gfm: true });

// LocalStorage key
const STORAGE_KEY = "chatHistory";

// Current conversation ID
let currentConversationId = null;

// All conversations
let conversations = [];

// --- Helper functions ---
function generateId() {
  return Date.now().toString();
}

function formatTime(timestamp) {
  const date = new Date(parseInt(timestamp));
  return date.toLocaleString(undefined, { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' });
}

// Save conversations to localStorage
function saveConversations() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
}

// Load conversations from localStorage
function loadConversations() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      conversations = JSON.parse(stored);
    } catch (e) {
      conversations = [];
    }
  } else {
    conversations = [];
  }
}

// Create a new conversation
function createNewConversation() {
  const id = generateId();
  const newConv = {
    id: id,
    title: "New Chat",
    timestamp: id,
    messages: []
  };
  conversations.unshift(newConv); // newest first
  saveConversations();
  return id;
}

// Delete a conversation by ID
function deleteConversation(id) {
  conversations = conversations.filter(conv => conv.id !== id);
  saveConversations();

  // If there are no conversations left, create a new one
  if (conversations.length === 0) {
    currentConversationId = createNewConversation();
  } else {
    // If the deleted conversation was the current one, switch to the most recent
    if (currentConversationId === id) {
      currentConversationId = conversations[0].id;
    }
  }

  // Refresh sidebar and load the (new) current conversation
  renderHistory();
  loadConversationIntoChat(currentConversationId);
}

// Get conversation by ID
function getConversation(id) {
  return conversations.find(c => c.id === id);
}

// Update conversation title (based on first user message)
function updateConversationTitle(id) {
  const conv = getConversation(id);
  if (!conv) return;
  const firstUserMsg = conv.messages.find(m => m.role === "user");
  if (firstUserMsg) {
    // Truncate to 30 chars
    conv.title = firstUserMsg.content.length > 30
      ? firstUserMsg.content.substring(0, 27) + "..."
      : firstUserMsg.content;
  } else {
    conv.title = "New Chat";
  }
  saveConversations();
}

// Render history sidebar with delete buttons
function renderHistory() {
  historyList.innerHTML = "";
  conversations.forEach(conv => {
    const item = document.createElement("div");
    item.className = "history-item";
    if (conv.id === currentConversationId) {
      item.classList.add("active");
    }
    item.dataset.id = conv.id;

    // Left side: title and time
    const infoDiv = document.createElement("div");
    infoDiv.className = "history-item-info";

    const titleSpan = document.createElement("div");
    titleSpan.className = "history-item-title";
    titleSpan.textContent = conv.title;

    const timeSpan = document.createElement("div");
    timeSpan.className = "history-item-time";
    timeSpan.textContent = formatTime(conv.timestamp);

    infoDiv.appendChild(titleSpan);
    infoDiv.appendChild(timeSpan);

    // Delete button
    const deleteBtn = document.createElement("button");
    deleteBtn.className = "history-delete-btn";
    deleteBtn.innerHTML = '<i class="fas fa-trash"></i>';
    deleteBtn.title = "Delete conversation";
    deleteBtn.addEventListener("click", (e) => {
      e.stopPropagation(); // Prevent triggering the item's click event
      if (confirm("Are you sure you want to delete this conversation?")) {
        deleteConversation(conv.id);
      }
    });

    item.appendChild(infoDiv);
    item.appendChild(deleteBtn);

    item.addEventListener("click", () => {
      loadConversationIntoChat(conv.id);
    });

    historyList.appendChild(item);
  });
}

// Load a conversation into the chat window
function loadConversationIntoChat(id) {
  const conv = getConversation(id);
  if (!conv) return;
  currentConversationId = id;
  // Clear chat window
  chatWindow.innerHTML = '';
  // Re-add typing indicator
  chatWindow.appendChild(typingIndicator);
  // Render all messages
  conv.messages.forEach(msg => {
    addMessage(msg.role, msg.content, msg.role === "assistant");
  });
  // Update active state in sidebar
  renderHistory();
}

// Add a message to the current conversation and UI
function addMessageToCurrent(role, content, isMarkdown = false) {
  if (!currentConversationId) {
    currentConversationId = createNewConversation();
  }
  const conv = getConversation(currentConversationId);
  if (!conv) return;

  // Add to messages array
  conv.messages.push({ role, content });

  // Update title if this is the first user message
  if (role === "user" && conv.messages.filter(m => m.role === "user").length === 1) {
    updateConversationTitle(currentConversationId);
  }

  saveConversations();
  renderHistory(); // refresh sidebar (title may have changed)

  // Display in UI
  addMessage(role, content, isMarkdown);
}

// UI: display a message (without saving)
function addMessage(sender, text, isMarkdown = false) {
  const msgDiv = document.createElement("div");
  msgDiv.className = sender;

  // Avatar
  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.innerHTML = sender === "user" ? '<i class="fas fa-user"></i>' : '<i class="fas fa-robot"></i>';

  // Message content
  const contentDiv = document.createElement("div");
  contentDiv.className = "message-content";

  if (isMarkdown && sender === "assistant") {
    const rawHtml = marked.parse(text);
    const cleanHtml = DOMPurify.sanitize(rawHtml);
    contentDiv.innerHTML = cleanHtml;
  } else {
    contentDiv.textContent = text;
  }

  msgDiv.appendChild(avatar);
  msgDiv.appendChild(contentDiv);
  chatWindow.appendChild(msgDiv);

  chatWindow.scrollTo({ top: chatWindow.scrollHeight, behavior: 'smooth' });
}

// Typing indicator
function showTyping() {
  typingIndicator.classList.remove("hidden");
  chatWindow.scrollTop = chatWindow.scrollHeight;
}
function hideTyping() {
  typingIndicator.classList.add("hidden");
}

// Send message to backend
async function sendMessage() {
  const text = userInput.value.trim();
  if (!text) return;

  // Add user message to current conversation
  addMessageToCurrent("user", text, false);
  userInput.value = "";

  showTyping();

  try {
    const response = await fetch("http://localhost:8000/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: text })
    });

    if (!response.ok) throw new Error(`HTTP error ${response.status}`);

    const data = await response.json();
    hideTyping();

    if (data.error) {
      addMessageToCurrent("assistant", `⚠️ Error: ${data.error}`, false);
    } else {
      addMessageToCurrent("assistant", data.reply, true);
    }
  } catch (err) {
    hideTyping();
    console.error(err);
    addMessageToCurrent("assistant", "⚠️ Sorry, I couldn't reach the server. Please try again.", false);
  }
}

// New chat
function startNewChat() {
  const id = createNewConversation();
  currentConversationId = id;
  // Clear chat window
  chatWindow.innerHTML = '';
  chatWindow.appendChild(typingIndicator);
  renderHistory();
}

// Initialize
function init() {
  loadConversations();

  // If no conversations, create one
  if (conversations.length === 0) {
    currentConversationId = createNewConversation();
  } else {
    // Load the most recent conversation
    currentConversationId = conversations[0].id;
  }

  // Load that conversation into chat
  loadConversationIntoChat(currentConversationId);

  // Remove pulse after animation
  const logo = document.getElementById('bot-logo');
  logo.addEventListener('animationend', () => {
    logo.classList.remove('pulse');
  });

  // Event listeners
  sendBtn.addEventListener("click", sendMessage);
  userInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") sendMessage();
  });
  newChatBtn.addEventListener("click", startNewChat);

  userInput.focus();
}

// Start everything
init();
