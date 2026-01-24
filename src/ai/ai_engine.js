/**
 * AI Engine for MailboxAI
 * Interfaces with Chrome's built-in Gemini Nano (Prompt API).
 */

class AIEngine {
  constructor() {
    this.session = null;
  }

  /**
   * Checks if the Prompt API is available in the current browser.
   * @returns {Promise<string>} 'readily', 'after-download', or 'no'
   */
  async checkAvailability() {
    if (!window.ai || !window.ai.languageModel) {
      console.warn("MailboxAI: promptAPI is not available in this browser.");
      return "no";
    }
    const availability = await window.ai.languageModel.availability();
    return availability;
  }

  /**
   * Initializes a new AI session.
   * @param {Object} options Configuration for the language model.
   */
  async initSession(options = {}) {
    const availability = await this.checkAvailability();
    if (availability === "no") {
      throw new Error("Gemini Nano is not supported or enabled.");
    }

    try {
      this.session = await window.ai.languageModel.create(options);
      return this.session;
    } catch (error) {
      console.error("MailboxAI: Failed to create AI session", error);
      throw error;
    }
  }

  /**
   * Generates a response based on the provided email context.
   * @param {string} emailBody The body of the email to reply to.
   * @param {string} userPrompt Additional instructions from the user.
   * @returns {Promise<string>} The generated response.
   */
  async generateResponse(
    emailBody,
    userPrompt = "Write a professional and concise reply.",
  ) {
    if (!this.session) {
      await this.initSession({
        systemPrompt:
          "You are a professional email assistant. Your task is to draft high-quality, concise, and helpful email replies based on the provided context.",
      });
    }

    const fullPrompt = `
      Context (Received Email):
      """
      ${emailBody}
      """

      User Instructions: ${userPrompt}

      Draft a professional reply:
    `;

    try {
      const result = await this.session.prompt(fullPrompt);
      return result;
    } catch (error) {
      console.error("MailboxAI: Generation failed", error);
      throw error;
    }
  }

  /**
   * Streams a response based on the provided email context.
   * @param {string} emailBody
   * @param {Function} onChunk Callback for each streamed chunk.
   */
  async streamResponse(
    emailBody,
    onChunk,
    userPrompt = "Write a professional and concise reply.",
  ) {
    if (!this.session) {
      await this.initSession();
    }

    const fullPrompt = `Email Context: ${emailBody}\n\nTask: ${userPrompt}\n\nReply:`;

    try {
      const stream = this.session.promptStreaming(fullPrompt);
      for await (const chunk of stream) {
        onChunk(chunk);
      }
    } catch (error) {
      console.error("MailboxAI: Streaming failed", error);
      throw error;
    }
  }

  destroy() {
    if (this.session) {
      this.session.destroy();
      this.session = null;
    }
  }
}

export default new AIEngine();
