## User States

There are exactly **three user states**:

### 1. Anonymous User (Not Logged In)
- No account
- No authentication
- First-time visitor

### 2. Authenticated Free User
- Logged in via email or Google
- Has not paid
- Limited access

### 3. Authenticated Paid User
- Logged in
- Has an active subscription (payment logic handled later)
- Full access

---

## Access Rules by User State

### Anonymous User Experience

**Purpose:**  
Allow the user to test whether the product is intellectually valuable.

**Rules:**
- Allowed exactly **1 analysis run**
- Uses the **standard analysis tier** (lower-cost model)
- After the run:
  - Display a soft prompt explaining that deeper exploration requires an account
  - Do NOT block viewing the result
  - Do NOT show pricing yet

**If user attempts a second ticker:**
- Redirect to authentication (login/signup)
- Message tone: neutral, professional, non-salesy

---

### Authenticated Free User Experience

**Purpose:**  
Allow the user to meaningfully test the product while introducing scarcity.

**Rules:**
- Upon first login, grant **2 additional free analysis runs**
- Total free runs lifetime:
  - 1 anonymous
  - +2 authenticated
  - = **3 total**

**Behavior:**
- Show remaining run count subtly (not gamified)
- Each run decrements usage after successful completion
- Runs use the **standard analysis tier**

**When free runs are exhausted:**
- Block additional analysis requests
- Redirect to the **Pricing / Access Page**
- Preserve previously generated reports for viewing

**Important:**
- Do NOT silently fail
- Do NOT allow unlimited refresh abuse
- Do NOT downgrade quality unexpectedly

---

### Authenticated Paid User Experience

**Purpose:**  
Provide frictionless, premium access.

**Rules:**
- Unlimited analysis runs (subject to future fair-use caps)
- Uses the **premium analysis tier**
- No interstitials
- No prompts to upgrade
- No visible run counters

**Tone:**
- Calm
- Institutional
- Assumes competence

---

## Analysis Execution Flow

For every analysis request:

1. Validate user state
2. Check remaining quota (if applicable)
3. Select analysis tier based on user state
4. Generate analysis
5. Decrement usage count only on success
6. Store analysis for later viewing

Under no circumstances should:
- The frontend directly choose the model
- The user control analysis tier
- The system leak internal cost logic

---

## Pricing Page Behavior (Pre-Payment Phase)

**Trigger Conditions:**
- Authenticated free user attempts analysis with zero remaining runs

**Pricing Page Goals:**
- Explain value, not features
- Reinforce scarcity
- Position the product as *decision infrastructure*

**Content Guidelines:**
- Avoid words like “cheap,” “deal,” or “discount”
- Emphasize:
  - Institutional framing
  - Risk intelligence
  - Mispricing detection
  - Pre-mortem thinking

**Do NOT:**
- Implement payment gateway yet
- Collect payment details
- Force immediate purchase

The pricing page is informational at this stage.

---

## UX Tone & Language Rules

The system should always sound:
- Precise
- Calm
- Analytical
- Slightly skeptical

Avoid:
- Emojis
- Hype language
- Trading slang
- “AI magic” framing

Preferred language:
- “Assumptions”
- “Failure modes”
- “Narrative”
- “Mispricing”
- “Probability”
- “Inversion”

---

## Guardrails & Abuse Prevention

- Anonymous users are fingerprinted (basic, non-invasive)
- Logged-in users are rate-limited by account
- No user may exceed their allowed runs
- Refreshing the page must NOT reset usage
- Usage logic must live server-side

---

## Success Criteria

A successful implementation results in:
- Users understanding value before paying
- Minimal API waste
- Clear psychological transition from free → paid
- A product that feels **serious, scarce, and intentional**

---

## Non-Goals (Explicitly Out of Scope)

- Payment processing implementation
- Referral programs
- Gamification
- Leaderboards
- Social features
- Real-time trading signals