# Feature Specification: "InvertedThinking" Module

## 1. Project Context & Design System
We are adding a new feature to the existing "InvestmentGurus" React/Vite application. The design must be 100% consistent with the current app.

**Visual Identity (Strict Adherence):**
- **Backgrounds:** Deep institutional dark mode (`bg-slate-950` / `#020617`).
- **Typography:**
  - Headings: `Playfair Display` (Serif) – usage: Titles, "InvertedThinking" header.
  - Body/Data: `Inter` or `JetBrains Mono` – usage: Chat text, financial data.
- **Accents:**
  - Success/Safe: Muted Green (`text-emerald-400`).
  - Risk/Danger: Muted Red (`text-rose-400`).
  - UI Elements: Borders should be subtle (`border-slate-800`).
- **Logo:** Keep the "I | InvestmentGurus" logo in the top left, consistent with the rest of the app.

## 2. Feature Overview
Create a new page accessible via the main navigation (add a dropdown or link in the header).
- **Route:** `/inverted-thinking`
- **Concept:** A "Risk Intelligence" chatbot that helps investors avoid stupidity rather than seek brilliance.

## 3. The "Inversion" Logic (The Brain)
The chatbot on this page acts as a "Stress-Testing Engine."
**Core Philosophy:** "Invert, always invert." (Charlie Munger).
**Goal:** To validate a bullish thesis by trying to destroy it. If the thesis survives the stress test, it is a valid investment.

### System Prompt / Personality Guidelines for the AI:
When the user inputs a stock ticker (e.g., "AMD"), the AI must:

1.  **The "Steel Man" Bear Case:**
    - Do not just look for "bad news." Look for **structural weaknesses** (e.g., "Margins are compressing while competition from X is rising").
    - Differentiate between **Possibility** (this *could* happen) vs. **Probability** (this is *likely* to happen).

2.  **The Survival Test (Crucial for Balance):**
    - The AI must explicitly ask: *"If we assume this stock drops 50% in the next 2 years, what was the specific cause?"* (The Pre-Mortem).
    - **IF** the company has strong defenses (high cash, deep moat), the AI must admit it: *"Attempts to break the bull case fail because of the company's $X Billion cash pile."*
    - This prevents the AI from being "pointlessly pessimistic." It validates strength by proving the absence of fatal weakness.

3.  **Output Structure:**
    - **The Pre-Mortem:** "The specific scenario where this investment dies is..."
    - **The Defense:** "The company's defense against this is..."
    - **The Verdict:** A "Fragility Score" (0-10). Low score = Robust/Safe. High score = Fragile/Risky.

## 4. UI Layout Requirements
The page should look like a professional terminal, not a generic ChatGPT clone.

**Layout:**
1.  **Header:** Standard InvestmentGurus Navbar.
2.  **Hero Section:**
    - Title: "Inverted Thinking Model" (Serif).
    - Subtitle: "Tell me where I’m going to die so I don’t go there. — Charlie Munger" (Italic, muted).
3.  **Chat Interface:**
    - **Input:** A clean, centered search bar: "Enter Ticker to Stress-Test..."
    - **Response Area:**
      - Do not return a wall of text.
      - Use **Cards/Blocks** for the analysis.
      - Example: A red-bordered card for "The Failure Mode" and a green-bordered card for "The Mitigating Factor."

## 5. Technical Implementation Steps
1.  **Routing:** Update `App.tsx` and `main.tsx` (or router config) to add the `/inverted-thinking` route.
2.  **Navigation:** Update the Header component to include the link.
3.  **API Integration:** Use the existing Google Gemini integration.
    - Create a specific system prompt function `generateInversionPrompt(ticker)` that wraps the user's ticker with the Munger philosophy logic defined in Section 3.
4.  **State Management:** Handle `loading` states (show a "Analyzing Failure Modes..." spinner) and `error` states.
**Key Tone Rule:**
Be "skeptical but fair." Do not invent problems where there are none.