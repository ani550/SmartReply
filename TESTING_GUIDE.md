# SmartReply Testing Guide

## Quick Test in Gmail

### Step 1: Open Gmail

1. Go to https://mail.google.com
2. Make sure you're logged in

### Step 2: Open an Email and Reply

1. Click on any email to open it
2. Click the **Reply** button at the bottom
3. Wait for the reply box to appear

### Step 3: Look for the Button

The "Generate AI Reply" button should appear in the toolbar area where the Send button is located. It will have:

- A gradient purple/blue background
- White text saying "Generate AI Reply"
- A checkmark icon

### Step 4: Check Console for Errors

1. Press **F12** or **Cmd+Option+I** to open DevTools
2. Go to the **Console** tab
3. Look for messages starting with "SmartReply"

You should see:

```
SmartReply v1.0.0 initializing...
```

### Step 5: Run Diagnostic Script

Paste this into the console and press Enter:

```javascript
// SmartReply Diagnostic
console.log("=== SmartReply Diagnostic ===");
console.log("1. Extension loaded:", typeof MailboxAI !== "undefined");
console.log("2. Looking for reply toolbars...");

const toolbars = document.querySelectorAll(".btC");
console.log("   Found toolbars:", toolbars.length);

toolbars.forEach((toolbar, i) => {
  const hasButton = toolbar.querySelector(".mailbox-ai-btn");
  console.log(`   Toolbar ${i}: Has SmartReply button =`, !!hasButton);
});

console.log("3. Checking for button anywhere on page...");
const allButtons = document.querySelectorAll(".mailbox-ai-btn");
console.log("   Total SmartReply buttons found:", allButtons.length);

if (allButtons.length > 0) {
  console.log("✅ Extension is injecting buttons!");
} else {
  console.log("❌ No buttons found. Possible issues:");
  console.log("   - Extension not loaded");
  console.log("   - Gmail UI has changed");
  console.log("   - Reply box not open");
}
```

### Expected Results

**If Working:**

- You should see the gradient button in the reply toolbar
- Console shows "Extension is injecting buttons!"
- Clicking the button shows "Extracting context..." then generates a demo response

**If Not Working:**

- No button visible
- Console shows "No buttons found"
- Check that the extension is enabled in chrome://extensions

### Troubleshooting

**Button Not Appearing?**

1. Make sure the extension is enabled and reloaded
2. Refresh the Gmail page (Cmd+R)
3. Try opening a different email and clicking Reply
4. Check if Gmail's UI is in a different mode (try switching between default/comfortable/compact view)

**Console Errors?**

- Share the error messages - they'll help diagnose the issue

### Testing Demo Mode

If the button appears:

1. Click "Generate AI Reply"
2. You should see:
   - Button text changes to "Extracting context..."
   - Then "Generating reply..."
   - After ~1.5 seconds, a demo response appears in the reply box
3. The response will start with "[DEBUG: Gemini Nano is still activating...]"

This confirms the extension is working perfectly, even without the real AI!
