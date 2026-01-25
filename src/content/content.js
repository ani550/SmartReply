/**
 * MailboxAI Content Script
 * Handles Gmail DOM observation and UI injection.
 */

// Basic AI Engine implementation for the content script
// In a real extension, we might use message passing to the background script,
// but for simplicity and performance with Gemini Nano, we'll try to use it directly.

const MAILBOX_AI_VERSION = '1.0.0';

class MailboxAI {
  constructor() {
    this.observer = null;
    this.model = null;
    this.init();
  }

  async init() {
    console.log(`MailboxAI v${MAILBOX_AI_VERSION} initializing...`);
    this.setupObserver();
  }

  /**
   * Watches for changes in the Gmail DOM to detect when an email thread or reply box is opened.
   */
  setupObserver() {
    console.log('MailboxAI: Setting up DOM observer...');
    
    // Initial check
    this.checkForReplyBox();
    
    // Set up mutation observer
    this.observer = new MutationObserver((mutations) => {
      console.log(`MailboxAI: DOM changed (${mutations.length} mutations)`);
      this.checkForReplyBox();
    });

    this.observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    // Also check periodically in case observer misses changes
    setInterval(() => {
      this.checkForReplyBox();
    }, 2000); // Check every 2 seconds
    
    console.log('MailboxAI: Observer setup complete');
  }

  /**
   * Checks if a reply box is currently visible and injects the "Generate" button.
   * Uses multiple detection strategies for Gmail's frequently-changing UI.
   */
  checkForReplyBox() {
    let foundAny = false;
    
    // Strategy 1: Find by role="textbox" (the actual compose area)
    const composeBoxes = document.querySelectorAll('div[role="textbox"][aria-label*="Message Body"]');
    console.log(`MailboxAI: Found ${composeBoxes.length} compose textboxes`);
    
    composeBoxes.forEach((box, index) => {
      // Find the toolbar by traversing up from the textbox
      let toolbar = this.findToolbarFromTextbox(box);
      if (toolbar) {
        console.log(`MailboxAI: Found toolbar for compose box ${index}`);
        if (!toolbar.querySelector('.mailbox-ai-btn')) {
          console.log(`MailboxAI: Injecting button into toolbar ${index}`);
          this.injectButton(toolbar);
          foundAny = true;
        } else {
          console.log(`MailboxAI: Button already exists in toolbar ${index}`);
        }
      } else {
        console.log(`MailboxAI: No toolbar found for compose box ${index}`);
      }
    });

    // Strategy 2: Look for common toolbar class patterns
    const toolbarSelectors = [
      '.btC',                    // Classic Gmail
      'div[role="toolbar"]',     // Newer Gmail
      '.gU.Up',                  // Alternative toolbar
      '.aDh',                    // Send button container
      '.dC'                      // Another toolbar variant
    ];
    
    toolbarSelectors.forEach(selector => {
      const toolbars = document.querySelectorAll(selector);
      if (toolbars.length > 0) {
        console.log(`MailboxAI: Found ${toolbars.length} toolbars via selector: ${selector}`);
      }
      toolbars.forEach((toolbar, index) => {
        // Make sure this toolbar is in a compose/reply context
        if (this.isReplyToolbar(toolbar) && !toolbar.querySelector('.mailbox-ai-btn')) {
          console.log(`MailboxAI: Injecting button via ${selector} (toolbar ${index})`);
          this.injectButton(toolbar);
          foundAny = true;
        }
      });
    });
    
    if (!foundAny) {
      console.log('MailboxAI: No suitable toolbars found for injection');
    }
  }

  /**
   * Finds the toolbar element by traversing up from a textbox.
   */
  findToolbarFromTextbox(textbox) {
    let current = textbox;
    // Traverse up to 10 levels to find a toolbar-like container
    for (let i = 0; i < 10; i++) {
      current = current.parentElement;
      if (!current) break;
      
      // Look for toolbar indicators
      if (current.querySelector('div[role="button"][aria-label*="Send"]') ||
          current.querySelector('.T-I.J-J5-Ji.aoO.v7.T-I-atl.L3')) {
        return current;
      }
    }
    return null;
  }

