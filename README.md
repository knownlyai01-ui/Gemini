# Gemini Launcher

A React + TypeScript + Vite launcher for Google's official Gemini web app. This project does **not** call the Gemini API, collect API keys, or imitate Google's model access.

## Tech stack

- React 19
- TypeScript
- Vite
- HTML5 and CSS3

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

## Build for deployment

```bash
npm run build
npm run preview
```

Vite creates the production site in `dist/`. Deploy that folder with any static hosting provider that supports Vite, such as Vercel, Netlify, or GitHub Pages.

## What this project does

- Provides a responsive Gemini-inspired launcher interface.
- Opens Google's official Gemini app in a new tab.
- Suggestion cards copy a suggested prompt to the clipboard, then open Gemini.
- Includes a light/dark theme and collapsible sidebar.

## Important limitations

- Google sign-in, chat history, model selection, paid model access, and AI responses all happen on Google's official website.
- This launcher cannot read your Google account, access Gemini subscription benefits, or run Gemini models itself.
- It is an independent project and is not affiliated with Google.

## Project structure

- `src/App.tsx` — React interface and interactions
- `src/main.tsx` — React entry point
- `src/styles.css` — responsive styling
- `index.html` — Vite HTML entry
- `vite.config.ts` — Vite configuration
- `tsconfig*.json` — TypeScript configuration
