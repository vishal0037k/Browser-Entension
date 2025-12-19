const input = document.getElementById("input");
const output = document.getElementById("output");
const loader = document.getElementById("loader");
const detected = document.getElementById("detected");
const languageSelect = document.getElementById("language");
const copyBtn = document.getElementById("copy");

// Hide copy initially
copyBtn.style.display = "none";

/* ---------------- LOADER ---------------- */
function showLoader(show) {
  loader.style.display = show ? "flex" : "none";
}

/* ---------------- COPY ---------------- */
copyBtn.onclick = () => {
  const text = output.innerText.trim();
  if (!text) return;

  navigator.clipboard.writeText(text);
  copyBtn.innerText = "Copied ✓";

  setTimeout(() => {
    copyBtn.innerText = "Copy";
  }, 1500);
};

/* ---------------- SEND ---------------- */
function send(type, extra = {}) {
  const text = input.value.trim();

  if (!text) {
    output.innerText = "Enter or select some text.";
    copyBtn.style.display = "none";
    return;
  }

  showLoader(true);

  // Clear output ONLY for non-detect actions
  if (type !== "DETECT_LANG") {
    output.innerText = "";
    copyBtn.style.display = "none";
  }

  chrome.runtime.sendMessage(
    { type, text, ...extra },
    (res) => {
      showLoader(false);

      if (res?.error) {
        output.innerText = res.error;
        copyBtn.style.display = "none";
        return;
      }

      if (type === "DETECT_LANG") {
        detected.innerText = `Detected Language: ${res.result}`;
      } else {
        output.innerText = res.result;
        copyBtn.style.display = "block";
      }
    }
  );
}

/* ---------------- BUTTONS ---------------- */
document.getElementById("grammar").onclick = () =>
  send("GRAMMAR");

document.getElementById("rewrite").onclick = () =>
  send("REWRITE");

document.getElementById("translate").onclick = () =>
  send("TRANSLATE", {
    targetLang: languageSelect.value
  });

/* ---------------- AUTO DETECT ---------------- */
let detectTimeout;
input.addEventListener("input", () => {
  clearTimeout(detectTimeout);

  detectTimeout = setTimeout(() => {
    if (input.value.trim()) {
      send("DETECT_LANG");
    }
  }, 600);
});
