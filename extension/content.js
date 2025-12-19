chrome.runtime.onMessage.addListener((req, sender, sendResponse) => {
  if (req.action === "GET_SELECTION") {
    sendResponse({ text: window.getSelection().toString() });
  }
});
