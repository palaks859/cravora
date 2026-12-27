# Cravora.

*Dil se khao, dhyan hum rakhenge.*

[![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=flat-square&logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=1C1917)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL_(Neon)-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://neon.tech/)
[![Google Gemini API](https://img.shields.io/badge/Google_Gemini_API-4285F4?style=flat-square&logo=google&logoColor=white)](https://ai.google.dev/)
[![MCPServer](https://img.shields.io/badge/MCPServer-2.x-1C1917?style=flat-square)](https://modelcontextprotocol.io/)

## Overview

**Cravora.** is an AI-powered food-ordering web application where **the AI suggests, and server code decides**. It pairs a conversational meal concierge with deterministic, server-enforced **dietary** (Pure Veg, Jain, Eggetarian, Non-Veg), **allergen exclusion**, and **budget** guardrails so every order is verified before checkout.

## Key Features

- **Guardrail-First Checkout & Trust Receipt:** Every cart and order preview generates a live **Trust Receipt** checking dietary rules, allergen blocks (fail-closed on missing allergen data), restaurant status, and budget limits—plus a mandatory second-confirmation gate for high-value orders above **₹2,000**.
- **Agentic Ordering via 8 Typed MCPServer Tools:** Exposes `search_restaurants`, `get_menu`, `add_to_cart`, `view_cart`, `preview_order`, `place_order`, `track_order`, and `cancel_order` over Streamable HTTP (`/mcp`) with Bearer JWT context isolation.
- **Food-First Discovery UI:** Always-visible circular cuisine story strip, rich restaurant & dish cards with instant client-side menu search/filter chips (`All`, `Jain`, `Mild`, `Spicy`, `Under ₹250`, `Allergen-Free`), **Safe Pick** badges, live budget progress meter, order status stepper, and one-tap **Reorder**.
- **JWT Auth & Session Hygiene:** Per-user JWT authentication with automatic fresh chat state on every login and server-side protection against agent profile mutations.

## Tech Stack

- **Backend:** FastAPI, SQLAlchemy, PostgreSQL (Neon), Google Gemini API (authenticated via `x-goog-api-key` header), `MCPServer` (`mcp 2.x`).
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, Lucide Icons.

## Local Setup

### 1. Backend (`backend/`)
Create `backend/.env` with the required environment variables (do not commit real secrets):
```env
DATABASE_URL=postgresql://...
JWT_SECRET_KEY=your-secret-key
CORS_ORIGINS=http://localhost:5173
GEMINI_API_KEY=your-gemini-api-key
```
Run the API server:
```bash
cd backend
uvicorn app.main:app --reload --port 8000
```

### 2. Frontend (`frontend/`)
Create `frontend/.env.local` if needed:
```env
VITE_API_URL=http://127.0.0.1:8000
```
Install dependencies and start the dev server:
```bash
cd frontend
npm install
npm run dev
```

## Security & Testing

- **API Key Hygiene:** Gemini requests authenticate via the `x-goog-api-key` HTTP header rather than query parameters, and `.env` / `.env.local` files are excluded from version control.
- **Test Coverage:** The backend `pytest` suite includes **12+ tests** covering JWT auth isolation, confirmation hash expiration/reuse/cross-user rejection, `> ₹2,000` second-confirmation gates, and deterministic allergen/dietary enforcement.

## GitHub Topics / Tags

`fastapi` `react` `typescript` `gemini-api` `mcp` `food-ordering` `ai-agent` `guardrails` `postgresql` `tailwindcss`
