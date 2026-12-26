import "dotenv/config";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const PORT = Number(process.env.PORT || 3000);
const API_KEY = process.env.GEMINI_API_KEY;
const API_BASE = "https://generativelanguage.googleapis.com/v1beta";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.json({ limit: "10mb" }));
app.use(express.static(path.join(__dirname, "public")));

function requireApiKey(_req, res, next) {
  if (!API_KEY) {
    return res.status(503).json({
      error: "Gemini API key is not configured. Copy .env.example to .env and add your key."
    });
  }
  next();
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, apiKeyConfigured: Boolean(API_KEY) });
});

// Discover models from Google's API instead of maintaining a hardcoded list.
app.get("/api/models", requireApiKey, async (_req, res) => {
  try {
    const response = await fetch(`${API_BASE}/models?key=${encodeURIComponent(API_KEY)}`);
    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.error?.message || "Could not retrieve Gemini models."
      });
    }

    const models = (data.models || [])
      .map((model) => ({
        name: model.name,
        displayName: model.displayName || model.name,
        description: model.description || "",
        supportedGenerationMethods: model.supportedGenerationMethods || [],
        inputTokenLimit: model.inputTokenLimit || null,
        outputTokenLimit: model.outputTokenLimit || null
      }))
      .sort((a, b) => a.displayName.localeCompare(b.displayName));

    res.set("Cache-Control", "no-store");
    res.json({ models });
  } catch {
    res.status(502).json({ error: "Unable to reach the Gemini API. Check your connection and try again." });
  }
});

app.post("/api/chat", requireApiKey, async (req, res) => {
  const { model, contents, systemInstruction, generationConfig } = req.body || {};

  if (typeof model !== "string" || !/^models\/[a-zA-Z0-9._-]+$/.test(model)) {
    return res.status(400).json({ error: "Choose a valid model from the model list." });
  }

  // Only models explicitly advertising generateContent can be used by this text-chat endpoint.
  try {
    const listResponse = await fetch(`${API_BASE}/models?key=${encodeURIComponent(API_KEY)}`);
    const listData = await listResponse.json();
    const selected = (listData.models || []).find((item) => item.name === model);
    if (!listResponse.ok || !selected ||
        !(selected.supportedGenerationMethods || []).includes("generateContent")) {
      return res.status(400).json({
        error: "This model is not available for text chat with the current API key. It may require another API or access tier."
      });
    }
  } catch {
    return res.status(502).json({ error: "Could not verify model availability with Google." });
  }

  if (!Array.isArray(contents) || contents.length === 0) {
    return res.status(400).json({ error: "A message is required." });
  }

  // Keep request size and accepted roles bounded.
  if (JSON.stringify(contents).length > 500_000) {
    return res.status(413).json({ error: "This conversation is too large. Start a new chat." });
  }

  const safeContents = contents.map((item) => ({
    role: item.role === "model" ? "model" : "user",
    parts: Array.isArray(item.parts)
      ? item.parts.filter((part) => typeof part.text === "string").slice(0, 20)
      : []
  })).filter((item) => item.parts.length > 0);

  if (!safeContents.length) {
    return res.status(400).json({ error: "No valid text messages were provided." });
  }

  const payload = { contents: safeContents };

  if (typeof systemInstruction === "string" && systemInstruction.trim()) {
    payload.systemInstruction = { parts: [{ text: systemInstruction.slice(0, 4000) }] };
  }

  if (generationConfig && typeof generationConfig === "object") {
    payload.generationConfig = {
      temperature: Math.min(2, Math.max(0, Number(generationConfig.temperature ?? 0.7))),
      maxOutputTokens: Math.min(8192, Math.max(1, Number(generationConfig.maxOutputTokens ?? 2048)))
    };
  }

  try {
    const response = await fetch(
      `${API_BASE}/${model}:generateContent?key=${encodeURIComponent(API_KEY)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.error?.message || "Gemini could not generate a response."
      });
    }

    const text = (data.candidates?.[0]?.content?.parts || [])
      .map((part) => part.text || "")
      .join("");

    if (!text) {
      return res.status(502).json({ error: "The selected model returned no text response." });
    }

    res.json({
      text,
      usageMetadata: data.usageMetadata || null,
      model
    });
  } catch {
    res.status(502).json({ error: "Unable to reach the Gemini API. Check your connection and try again." });
  }
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Gemini chat app running at http://localhost:${PORT}`);
});
