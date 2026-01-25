# 📧 MailboxAI - Professional AI Email Assistant

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg) ![License](https://img.shields.io/badge/license-MIT-green.svg) ![Chrome](https://img.shields.io/badge/platform-Chrome_Extension-yellow.svg)

**MailboxAI** transforms your Gmail experience into a productivity powerhouse. It seamlessly integrates a professional AI assistant directly into your compose window, allowing you to draft, refine, and finalize emails in seconds using the world's best AI models.

## ✨ Features

### 🧠 Multi-Model AI Core

- **Google Gemini 3.0 Flash**: The default state-of-the-art model for balanced, high-quality reasoning.
- **Groq (Llama 3.1 8B Instant)**: Blazing fast, near-instant responses for quick drafts.

### 💎 Premium User Experience

- **Native Integration**: Floating "AI Draft" button blends perfectly with Gmail's UI.
- **Command Palette**: A sleek, glassmorphic overlay to input your instructions (e.g., "Decline but ask to reschedule").
- **Iterative Refinement**:
  - **Review Mode**: Preview your draft before inserting.
  - **Refine Input**: Don't like a specific part? Type commands like _"Make it punchier"_ or _"Remove the second paragraph"_ to instantly rewrite the draft.
- **Draft History**: Navigate through your previous generations for this session to pick the best version.

### ⚡ Smart Workflow

- **Quick Actions**: One-click chips for common replies (👍 Agree, 👎 Decline, 📅 Schedule).
- **Context Aware**: Automatically reads the previous email thread to generate relevant, context-aware replies.
- **Strict Formatting**: Ensures professional greetings, sign-offs, and paragraph structure every time.

## 🛠️ Installation

### Manual Installation (Developer Mode)

1.  **Clone the repository**
    ```bash
    git clone https://github.com/AbhijitMore/MailboxAI.git
    ```
2.  **Open Chrome Extensions**
    - Navigate to `chrome://extensions`
    - Enable **Developer Mode** (toggle in the top right).
3.  **Load Extension**
    - Click **"Load unpacked"**.
    - Select the cloned `MailboxAI` folder.

## ⚙️ Configuration

1.  Click the **MailboxAI icon** in your Chrome toolbar.
2.  **Select AI Provider**:
    - **Google Gemini**: Get a free key at [aistudio.google.com](https://aistudio.google.com/app/apikey).
    - **Groq**: Get a free key at [console.groq.com](https://console.groq.com/keys).
3.  Enter your API Key and click **"Test Connection"**.
4.  Optionally select your preferred **Tone** (Professional, Friendly, etc.).
5.  **Important**: Refresh your Gmail tab after saving settings!

## 📸 Gallery

|              Draft & Refine              |              Configuration               |
| :--------------------------------------: | :--------------------------------------: |
| ![Compose UI](src/assets/ui_compose.png) | ![Popup Config](src/assets/ui_popup.png) |

## 🔒 Privacy & Security

- **Local Storage Only**: Your API keys and preferences are stored locally in your browser (`chrome.storage.local`).
- **Direct Connections**: Requests are sent directly from your browser to Google or Groq APIs. No middleman servers.
- **Open Source**: The code is fully transparent and available for review.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
