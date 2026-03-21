# InvestmentGurus Database Requirements

> Product Requirements Document for User Authentication & Report Persistence

**Date:** February 7, 2026  
**Version:** 1.0

---

## 1. Overview

The InvestmentGurus application requires:
1. **Google OAuth** as an additional sign-in method
2. **Persistent storage** for generated reports (Write-Ups and Thesis Tests)
3. **History feature** allowing users to access their past reports

---

## 2. Authentication Requirements

### 2.1 Google OAuth Integration

| Requirement | Details |
|-------------|---------|
| Provider | Google Identity Platform |
| Supabase Config | Enable Google provider in Authentication > Providers |
| Required Scopes | `email`, `profile` |
| Redirect URL | `https://[PROJECT_REF].supabase.co/auth/v1/callback` |

**Implementation:**
- Add "Sign in with Google" button to `Auth.tsx`
- Use `supabase.auth.signInWithOAuth({ provider: 'google' })`
- Handle OAuth callback automatically via Supabase

---

## 3. Database Schema

### 3.1 Table: `reports` (Investment Write-Ups)

Stores full Investment Memorandums generated via `/writeup`.

```sql
CREATE TABLE reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  ticker VARCHAR(10) NOT NULL,
  company_name VARCHAR(255),
  report_content TEXT NOT NULL,
  sources JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Index for fast user lookups
CREATE INDEX idx_reports_user_id ON reports(user_id);
CREATE INDEX idx_reports_created_at ON reports(created_at DESC);
```

### 3.2 Table: `thesis_results` (Thesis Testing)

Stores Thesis Test / Inversion Analysis results from Home page.

```sql
CREATE TABLE thesis_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  ticker VARCHAR(10) NOT NULL,
  company_name VARCHAR(255),
  current_price VARCHAR(50),
  analysis_data JSONB NOT NULL,
  is_sample BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Index for fast user lookups
CREATE INDEX idx_thesis_user_id ON thesis_results(user_id);
CREATE INDEX idx_thesis_created_at ON thesis_results(created_at DESC);
```

---

## 4. Row Level Security (RLS)

> [!IMPORTANT]
> All tables must have RLS enabled. Users can only access their own data.

### 4.1 RLS for `reports`

```sql
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

-- Users can only read their own reports
CREATE POLICY "Users can view own reports"
  ON reports FOR SELECT
  USING (auth.uid() = user_id);

-- Users can insert their own reports
CREATE POLICY "Users can create reports"
  ON reports FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can delete their own reports
CREATE POLICY "Users can delete own reports"
  ON reports FOR DELETE
  USING (auth.uid() = user_id);
```

### 4.2 RLS for `thesis_results`

```sql
ALTER TABLE thesis_results ENABLE ROW LEVEL SECURITY;

-- Users can only read their own results
CREATE POLICY "Users can view own thesis results"
  ON thesis_results FOR SELECT
  USING (auth.uid() = user_id);

-- Users can insert their own results
CREATE POLICY "Users can create thesis results"
  ON thesis_results FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can delete their own results
CREATE POLICY "Users can delete own thesis results"
  ON thesis_results FOR DELETE
  USING (auth.uid() = user_id);
```

---

## 5. API Functions (Client-Side)

### 5.1 Save Report

```typescript
async function saveReport(ticker: string, companyName: string, content: string, sources: Source[]) {
  const { data, error } = await supabase
    .from('reports')
    .insert({
      user_id: session.user.id,
      ticker,
      company_name: companyName,
      report_content: content,
      sources
    })
    .select()
    .single();
  
  return { data, error };
}
```

### 5.2 Fetch User History

```typescript
async function fetchUserReports() {
  const { data, error } = await supabase
    .from('reports')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50);
  
  return { data, error };
}
```

---

## 6. UI Requirements

### 6.1 History Sidebar

| Feature | Description |
|---------|-------------|
| Location | Left sidebar, collapsible |
| Trigger | Hamburger menu or "History" tab |
| Content | List of past reports grouped by date |
| Actions | Click to view, swipe/button to delete |

### 6.2 Report Card Display

Each history item shows:
- **Ticker** (e.g., `VST`)
- **Type** badge (`WriteUp` or `Thesis`)
- **Date** (relative: "2 days ago")
- **Preview** (first 100 chars)

---

## 7. Data Flow

```
User generates report
        ↓
Report displayed in UI
        ↓
[Auto-save to Supabase]
        ↓
User refreshes page
        ↓
Check auth.session
        ↓
Fetch from 'reports' table
        ↓
Display in History sidebar
```

---

## 8. Migration Checklist

- [ ] Enable Google OAuth in Supabase Dashboard
- [ ] Add Google Client ID/Secret in Supabase
- [ ] Run SQL migrations for tables
- [ ] Run SQL migrations for RLS policies
- [ ] Update `.env.local` if needed
- [ ] Deploy frontend changes

---

## 9. Future Considerations

- **Search/Filter**: Allow users to search history by ticker
- **Export**: PDF export of saved reports
- **Sharing**: Generate shareable links for reports
- **Folders**: Organize reports into custom folders
