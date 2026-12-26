import { useState } from "react";

const GEMINI_URL = "https://gemini.google.com/app";

const suggestions = [
  { icon: "▤", tone: "blue", label: "Help me understand a topic", prompt: "Explain a difficult topic in simple words, with an example." },
  { icon: "✧", tone: "purple", label: "Give me creative ideas", prompt: "Give me creative ideas for a project I can make." },
  { icon: "✎", tone: "orange", label: "Help me write something", prompt: "Help me write and improve a piece of text." },
  { icon: "</>", tone: "green", label: "Help me with code", prompt: "Write and explain code for a beginner." },
];

export default function App() {
  const [dark, setDark] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [toast, setToast] = useState("");

  const openGemini = async (prompt?: string) => {
    const popup = window.open(GEMINI_URL, "_blank", "noopener,noreferrer");
    if (!popup) {
      setToast("Allow pop-ups to open Google Gemini.");
      window.setTimeout(() => setToast(""), 2800);
      return;
    }
    if (prompt) {
      try {
        await navigator.clipboard.writeText(prompt);
        setToast("Prompt copied. Paste it into Gemini.");
      } catch {
        setToast("Gemini is open. Type your prompt there.");
      }
    }
    window.setTimeout(() => setToast(""), 2800);
  };

  return (
    <div className={`app-shell ${dark ? "dark" : ""}`}>
      <aside className={`sidebar ${sidebarOpen ? "" : "closed"}`}>
        <div className="sidebar-top">
          <button className="icon-button" onClick={() => setSidebarOpen(!sidebarOpen)} aria-label="Toggle sidebar">☰</button>
          {sidebarOpen && <span className="brand">Gemini</span>}
        </div>
        <div className="sidebar-actions">
          <button className="nav-action active" onClick={() => openGemini()}><span>✚</span>{sidebarOpen && "Open Gemini"}</button>
          <a className="nav-action" href={GEMINI_URL} target="_blank" rel="noreferrer"><span>↗</span>{sidebarOpen && "Official website"}</a>
        </div>
        {sidebarOpen && <div className="sidebar-bottom">
          <div className="account"><span className="google-mark">G</span><div><b>Gemini Launcher</b><small>Independent shortcut</small></div></div>
        </div>}
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="top-left">
            {!sidebarOpen && <button className="icon-button" onClick={() => setSidebarOpen(true)} aria-label="Open sidebar">☰</button>}
            <span className="model-name">Gemini</span>
            <span className="model-caption">Official Google app</span>
          </div>
          <div className="top-right">
            <button className="icon-button" onClick={() => setDark(!dark)} aria-label="Toggle theme" title="Toggle theme">{dark ? "☾" : "☼"}</button>
            <span className="avatar">G</span>
          </div>
        </header>

        <section className="content">
          <div className="welcome">
            <div className="sparkle">✦</div>
            <h1><span>Hello,</span><br /><strong>how can I help you today?</strong></h1>
            <p className="intro">Start a conversation with Google's official Gemini app.</p>
            <div className="suggestions">
              {suggestions.map((item) => (
                <button className="suggestion" key={item.label} onClick={() => openGemini(item.prompt)}>
                  <span className={`suggestion-icon ${item.tone}`}>{item.icon}</span>
                  <span>{item.label}</span>
                  <span className="arrow">↗</span>
                </button>
              ))}
            </div>
            <div className="launch-panel">
              <div className="launch-icon">✦</div>
              <div className="launch-copy">
                <h2>Continue in Google Gemini</h2>
                <p>Sign in with your Google Account, choose from the models available to you, and chat directly on Google's website.</p>
              </div>
              <button className="launch-button" onClick={() => openGemini()}>Open Gemini <span>↗</span></button>
              <small>Your chats and account stay on Google. This launcher does not access them.</small>
            </div>
          </div>
        </section>

        <footer className="footer">
          <p>This is an independent launcher, not an official Google product.</p>
          <a href="https://support.google.com/gemini" target="_blank" rel="noreferrer">Gemini Help</a>
        </footer>
      </main>
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}
