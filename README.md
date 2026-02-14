# 🧠 StudyBuddy – Mental Health Chatbot

A local, privacy‑focused mental health support chatbot for students.  
The backend runs a large language model (LLM) entirely on your machine via **LM Studio**, and the frontend provides a modern, responsive chat interface with conversation history and Markdown‑formatted responses.

<img width="1365" height="663" alt="Screenshot from 2026-02-14 17-54-59" src="https://github.com/user-attachments/assets/60e71411-1c21-45da-bcf2-1a7250918d41" />


---
- ## ✨ Features
	- **100% local & private** – No data leaves your computer.
	- **Structured responses** – The model is instructed to output Markdown (headings, lists, short paragraphs).
	- **Polished UI** – Glassmorphism design, smooth animations, and mobile‑responsive layout.
	- **Conversation history** – Automatically saved in your browser’s `localStorage`. Start new chats or revisit old ones.
	- **Markdown rendering** – Bot replies are beautifully formatted with syntax highlighting for code blocks.
	- **Typing indicator** – Shows when the bot is “thinking”.
	- **Easy setup** – Just run the backend and open the HTML file.
	- ---
- ## 🛠️ Prerequisites
	- **Python 3.8+** (for the FastAPI backend)
	- **LM Studio** – Download from [lmstudio.ai](https://lmstudio.ai/)
	- A modern web browser (Chrome, Firefox, Edge)
	  
	  ---
- ## Tech Stack
  
  | Layer     | Tech Used                          |
  |-----------|------------------------------------|
  | Backend   | Python, FastAPI, OpenAI Python SDK |
  | Frontend  | HTML, CSS, JavaScript              |
  | LLM       | TinyLlama (via LM Studio)          |
  | Middleware| CORS (Cross-Origin Resource Sharing)|
  ---
- ## Setup Instructions
- ### 1. Clone the Repository
  
  ```bash
  git clone git@github.com:Ud1t-S1ngh/student-mental-chatbot.git
  cd student-mental-chatbot
  ```
- ### 2. Configure LM Studio
	- Download and install [LM Studio](https://lmstudio.ai/)
	- Open LM Studio.
	- Download a compatible model – for example mistralai/mistral-7b-instruct-v0.3 (or a smaller one like Phi-3-mini for better performance on modest hardware).
	- Go to the Local Inference Server tab.
	- Set:
		- Port: 1234 (must match the backend’s base_url).
		- Model: Select the downloaded model.
		- (Optional) Adjust GPU offload layers if you have a dedicated GPU.
	- Click Start Server.
- ### 3. Set Up Backend (Python + FastAPI)
  
  ```bash
  cd backend/
  python3 -m venv venv
  source venv/bin/activate
  pip install -r requirements.txt
  uvicorn main:app --reload
  ```
  
  This will start your backend server at: `http://127.0.0.1:8000`
	- ### 4. Serve the Frontend
	  Simply open the `index.html` file in your browser:
		- ```bash
		  cd frontend/
		  open index.html  # or just double-click
		  ```
- ---
- ## Project Structure
  
  ```
  student-mental-chatbot/
  │
  ├── __pycache__/
  ├── .vscode/
  │   └── settings.json
  ├── backend/
  │   ├── __pycache__/
  │   └── main.py
  ├── env/
  │   ├── bin/
  │   ├── include/
  │   ├── lib/
  │   ├── lib64/
  │   ├── pyvenv.cfg
  │   └── gradient.svg
  ├── frontend/
  │   ├── index.html
  │   ├── script.js
  │   ├── styles.css
  │   └── logo.jpg
  ├── README.md
  └── requirements.txt
  ```
  ---
- ## Disclaimer
  
  This chatbot is not a replacement for professional mental health support. It is intended for general emotional assistance and educational purposes only.
- ## How It Works
- ### Backend
	- Receives a user message at /chat.
	- Maintains a conversation history (in memory) and sends it to LM Studio via the OpenAI‑compatible API.
	- The system prompt instructs the model to always respond in Markdown with short paragraphs, headings, and lists.
	- Returns the assistant’s reply to the frontend.
- ### Frontend
	- Displays messages in speech‑bubble style with avatars.
	- Uses marked and DOMPurify to safely convert Markdown to HTML.
	- Stores conversations in localStorage as JSON, with a sidebar for history.
	- Supports “New Chat” and deleting individual conversations.
- ## Configuration
	- ### System Prompt (backend/main.py)
	  You can customize the bot’s behaviour by editing the system prompt:
		- ```python
		  conversation = [{
		    "role": "user",
		    "content": (
		        "You are a mental health support chatbot for students.\n\n"
		        "IMPORTANT RESPONSE RULES:\n"
		        "- ALWAYS format responses in Markdown.\n"
		        "- Use short paragraphs (2–3 sentences max).\n"
		        "- Use bullet points or numbered lists where appropriate.\n"
		        "- Use headings (##) for sections.\n"
		        "- If giving steps, use a numbered list.\n"
		        "- Never respond as one long paragraph.\n"
		    )}]
		  ```
- ## Author
  
  Created with ❤️ by [Udit Narayan Singh]
