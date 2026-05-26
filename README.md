# AiNur — Skin Concierge 🌸

AiNur is a boutique skincare concierge chatbot designed for beauty parlours and facial centers to assist digital visitors with exploring clinical treatments, matching skin concerns, and coordinating treatment bookings. 

The system provides intelligent, natural conversations and handles bookings seamlessly in both **English** and **Bahasa Melayu** (BM), powered by Google's Gemini AI.

---

## ✨ Features

- **Billingual Skincare Concierge**: Conversational assistant that answers questions, guides skin concerns, and profiles clients in English or Bahasa Melayu.
- **Bespoke Treatment Menus**: Realtime access to boutique services like *Hydra Radiance Facial*, *Clarifying Acne Therapy*, *Brightening Vitamin C Infusion*, and *Age-Defense Sculpting Facial*.
- **Interactive Preset Scenarios**: Preconfigured testing scenarios (Sapaan Pertama, Booking Init, Detail Clarification, etc.) for demonstration and validation.
- **Smart Date & Time Handling**: Translates relative user dates (e.g., "next Monday", "9 PM tonight") into real calendar slots according to localized date references.
- **Fully Full-Stack**: Safe and secure proxy server architecture that interacts with the Google Gemini API without exposing secret keys to the browser.

---

## 🛠️ Core Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS, Lucide Icons, and Motion for sleek page transitions.
- **Backend Node Server**: Express.js, TypeScript compiler engine, bundled with `esbuild`.
- **AI Core**: `@google/genai` (Official modern SDK) with model selection guidance and structured systemic prompts.

---

## 🚀 Getting Started

### 1. Prerequisites
Ensure you have **Node.js** (v18+) and **npm** installed on your machine.

### 2. Environment Configuration
Create a `.env` file in the root directory (you can copy `.env.example` as a template):
```env
GEMINI_API_KEY="your-gemini-api-key-here"
APP_URL="your-deployment-url"
```

### 3. Installation
Install all backend and frontend dependencies:
```bash
npm install
```

### 4. Direct Development Node Server
Launch the full-stack development environment:
```bash
npm run dev
```
The server will boot up and bind to `http://localhost:3000`.

### 5. Production Compilation and Boot
To package the app for production:
```bash
npm run build
npm start
```
This compiles the clientside React bundle into a static index in `dist/` and compiles the serverside TypeScript into `dist/server.cjs` for rapid loading.

---

## 📂 Project Structure

```text
├── .env.example        # Environment configuration template
├── .gitignore          # Configured Git ignore file
├── index.html          # SPA entry HTML
├── metadata.json       # Applet configurations and API permissions
├── package.json        # Dependencies & compilation commands
├── server.ts           # Fullstack Express.js Proxy and static server
├── tsconfig.json       # Strict TypeScript guidelines
├── vite.config.ts      # Vite configuration
├── src/
│   ├── App.tsx         # Sleek spa view, concierge chat container
│   ├── data.ts         # Diagnostic skin data & scenario assets
│   ├── index.css       # Tailwind 4 theme, premium web fonts
│   ├── main.tsx        # React client renderer
│   └── types.ts        # Common type interfaces and enums
```

---

## 🌟 Beautiful Aesthetics 
- **Typography**: Paired serif luxury fonts (*Playfair Display*) for headers with neat, high-legibility sans-serif layout systems (*Inter*).
- **Responsive Fluidity**: Custom-tailored layout for desktop or touch-mobile layouts with scroll-snapping and sleek motion animations.
- **Safe Keys**: All AI prompts are processed through the backend, keeping your Google Gemini API Key secure.
