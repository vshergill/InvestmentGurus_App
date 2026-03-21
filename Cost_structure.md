# Strategic Cost & Pricing Structure (Bootstrapped Launch)

**Objective:** Launch the application with a **$0.00 cost basis** while supporting 1,000+ users, then pivot to a revenue-generating model without breaking the bank.

---

## 1. The Core Philosophy: "Intelligence vs. Speed"
We separate our AI models into two tiers based on utility capability, not just "quality."

*   **Free Tier (The "Corolla"):** Powered by `gemini-2.0-flash`.
    *   **Strengths:** Extremely fast, free/cheap, good at summarization.
    *   **Role:** Handles all anonymous/free user traffic.
*   **Paid Tier (The "Ferrari"):** Powered by `gemini-1.5-pro` / `gemini-3.0-pro`.
    *   **Strengths:** Deep reasoning, creative "seeking," "Pre-Mortem" analysis.
    *   **Role:** Gated behind a subscription.

---

## 2. Launch Architecture (Phase 1: Survival)
**Goal:** Survive launch day with $0 burn.

### Implementation Rules
1.  **Hardcode Flash:** All functions (`generate-writeup`, `inversion-analysis`, `comparative-analysis`) must default to `gemini-2.0-flash`.
2.  **Rate Limits (The Safety Valve):**
    *   Implement a "Credit System" (e.g., 3 Credits / Week for Free Users).
    *   This prevents API abuse and manages the "Request Per Minute" (RPM) limits of the free tier.

### Financial Modeling (1,000 Users)
Scenario: 1,000 users active in Week 1, utilizing their full 3 credits/week (~12,000 reports/month).

| Metric | Value |
| :--- | :--- |
| **Total Requests** | 12,000 / month |
| **Input Tokens** | ~60 Million (5k tokens/req) |
| **Output Tokens** | ~12 Million (1k tokens/req) |
| **Est. Cost (Flash Preview)** | **$0.00** |
| **Est. Cost (Flash Future)** | **~$8.10 / month** |

*Verdict:* You can support a massive user base for the price of a sandwich.

---

## 3. The Pivot to Revenue (Phase 2: Growth)
**Goal:** Convert free users to paid by offering "Smarter" AI, not just "More" AI.

### The "IsPremium" Toggle
Re-introduce the logic to switch models based on user tier.

```typescript
// Conceptual Logic for Edge Functions
const model = isPremium ? "gemini-1.5-pro" : "gemini-2.0-flash";
```

### Pricing Tiers
*   **Free (Analyst Intern):**
    *   Model: Gemini Flash
    *   Limits: 3 Reports / Week
    *   Results: Standard Summary & Data Aggregation
*   **Pro ($10/mo - Portfolio Manager):**
    *   Model: Gemini 1.5 Pro / 3.0 Pro
    *   Limits: Unlimited
    *   Results: Deep "Inversion" Analysis, Comparative Stress Tests, "Thoughtful" Critiques.

---

## 4. Technical Checklist for Implementation (When Ready)
- [ ] Refactor `supabase/functions/generate-writeup/index.ts` to accept `isPremium` flag.
- [ ] Refactor `supabase/functions/inversion-analysis/index.ts` to accept `isPremium` flag.
- [ ] Create a `credits` table in Supabase to track weekly usage per `user_id`.
- [ ] Implement a Cron job (Supabase pg_cron) to reset credits weekly.
