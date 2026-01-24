// Debug script - paste this in the Gmail console to check API key status

chrome.storage.local.get(['geminiApiKey'], (result) => {
  console.log('=== MailboxAI Debug ===');
  console.log('API Key exists:', !!result.geminiApiKey);
  if (result.geminiApiKey) {
    console.log('API Key preview:', result.geminiApiKey.substring(0, 15) + '...');
    console.log('API Key length:', result.geminiApiKey.length);
  } else {
    console.log('❌ NO API KEY FOUND IN STORAGE');
    console.log('Please add your API key in the extension popup!');
  }
  console.log('======================');
});
