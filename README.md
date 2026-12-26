# Gemini Web Chat

A responsive Gemini-inspired chat website. The model selector is populated dynamically from the models available to the configured Google Gemini API key.

## Requirements

- Node.js 18 or newer
- A Gemini API key from Google AI Studio

## Run locally

1. Clone this repository.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env`.
4. Put your API key in `.env`:

   ```env
   GEMINI_API_KEY=your_real_key_here
   PORT=3000
   ```

5. Start the app:

   ```bash
   npm start
   ```

6. Open http://localhost:3000.

## Model availability

The app requests the model list from Google's Gemini API and shows models that support `generateContent`. Availability depends on the API key, project, region, model lifecycle and Google account/API access. This does not mean every Gemini model ever released is available to every key.

## Security

- Keep the real API key in the server-side `.env` file.
- Never paste the key into frontend code or commit it to GitHub.
- The `.env` file is ignored by Git.
- Before deploying publicly, add authentication, rate limits and usage controls to prevent other people from using your API quota.

## Current scope

Includes text chat, dynamic model discovery, conversation history in the current browser session, mobile layout and dark/light theme. File uploads, image generation, voice and persistent cloud chat history are not implemented yet.
