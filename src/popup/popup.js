/**
 * MailboxAI Popup Logic
 */

document.addEventListener('DOMContentLoaded', async () => {
  const statusPill = document.getElementById('ai-status');
  const setupGuide = document.getElementById('setup-guide');
  const styleSelect = document.getElementById('prompt-style');

  // Check if API key is configured
  chrome.storage.local.get(['geminiApiKey'], (result) => {
    if (result.geminiApiKey) {
      statusPill.innerText = 'API Configured';
      statusPill.className = 'status-pill status-ready';
      setupGuide.style.display = 'none';
    } else {
      statusPill.innerText = 'API Key Needed';
      statusPill.className = 'status-pill status-demo';
      setupGuide.style.display = 'block';
    }
  });

  // Load saved preferences
  chrome.storage.local.get(['responseStyle', 'geminiApiKey'], (result) => {
    if (result.responseStyle) {
      styleSelect.value = result.responseStyle;
    }
    if (result.geminiApiKey) {
      document.getElementById('api-key').value = result.geminiApiKey;
    }
  });

  // Save API key
  const apiKeyInput = document.getElementById('api-key');
  
  const saveApiKey = () => {
    const apiKey = apiKeyInput.value.trim();
    chrome.storage.local.set({ geminiApiKey: apiKey }, () => {
      console.log('MailboxAI: API key saved:', apiKey ? 'Yes (hidden)' : 'No');
      if (apiKey) {
        alert('API key saved successfully! ✓');
      }
    });
  };
  
  apiKeyInput.addEventListener('blur', saveApiKey);
  apiKeyInput.addEventListener('change', saveApiKey);

  // Test API Key
  document.getElementById('test-api').addEventListener('click', async () => {
    const btn = document.getElementById('test-api');
    const originalText = btn.innerText;
    btn.innerText = 'Testing...';
    
    chrome.storage.local.get(['geminiApiKey'], async (result) => {
      const apiKey = result.geminiApiKey;
      
      if (!apiKey) {
        alert('Please enter an API key first!');
        btn.innerText = originalText;
        return;
      }

      try {
        // Using gemini-3-flash-preview
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: 'Say "API key works!" in 3 words.' }] }]
          })
        });

        if (response.ok) {
          const data = await response.json();
          alert('✅ API Key Works!\n\nResponse: ' + data.candidates[0].content.parts[0].text);
        } else {
          const error = await response.text();
          alert('❌ API Key Invalid\n\nError: ' + response.status + '\n' + error);
        }
      } catch (e) {
        alert('❌ Test Failed\n\n' + e.message);
      } finally {
        btn.innerText = originalText;
      }
    });
  });

  // Save changes
  styleSelect.addEventListener('change', () => {
    chrome.storage.local.set({ responseStyle: styleSelect.value });
  });
});
