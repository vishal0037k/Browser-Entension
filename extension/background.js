const GROQ_API_KEY = "";

async function callGroq(systemPrompt, userText) {
  const response = await fetch(
    "https://api.groq.com/openai/v1/chat/completions",
    {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${GROQ_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userText }
        ],
        temperature: 0.2,
        max_tokens: 512
      })
    }
  );

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Groq ${response.status}: ${err}`);
  }

  const data = await response.json();
  console.log("GROQ RAW:", data);

  if (!data.choices || !data.choices.length) {
    throw new Error("Empty response from Groq");
  }

  return data.choices[0].message.content;
}

chrome.runtime.onMessage.addListener((req, sender, sendResponse) => {
  (async () => {
    try {
      let result = "";

      // Check Grammer
      if (req.type === "GRAMMAR") {
        result = await callGroq(
          "Correct the grammar and return ONLY the corrected text.",
          req.text
        );
      }

      // Rewrite
      if (req.type === "REWRITE") {
        result = await callGroq(
          "Rewrite the text to sound natural and fluent.",
          req.text
        );
      }

      // Detect Language
      if (req.type === "DETECT_LANG") {
        result = await callGroq(
          "Detect the language of the text and respond ONLY with the language name.",
          req.text
        );
      }


      // Translate (AUTO source language)
      if (req.type === "TRANSLATE") {
        result = await callGroq(
          `You are a professional translator.
Detect the source language automatically and translate the text into ${req.targetLang}.
Return ONLY the translated text, nothing else.`,
          req.text
        );
      }

      // If api is not working
      sendResponse({ result });
    } catch (err) {
      console.error("GROQ ERROR:", err.message);
      sendResponse({ error: err.message });
    }
  })();

  return true;
});
