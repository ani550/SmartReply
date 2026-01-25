/**
 * MailboxAI Popup Logic
 */

document.addEventListener('DOMContentLoaded', async () => {
  const statusPill = document.getElementById('ai-status');
  const setupGuide = document.getElementById('setup-guide');
  const styleSelect = document.getElementById('prompt-style');
  const providerSelect = document.getElementById('ai-provider');
  const geminiSettings = document.getElementById('gemini-settings');
  const groqSettings = document.getElementById('groq-settings');
  const geminiKeyInput = document.getElementById('api-key');
  const groqKeyInput = document.getElementById('groq-api-key');
  const groqModelSelect = document.getElementById('groq-model');

  // Toggle Settings Visibility
  const updateSettingsUI = (provider) => {
    if (provider === 'groq') {
      geminiSettings.style.display = 'none';
      groqSettings.style.display = 'block';
    } else {
      geminiSettings.style.display = 'block';
      groqSettings.style.display = 'none';
    }
  };

  // Load saved preferences
  chrome.storage.local.get(['responseStyle', 'geminiApiKey', 'groqApiKey', 'aiProvider', 'groqModel'], (result) => {
    if (result.responseStyle) styleSelect.value = result.responseStyle;
    if (result.geminiApiKey) geminiKeyInput.value = result.geminiApiKey;
    if (result.groqApiKey) groqKeyInput.value = result.groqApiKey;
    if (result.groqModel) {
      groqModelSelect.value = result.groqModel;
      // Use fallback if the stored model no longer exists in options
      if (!groqModelSelect.value) {
        groqModelSelect.selectedIndex = 0;
      }
    }
    
    // Default to Gemini if not set
    const provider = result.aiProvider || 'gemini';
    providerSelect.value = provider;
    updateSettingsUI(provider);

    // Initial Status Check
    checkStatus(provider, result.geminiApiKey, result.groqApiKey);
  });

  const checkStatus = (provider, geminiKey, groqKey) => {
    const isReady = (provider === 'gemini' && geminiKey) || (provider === 'groq' && groqKey);
    if (isReady) {
      statusPill.innerText = 'API Configured';
      statusPill.className = 'status-pill status-ready';
      setupGuide.style.display = 'none';
    } else {
      statusPill.innerText = 'API Key Needed';
      statusPill.className = 'status-pill status-demo';
      setupGuide.style.display = 'block';
    }
  };

  // Save Settings
  const saveAllSettings = () => {
    const provider = providerSelect.value;
    const geminiKey = geminiKeyInput.value.trim();
    const groqKey = groqKeyInput.value.trim();
    const groqModel = groqModelSelect.value;
    const responseStyle = styleSelect.value;

    chrome.storage.local.set({
      aiProvider: provider,
      geminiApiKey: geminiKey,
      groqApiKey: groqKey,
      groqModel: groqModel,
      responseStyle: responseStyle
    }, () => {
      checkStatus(provider, geminiKey, groqKey);
    });
  };

  // Event Listeners
  providerSelect.addEventListener('change', () => {
    updateSettingsUI(providerSelect.value);
    saveAllSettings();
  });
  
  [geminiKeyInput, groqKeyInput, groqModelSelect, styleSelect].forEach(el => {
    el.addEventListener('change', saveAllSettings);
    el.addEventListener('blur', saveAllSettings);
  });

  // Test API Key
  document.getElementById('test-api').addEventListener('click', async () => {
    const btn = document.getElementById('test-api');
    const originalText = btn.innerText;
    btn.innerText = 'Testing...';
    
    const provider = providerSelect.value;

    if (provider === 'gemini') {
      const apiKey = geminiKeyInput.value.trim();
      if (!apiKey) { alert('Please enter a Gemini API key first!'); btn.innerText = originalText; return; }
      
      try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: 'Say "Hello" in 1 word.' }] }] })
        });
        
        if (response.ok) {
           const data = await response.json();
           const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || "OK";
           alert(`✅ Gemini Connected!\nResponse: ${reply}`);
        } else {
           throw new Error(`Status: ${response.status}`);
        }
      } catch (e) {
        alert('❌ Gemini Test Failed\n\n' + e.message);
      }
    } 
    else if (provider === 'groq') {
       const apiKey = groqKeyInput.value.trim();
       const model = groqModelSelect.value;
       if (!apiKey) { alert('Please enter a Groq API key first!'); btn.innerText = originalText; return; }

       try {
         const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
           method: 'POST',
           headers: {
             'Authorization': `Bearer ${apiKey}`,
             'Content-Type': 'application/json'
           },
           body: JSON.stringify({
             messages: [{ role: 'user', content: 'Say "Hello" in 1 word.' }],
             model: model || 'llama-3.1-8b-instant'
           })
         });

         if (response.ok) {
           const data = await response.json();
           const reply = data.choices?.[0]?.message?.content || "OK";
           alert(`✅ Groq Connected!\nResponse: ${reply}`);
         } else {
           const errText = await response.text();
           throw new Error(`Status: ${response.status}\n${errText}`);
         }
       } catch (e) {
         alert('❌ Groq Test Failed\n\n' + e.message);
       }
    }
    
    btn.innerText = originalText;
  });
});