  /**
   * Checks if a toolbar is actually part of a reply/compose interface.
   */
  isReplyToolbar(toolbar) {
    // Check if it contains a Send button or is near a compose area
    const hasSendButton = toolbar.querySelector('[aria-label*="Send"]') || 
                          toolbar.querySelector('.T-I-atl') ||
                          toolbar.textContent.includes('Send');
    
    const nearComposeBox = toolbar.closest('div[role="dialog"]') || 
                           toolbar.closest('.M9') ||
                           toolbar.querySelector('div[role="textbox"]');
    
    return hasSendButton || nearComposeBox;
  }

  /**
   * Injects the MailboxAI premium button into the Gmail toolbar.
   */
  injectButton(toolbar) {
    // Mark the compose container to prevent duplicate injections
    const composeContainer = toolbar.closest('[role="dialog"]') || toolbar.closest('.M9') || toolbar;
    if (composeContainer.hasAttribute('data-mailboxai-injected')) {
      console.log('MailboxAI: Container already has button, skipping');
      return; 
    }
    composeContainer.setAttribute('data-mailboxai-injected', 'true');
    console.log('MailboxAI: Creating and injecting premium button...');

    const btn = document.createElement('button');
    btn.type = 'button'; 
    btn.className = 'mailbox-ai-btn';
    // Use a premium sparkle icon
    btn.innerHTML = `
      <svg viewBox="0 0 24 24">
        <path d="M9,9.5L12,2L15,9.5L22.5,12L15,14.5L12,22L9,14.5L1.5,12L9,9.5ZM12,6.5L13.5,10.5L17.5,12L13.5,13.5L12,17.5L10.5,13.5L6.5,12L10.5,10.5L12,6.5Z"/>
      </svg>
      <span>AI Draft</span>
    `;
    
    // Add hover effect via JS for smoother text reveal if needed, 
    // but CSS handles most of it.
    
    btn.addEventListener('click', (e) => {
      console.log('MailboxAI: Button clicked!');
      e.preventDefault();
      e.stopPropagation();
      this.handleGenerate(btn, toolbar);
    });

    // Insert at the beginning of the toolbar
    toolbar.prepend(btn);
    console.log('MailboxAI: Premium button injected successfully');
  }

