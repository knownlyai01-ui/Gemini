const modelSelect = document.querySelector("#modelSelect");
const modelNote = document.querySelector("#modelNote");
const chatForm = document.querySelector("#chatForm");
const promptInput = document.querySelector("#promptInput");
const sendButton = document.querySelector("#sendButton");
const messagesEl = document.querySelector("#messages");
const welcomeEl = document.querySelector("#welcome");
const historyList = document.querySelector("#historyList");
const connectionStatus = document.querySelector("#connectionStatus");

let models = [];
let chats = [];
let activeChatId = null;
let busy = false;

function newChat() {
  const chat = { id: crypto.randomUUID(), title: "New chat", contents: [], visible: [] };
  chats.unshift(chat);
  activeChatId = chat.id;
  renderHistory();
  renderMessages();
  promptInput.focus();
}

function activeChat() {
  return chats.find((chat) => chat.id === activeChatId);
}

function renderHistory() {
  historyList.replaceChildren();
  chats.forEach((chat) => {
    const button = document.createElement("button");
    button.className = "history-item" + (chat.id === activeChatId ? " active" : "");
    button.textContent = chat.title;
    button.title = chat.title;
    button.addEventListener("click", () => {
      activeChatId = chat.id;
      renderHistory();
      renderMessages();
      document.querySelector("#sidebar").classList.add("collapsed");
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

    if (!models.length) throw new Error("No models supporting text generation were found for this API key.");

    models.forEach((model) => {
      const option = document.createElement("option");
      option.value = model.name;
      option.textContent = model.displayName;
      option.title = model.description;
      modelSelect.append(option);
    });

    modelSelect.disabled = false;
    modelNote.textContent = models.length + " available";
    connectionStatus.textContent = "Gemini API connected";
    document.querySelector(".status-dot").classList.add("online");
  } catch (error) {
    modelSelect.replaceChildren(new Option("Models unavailable", ""));
    connectionStatus.textContent = error.message;
    modelNote.textContent = "Check API key";
  }
}

function setBusy(value) {
  busy = value;
  sendButton.disabled = value;
  modelSelect.disabled = value || models.length === 0;
  sendButton.textContent = value ? "…" : "↑";
}

chatForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const prompt = promptInput.value.trim();
  if (!prompt || busy) return;
  if (!activeChat()) newChat();

  const chat = activeChat();
  if (!chat.visible.length) {
    chat.title = prompt.length > 34 ? prompt.slice(0, 34) + "…" : prompt;
  }

  chat.contents.push({ role: "user", parts: [{ text: prompt }] });
  chat.visible.push({ role: "user", text: prompt });
  promptInput.value = "";
  promptInput.style.height = "auto";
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

document.querySelector("#newChatButton").addEventListener("click", newChat);
document.querySelector("#menuButton").addEventListener("click", () => {
  document.querySelector("#sidebar").classList.toggle("collapsed");
});
document.querySelector("#mobileMenuButton").addEventListener("click", () => {
  document.querySelector("#sidebar").classList.toggle("collapsed");
});
document.querySelector("#themeButton").addEventListener("click", () => {
  document.body.classList.toggle("light");
});

document.querySelector("#sidebar").classList.toggle("collapsed", window.innerWidth <= 700);
newChat();
loadModels();
