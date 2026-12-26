const modelSelect = document.querySelector("#modelSelect");
const modelNote = document.querySelector("#modelNote");
const chatForm = document.querySelector("#chatForm");
const promptInput = document.querySelector("#promptInput");
const sendButton = document.querySelector("#sendButton");
const messagesEl = document.querySelector("#messages");
const welcomeEl = document.querySelector("#welcome");
const historyList = document.querySelector("#historyList");
const connectionStatus = document.querySelector("#connectionStatus");
const sidebar = document.querySelector("#sidebar");
const toast = document.querySelector("#toast");

let models = [];
let chats = [];
let activeChatId = null;
let busy = false;
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
}

function newChat() {
  const chat = { id: crypto.randomUUID(), title: "New chat", contents: [], visible: [] };
  chats.unshift(chat);
  activeChatId = chat.id;
  renderHistory();
  renderMessages();
  if (window.innerWidth > 680) promptInput.focus();
}

function activeChat() {
  return chats.find((chat) => chat.id === activeChatId);
}

function renderHistory() {
  historyList.replaceChildren();
  chats.filter((chat) => chat.visible.length).forEach((chat) => {
    const button = document.createElement("button");
    button.className = "history-item" + (chat.id === activeChatId ? " active" : "");
    button.textContent = chat.title;
    button.title = chat.title;
    button.addEventListener("click", () => {
      activeChatId = chat.id;
      renderHistory();
      renderMessages();
      if (window.innerWidth <= 680) sidebar.classList.add("collapsed");
    });
    historyList.append(button);
  });
}

function addMessage(role, text) {
  const row = document.createElement("div");
  row.className = "message " + role;
  if (role === "assistant") {
    const avatar = document.createElement("div");
    avatar.className = "avatar";
    avatar.textContent = "✦";
    row.append(avatar);
  }
  const content = document.createElement("div");
  content.className = "message-content";
  content.textContent = text;
  row.append(content);
  messagesEl.append(row);
  return content;
}

function renderMessages() {
  messagesEl.replaceChildren();
  const chat = activeChat();
  welcomeEl.hidden = Boolean(chat?.visible.length);
  (chat?.visible || []).forEach((item) => addMessage(item.role, item.text));
}

async function loadModels() {
  try {
    const response = await fetch("/api/models");
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Could not load models.");
    models = data.models || [];
    modelSelect.replaceChildren();
    if (!models.length) throw new Error("Google returned no models for this API key.");

    const chatModels = models.filter((model) =>
      (model.supportedGenerationMethods || []).includes("generateContent")
    );
    const otherModels = models.filter((model) =>
      !(model.supportedGenerationMethods || []).includes("generateContent")
    );

    function addModelGroup(label, items, disableNonChat = false) {
      if (!items.length) return;
      const group = document.createElement("optgroup");
      group.label = label;
      items.forEach((model) => {
        const option = document.createElement("option");
        option.value = model.name;
        option.textContent = model.displayName + (disableNonChat ? " — separate API" : "");
        option.title = [
          model.description,
          "Methods: " + ((model.supportedGenerationMethods || []).join(", ") || "not reported")
        ].filter(Boolean).join("\\n");
        option.disabled = disableNonChat;
        group.append(option);
      });
      modelSelect.append(group);
    }

    addModelGroup("Chat models available to this API key", chatModels);
    addModelGroup("Other Google models (not usable in this chat yet)", otherModels, true);

    modelSelect.disabled = chatModels.length === 0;
    modelNote.textContent = chatModels.length + " chat · " + otherModels.length + " other";
    connectionStatus.textContent = "API connected";
  } catch (error) {
    modelSelect.replaceChildren(new Option("Models unavailable", ""));
    connectionStatus.textContent = error.message;
    modelNote.textContent = "API key needed";
  }
}

function setBusy(value) {
  busy = value;
  sendButton.disabled = value;
  modelSelect.disabled = value || !models.some((model) =>
    (model.supportedGenerationMethods || []).includes("generateContent")
  );
  sendButton.textContent = value ? "…" : "↑";
}

