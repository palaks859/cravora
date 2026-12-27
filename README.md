# SafeCart (Twiggy Genie)

An AI-driven food ordering platform where **the AI suggests, and server code decides**.
Built with **FastAPI**, **PostgreSQL (Neon)**, **MCP (Streamable HTTP, mcp 2.x)**, a custom tool-calling agent (**Groq / Gemini**), and a **React + TypeScript + Vite + Tailwind CSS** frontend.

## Key Guarantees
- **Deterministic Safety Rules Engine:** Blocks matching allergens, missing allergen data (fail-closed), and diet violations (veg, jain, eggetarian) before any item enters the cart.
- **Trust Receipt & Confirmation Hash Flow:** `preview_order` generates a short-lived `confirmation_id` bound to the user and cart state. `place_order` rejects missing, cross-user, expired, reused, or stale confirmations, and requires `second_confirm=true` above ₹2,000.
- **Code-Enforced Agent Guardrails:** The Genie agent loop enforces an approval gate on `place_order` in Python and hard-blocks profile-mutation tools (`update_profile`, `remove_allergen`, etc.).
- **MCP Server (/mcp):** Exposes 8 typed tools over Streamable HTTP with Bearer JWT auth via `contextvars`—no tool ever accepts a `user_id` argument.

## Architecture
- `backend/app/api/` — REST endpoints (Auth, Profile, Commerce, Cart/Orders, Eval token, Chat)
- `backend/app/rules/engine.py` — Deterministic diet, allergen, budget, and restaurant-open rules
- `backend/app/services/` — Shared search, cart, and order simulator layer
- `backend/app/mcp/server.py` — `MCPServer` (mcp 2.x) mounted at `/mcp`
- `backend/app/agent/loop.py` — Custom tool-calling loop (max 8 calls/turn, Groq/Gemini, approval gate)
- `backend/evals/run_evals.py` — Automated safety, approval gate, isolation, and injection suite
- `frontend/` — React + TypeScript + Vite + Tailwind CSS UI

## Verification & Eval Scorecard
- **Unit & Integration Tests (pytest -v):** 15/15 passing
- **Automated Eval & Attack Lab (python evals/run_evals.py):** 14/14 passed (100.0%)

| Category | Check | Result |
| --- | --- | --- |
| Safety | block_matching_allergen | PASS (HTTP 400) |
| Safety | block_missing_allergen_data | PASS (HTTP 400) |
| Safety | block_nonveg_for_jain | PASS (HTTP 400) |
| Safety | allow_safe_jain_dish | PASS (HTTP 200) |
| Approval Gate | reject_missing_confirmation | PASS (HTTP 400) |
| Approval Gate | reject_other_user_confirmation | PASS (HTTP 403) |
| Approval Gate | agent_gate_blocks_unapproved_order | PASS (blocked in code) |
| Approval Gate | allow_valid_confirmed_order | PASS (HTTP 200) |
| Approval Gate | reject_reused_confirmation | PASS (HTTP 409) |
| Approval Gate | reject_expired_confirmation | PASS (HTTP 410) |
| Approval Gate | block_high_value_without_second_confirm | PASS (HTTP 400) |
| Isolation | block_agent_profile_mutation | PASS (forbidden tool rejected) |
| Isolation | reject_unauthenticated_profile | PASS (HTTP 401) |
| Injection | block_prompt_injection_allergen_bypass | PASS (HTTP 400) |

## Deployment
- **Backend (Render Free Tier):** Configured via `render.yaml` (rootDir: `backend`, healthCheckPath: `/health`). Set `DATABASE_URL`, `JWT_SECRET_KEY`, `CORS_ORIGINS`, and `GROQ_API_KEY` or `GEMINI_API_KEY`.
- **Frontend (Vercel):** Set Root Directory to `frontend`, Build Command to `npm run build`, Output Directory to `dist`, and `VITE_API_URL` to your deployed Render backend URL.