  /**
   * Shows the premium prompt dialog.
   */
  /**
   * Shows the premium command palette (Prompt Dialog).
   */
  async handleGenerate(btn, toolbar) {
    if (document.querySelector('.mailbox-ai-dialog')) return;

    this.draftHistory = [];
    this.currentHistoryIndex = -1;

    const dialog = document.createElement('div');
    dialog.className = 'mailbox-ai-dialog';
    
    // Command Palette Structure
    dialog.innerHTML = `
      <div class="mai-dialog-header">
        <div class="mai-title">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12,2A10,10,0,1,0,22,12,10.011,10.011,0,0,0,12,2Zm0,18a8,8,0,1,1,8-8A8.009,8.009,0,0,1,12,20Zm4.28-10.72-5,5a.75.75,0,0,1-1.06,0l-2.5-2.5a.75.75,0,0,1,1.06-1.06l1.97,1.97,4.47-4.47a.75.75,0,0,1,1.06,1.06Z"/></svg>
          MailboxAI
        </div>
        <button class="mai-close" aria-label="Close">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>

      <!-- VIEW 1: INPUT PROMPT -->
      <div id="mai-input-view">
        <textarea class="mailbox-ai-textarea" id="mai-input-text" rows="2" placeholder="Tell AI what to write... (e.g. 'Accept and ask for time')"></textarea>
        
        <div class="mai-chips">
          <div class="mai-chip">👍 Agree</div>
          <div class="mai-chip">👎 Decline</div>
          <div class="mai-chip">📅 Schedule</div>
          <div class="mai-chip">❓ Ask details</div>
        </div>

        <div class="mailbox-ai-actions">
          <div style="font-size: 11px; color: #999; font-weight: 500;">Powered by Gemini / Groq</div>
          <button class="mailbox-ai-btn-primary" id="mai-generate-btn">Generate Reply</button>
        </div>
      </div>

      <!-- VIEW 2: REVIEW & REFINE (Hidden by default) -->
      <div id="mai-review-view" style="display: none;">
        <!-- Draft Preview -->
        <textarea class="mailbox-ai-textarea" id="mai-review-text" rows="8" placeholder="Generating..." style="min-height: 150px; font-size: 13px; line-height: 1.5; margin-bottom: 8px;"></textarea>
        
        <!-- Refinement Input -->
        <div style="display: flex; gap: 8px; margin-bottom: 8px;">
           <input type="text" id="mai-refine-input" class="mailbox-ai-textarea" style="min-height: 38px; padding: 8px 12px; font-size: 13px;" placeholder="Refine... (e.g. 'Make it shorter', 'Add 2pm meeting')">
           <button class="mai-secondary-btn" id="mai-update-btn" style="white-space: nowrap;">Update</button>
        </div>

        <div class="mailbox-ai-actions" style="justify-content: space-between;">
          <div style="display: flex; gap: 8px; align-items: center;">
            <button class="mai-icon-btn" id="mai-prev-draft" title="Previous Draft" disabled>←</button>
            <span id="mai-draft-count" style="font-size: 11px; color: #999;">1/1</span>
            <button class="mai-icon-btn" id="mai-next-draft" title="Next Draft" disabled>→</button>
          </div>
          
          <button class="mailbox-ai-btn-primary" id="mai-insert-btn">Insert</button>
        </div>
      </div>
    `;

    // Ensure parent relative for positioning the absolute dialog
    const parent = btn.closest('div') || btn.parentElement;
    parent.style.position = 'relative';
    parent.appendChild(dialog); 

    // Elements
    const views = {
        input: dialog.querySelector('#mai-input-view'),
        review: dialog.querySelector('#mai-review-view')
    };
    const inputs = {
        prompt: dialog.querySelector('#mai-input-text'),
        review: dialog.querySelector('#mai-review-text'),
        refine: dialog.querySelector('#mai-refine-input')
    };
    const buttons = {
        close: dialog.querySelector('.mai-close'),
        generate: dialog.querySelector('#mai-generate-btn'),
        insert: dialog.querySelector('#mai-insert-btn'),
        update: dialog.querySelector('#mai-update-btn'),
        prev: dialog.querySelector('#mai-prev-draft'),
        next: dialog.querySelector('#mai-next-draft')
    };
    const labels = {
        count: dialog.querySelector('#mai-draft-count')
    };
    const chips = dialog.querySelectorAll('.mai-chip');

    inputs.prompt.focus();

    // --- State Management ---
    const updateReviewUI = () => {
        inputs.review.value = this.draftHistory[this.currentHistoryIndex] || "";
        labels.count.innerText = `${this.currentHistoryIndex + 1}/${this.draftHistory.length}`;
        buttons.prev.disabled = this.currentHistoryIndex <= 0;
        buttons.next.disabled = this.currentHistoryIndex >= this.draftHistory.length - 1;
        inputs.refine.value = ""; // Clear refinement input on new draft
    };

    const switchToReview = () => {
        views.input.style.display = 'none';
        views.review.style.display = 'block';
        inputs.review.focus();
    };

    // --- Event Handlers ---
    const closeDialog = () => {
      dialog.style.opacity = '0';
      dialog.style.transform = 'translateY(10px)';
      setTimeout(() => dialog.remove(), 200);
    };
    buttons.close.onclick = closeDialog;

    // Direct Chip Input
    chips.forEach(chip => {
      chip.onclick = () => {
        const text = chip.innerText.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF] ?/g, ''); 
        inputs.prompt.value = text + " ";
        inputs.prompt.focus();
      };
    });

    // GENERATE (Initial)
    buttons.generate.onclick = async () => {
      const userInstructions = inputs.prompt.value.trim() || "Write a professional reply.";
      await this.runGeneration(btn, toolbar, userInstructions, null, dialog, () => {
          switchToReview();
          updateReviewUI();
      });
    };

    // UPDATE / REFINE
    buttons.update.onclick = async () => {
        const refinement = inputs.refine.value.trim();
        if (!refinement) return; // Don't run empty

        const currentDraft = inputs.review.value; // Get potentially edited text
        
        await this.runGeneration(btn, toolbar, refinement, currentDraft, dialog, () => {
            updateReviewUI();
        });
    };
    
    // Allow Enter key in refinement input
    inputs.refine.onkeydown = (e) => {
        if (e.key === 'Enter') buttons.update.click();
    };

    // HISTORY NAVIGATION
    buttons.prev.onclick = () => {
        if (this.currentHistoryIndex > 0) {
            this.currentHistoryIndex--;
            updateReviewUI();
        }
    };
    buttons.next.onclick = () => {
        if (this.currentHistoryIndex < this.draftHistory.length - 1) {
            this.currentHistoryIndex++;
            updateReviewUI();
        }
    };

    // INSERT (Final Action)
    buttons.insert.onclick = () => {
        const finalText = inputs.review.value;
        this.insertReply(toolbar, finalText);
        closeDialog();
    };
  }

  /**
   * Shared logic for generating content and updating history.
   * If currentDraft is provided, it performs a refinement.
   */
  async runGeneration(btn, toolbar, userInstructions, currentDraft, dialog, onSuccess) {
      console.log('MailboxAI: Generating reply...');
      
      const overlay = document.createElement('div');
      overlay.className = 'mai-loading-overlay';
      overlay.innerHTML = `
        <div class="mai-spinner"></div>
        <div style="font-size: 13px; font-weight: 500; color: #666;">${currentDraft ? 'Refining...' : 'Drafting reply...'}</div>
      `;
      dialog.appendChild(overlay);

    try {
      let emailContent = this.extractEmailContent() || "No previous context.";
      let fullContext = "";

      if (currentDraft) {
          // ITERATIVE REFINEMENT PROMPT
          fullContext = `
            ORIGINAL EMAIL CONTEXT:
            "${emailContent}"

            CURRENT DRAFT (The user wants to edit this):
            "${currentDraft}"

            USER'S REFINEMENT INSTRUCTION:
            "${userInstructions}"

            TASK:
            Rewrite the "CURRENT DRAFT" to satisfy the "USER'S REFINEMENT INSTRUCTION". 
            - Keep the parts of the draft that don't conflict with the new instruction.
            - Ensure the tone remains professional.
            - Output ONLY the new email body.
          `;
      } else {
          // INITIAL GENERATION PROMPT
          fullContext = `EMAIL CONTEXT:\n"${emailContent}"\n\nUSER INSTRUCTIONS:\n"${userInstructions}"`;
      }

      const response = await this.callAI(fullContext);
      
      // Add to history
      this.draftHistory.push(response);
      this.currentHistoryIndex = this.draftHistory.length - 1;
      
      overlay.remove();
      onSuccess();

    } catch (error) {
      console.error("MailboxAI Error:", error);
      alert(`MailboxAI Error: ${error.message}`);
      overlay.remove();
    }
  }

  // Legacy compatibility function if needed, otherwise removed in favor of runGeneration
  // async generateReply(...) { ... } removed as it is refactored above.

  /**
   * Extracts the content of the currently opened email thread.
   */
  extractEmailContent() {
    // This is a simplified selector; Gmail's DOM is complex and may require more robust extraction
    const emailBodies = document.querySelectorAll('.a3s.aiL'); // Classes for email message body
    if (emailBodies.length === 0) return null;
    
    // Get the last (most recent) message in the thread
    const latestMessage = emailBodies[emailBodies.length - 1];
    return latestMessage.innerText;
  }


  /**
   * Wrapper for the AI call - supports Gemini and Groq.
   */
  async callAI(context) {
    if (!chrome || !chrome.storage || !chrome.storage.local) {
      throw new Error('Extension updated. Please refresh the page.');
    }

    return new Promise((resolve) => {
      chrome.storage.local.get(['aiProvider'], async (result) => {
        const provider = result.aiProvider || 'gemini';
        console.log(`MailboxAI: Using provider: ${provider}`);
        
        if (provider === 'groq') {
          resolve(await this.callGroqAPI(context));
        } else {
          resolve(await this.callGeminiAPI(context));
        }
      });
    });
  }

  /**
   * Calls the Groq API.
   */
  async callGroqAPI(context) {
    console.log('MailboxAI: Attempting Groq API call...');
    
    return new Promise((resolve) => {
      chrome.storage.local.get(['groqApiKey', 'groqModel'], async (result) => {
        const apiKey = result.groqApiKey;
        const model = result.groqModel || 'llama-3.1-8b-instant';
        
        if (!apiKey) {
          console.warn('MailboxAI: No Groq API key found. Using demo mode.');
          resolve(await this.demoGenerate(context));
          return;
        }

        try {
          const prompt = `
            You are a professional email assistant. 
            Draft a reply to the following email.
            
            STRICT FORMATTING RULES:
            1. Start with a proper greeting (e.g., "Hi [Name]," or "Dear [Name],").
            2. Write specific, relevant content in exactly 2-3 short paragraphs.
            3. End with "Thank you," followed by "Abhijit" on the next line.
            4. Do NOT include subject lines or placeholders like [Your Name].
            5. Keep the tone professional but natural.

            EMAIL CONTEXT:
            "${context}"
          `;

          const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${apiKey}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              messages: [{ role: 'user', content: prompt }],
              model: model
            })
          });

          if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Groq API Error: ${response.status} - ${errorText}`);
          }

          const data = await response.json();
          const reply = data.choices?.[0]?.message?.content;
          
          if (!reply) throw new Error('No content returned from Groq');
          
          console.log('MailboxAI: Groq response received, length:', reply.length);
          resolve(reply);

        } catch (error) {
          console.error('MailboxAI: Groq API failed:', error);
          if (!error.message.includes('Extension context invalidated')) {
             resolve(await this.demoGenerate(context));
          } else {
             console.error('Extension context invalidated.');
          }
        }
      });
    });
  }

  /**
   * Calls the Gemini API as a fallback.
   */
  async callGeminiAPI(context) {
    console.log('MailboxAI: Attempting Gemini API call...');
    
    // Get API key from storage
    return new Promise((resolve, reject) => {
      chrome.storage.local.get(['geminiApiKey'], async (result) => {
        const apiKey = result.geminiApiKey;
        console.log('MailboxAI: Retrieved API key from storage:', apiKey ? `Yes (${apiKey.substring(0, 10)}...)` : 'No');
        
        if (!apiKey) {
          console.warn('MailboxAI: No API key found. Using demo mode.');
          resolve(await this.demoGenerate(context));
          return;
        }

        try {
          console.log('MailboxAI: Making API request to Gemini 3 Flash Preview...');
          
          const prompt = `
            You are a professional email assistant. 
            Draft a reply to the following email.
            
            STRICT FORMATTING RULES:
            1. Start with a proper greeting (e.g., "Hi [Name]," or "Dear [Name],").
            2. Write specific, relevant content in exactly 2-3 short paragraphs.
            3. End with "Thank you," followed by "Abhijit" on the next line.
            4. Do NOT include subject lines or placeholders like [Your Name].
            5. Keep the tone professional but natural.

            EMAIL CONTEXT:
            "${context}"
          `;

          const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{
                parts: [{ text: prompt }]
              }]
            })
          });

          console.log('MailboxAI: API response status:', response.status);

          if (!response.ok) {
            const errorText = await response.text();
            console.error('MailboxAI: API Error Response:', errorText);
            throw new Error(`API Error: ${response.status} - ${errorText}`);
          }

          const data = await response.json();
          console.log('MailboxAI: API response data:', data);

          if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
            console.warn('MailboxAI: No valid candidates returned. This might be due to safety settings or model unavailability.', data);
            throw new Error('No valid response generated by AI.');
          }

          const reply = data.candidates[0].content.parts[0].text;
          console.log('MailboxAI: Gemini API response received, length:', reply.length);
          resolve(reply);
        } catch (error) {
          console.error('MailboxAI: Gemini API failed:', error);

          // Only show alert if it's not the "Extension context invalidated" error which is expected on reload
          if (!error.message.includes('Extension context invalidated')) {
             console.log('MailboxAI: Falling back to demo mode due to error');
             resolve(await this.demoGenerate(context));
          } else {
             console.error('Extension context invalidated. Please refresh the page.');
          }
        }
      });
    });
  }

  /**
   * Generates a high-quality demo response when the local AI is unavailable.
   */
  demoGenerate(context) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(`[DEBUG: Gemini Nano is still activating on your machine]\n\nDear sender,\n\nThank you for reaching out regarding your recent email. I have received the details and would be happy to discuss this further. Please let me know if you are available for a brief call next week to finalize the details.\n\nBest regards,\n(Processed by MailboxAI)`);
      }, 1200);
    });
  }

  /**
   * Inserts the generated reply into the Gmail reply text area.
   */
  insertReply(toolbar, text) {
    // Find the closest reply box (editable div)
    const container = toolbar.closest('.M9'); // Parent container for reply area
    if (!container) {
      console.warn("Could not find reply container");
      return;
    }

    const textArea = container.querySelector('div[role="textbox"]');
    if (textArea) {
      // Clear or append? Usually we append or replace. Let's replace placeholder.
      textArea.innerText = text;
      // Trigger input event so Gmail detects the change
      textArea.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }
}

// Initialize the extension logic
new MailboxAI();