async function sendPrompt(rawPrompt) {
  const prompt = rawPrompt.trim();
  if (!prompt || busy) return;
  if (!activeChat()) newChat();

  const chat = activeChat();
  if (!chat.visible.length) chat.title = prompt.length > 34 ? prompt.slice(0, 34) + "…" : prompt;

  chat.contents.push({ role: "user", parts: [{ text: prompt }] });
  chat.visible.push({ role: "user", text: prompt });
  renderMessages();
  renderHistory();

  const replyEl = addMessage("assistant", "Thinking…");
  welcomeEl.hidden = true;
  setBusy(true);

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: modelSelect.value,
        contents: chat.contents,
        generationConfig: { temperature: 0.7, maxOutputTokens: 2048 }
      })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Request failed.");
    replyEl.textContent = data.text;
    chat.contents.push({ role: "model", parts: [{ text: data.text }] });
    chat.visible.push({ role: "assistant", text: data.text });
  } catch (error) {
    replyEl.textContent = "Error: " + error.message;
    chat.contents.pop();
    chat.visible.pop();
  } finally {
    setBusy(false);
    renderHistory();
  }
}

chatForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const prompt = promptInput.value;
  if (!prompt.trim() || busy) return;
  promptInput.value = "";
  promptInput.style.height = "auto";
  await sendPrompt(prompt);
});

promptInput.addEventListener("input", () => {
  promptInput.style.height = "auto";
  promptInput.style.height = Math.min(promptInput.scrollHeight, 180) + "px";
});
promptInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    chatForm.requestSubmit();
  }
});

document.querySelector("#newChatButton").addEventListener("click", () => {
  newChat();
  if (window.innerWidth <= 680) sidebar.classList.add("collapsed");
});
document.querySelector("#menuButton").addEventListener("click", () => sidebar.classList.toggle("collapsed"));
document.querySelector("#mobileMenuButton").addEventListener("click", () => sidebar.classList.toggle("collapsed"));
document.querySelector("#themeButton").addEventListener("click", () => {
  document.body.classList.toggle("dark");
  document.querySelector("#themeButton").textContent = document.body.classList.contains("dark") ? "☾" : "☼";
});
document.querySelector("#suggestions").addEventListener("click", (event) => {
  const card = event.target.closest("[data-prompt]");
  if (!card) return;
  promptInput.value = card.dataset.prompt;
  promptInput.focus();
  promptInput.dispatchEvent(new Event("input"));
});
document.querySelector("#attachButton").addEventListener("click", () => document.querySelector("#fileInput").click());
document.querySelector("#fileInput").addEventListener("change", async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  if (file.size > 100_000) {
    showToast("Please choose a text file smaller than 100 KB.");
    event.target.value = "";
    return;
  }
  try {
    const text = await file.text();
    promptInput.value = (promptInput.value ? promptInput.value + "\n\n" : "") +
      "Please read this attached file (" + file.name + ") and help me with it:\n\n" + text;
    promptInput.dispatchEvent(new Event("input"));
    promptInput.focus();
  } catch {
    showToast("Could not read that file.");
  }
  event.target.value = "";
});
document.querySelector("#searchChatsButton").addEventListener("click", () => {
  const term = window.prompt("Search your chats");
  if (term === null) return;
  const matches = chats.filter((chat) => chat.title.toLowerCase().includes(term.toLowerCase()));
  if (!matches.length) return showToast("No matching chats in this session.");
  activeChatId = matches[0].id;
  renderHistory();
  renderMessages();
  if (window.innerWidth <= 680) sidebar.classList.add("collapsed");
});
document.querySelector("#helpButton").addEventListener("click", () => {
  showToast("Gemini Chat is an independent project powered by your Gemini API key.");
});

if (window.innerWidth <= 680) sidebar.classList.add("collapsed");
newChat();
loadModels();
