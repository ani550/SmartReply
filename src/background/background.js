/**
 * SmartReply Background Service Worker
 */

chrome.runtime.onInstalled.addListener(() => {
  console.log("SmartReply Extension Installed Successfully.");
});

// Handle messages from content scripts or popup if needed in the future
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'PING') {
    sendResponse({ status: 'OK' });
  }
  return true;
});
