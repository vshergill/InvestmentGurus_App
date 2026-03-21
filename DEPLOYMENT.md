# Deployment Guide — Step by Step (Beginner Edition)

This guide assumes you have ZERO deployment experience. We're deploying to **Vercel** (free, easy) and using **Supabase** (already set up).

---

## What You're Doing

You're taking your app that runs on your computer and making it live on the internet so anyone can visit it.

**Where each part lives:**
- **Frontend (React app)** → Vercel (they host it for free)
- **Backend (database + functions)** → Supabase (already live)
- **Users log in via** → Google (you need to set this up)

---

## Part 1: Prepare Your Code (5 minutes)

### Step 1.1 — Make sure you have Git

Open your terminal and run:
```bash
git --version
```

If you see a version number, you're good. If not, download Git from `git-scm.com` and install it.

### Step 1.2 — Create a GitHub account (if you don't have one)

Go to `github.com` and sign up for free. This is where your code lives online.

### Step 1.3 — Push your code to GitHub

Navigate to your project folder in terminal:
```bash
cd C:\Users\vsher\Downloads\InvestmentGurus_App
```

Check if Git is already set up:
```bash
git status
```

If you see "fatal: not a git repository", initialize it:
```bash
git init
git add .
git commit -m "Initial commit - InvestmentGurus app"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/InvestmentGurus_App.git
git push -u origin main
```

**Replace `YOUR_USERNAME` with your actual GitHub username.**

If you already have it on GitHub, just make sure everything is committed and pushed:
```bash
git add .
git commit -m "Ready for deployment"
git push
```

---

## Part 2: Deploy Frontend to Vercel (10 minutes)

Vercel is the easiest way to deploy React apps. It's completely free for your use case.

### Step 2.1 — Create a Vercel account

1. Go to `vercel.com`
2. Click "Sign Up" in the top right
3. Choose "Continue with GitHub"
4. Authorize Vercel to access your GitHub account
5. Complete signup

### Step 2.2 — Import your GitHub repository

1. After signing up, you'll see a dashboard with a big button "Add New..." → click it
2. Choose "Project"
3. Click "Continue with GitHub"
4. Find your "InvestmentGurus_App" repository in the list and click "Import"

### Step 2.3 — Configure the project

A configuration screen appears. You need to add **Environment Variables**:

1. Scroll down to "Environment Variables" section
2. Add these 2 variables (copy from your `.env` file):

   **Variable 1:**
   - Name: `VITE_SUPABASE_URL`
   - Value: (copy from your `.env` file, looks like `https://xxxxx.supabase.co`)
   - Click "Add"

   **Variable 2:**
   - Name: `VITE_SUPABASE_ANON_KEY`
   - Value: (copy from your `.env` file, long string starting with `eyJ...`)
   - Click "Add"

3. Leave everything else as default
4. Click "Deploy" button at the bottom

**Wait 2-3 minutes.** Vercel builds and deploys your app automatically. You'll see a checkmark when it's done.

### Step 2.4 — Get your live URL

Once deployment is done, you'll see a message like:
```
✓ Production
Visit: https://investmentgurus-app.vercel.app
```

**That's your live website URL.** Click it — your app is now on the internet!

---

## Part 3: Set Up Google OAuth (15 minutes)

Users need to log in via Google. You have to tell Google "hey, my app is at this URL, allow logins from here."

### Step 3.1 — Go to Google Cloud Console

1. Visit `console.cloud.google.com`
2. Sign in with your Google account
3. Click the dropdown at the top that says "Select a project"
4. Click "New Project"
5. Name it `InvestmentGurus` and click "Create"
6. Wait for it to load (1 minute)

### Step 3.2 — Enable Google Sign-In API

1. In the left sidebar, click "APIs & Services" → "Library"
2. Search for "Google Identity" or "Google+ API"
3. Click on "Google+ API"
4. Click "Enable"
5. Wait a moment for it to enable

### Step 3.3 — Create OAuth 2.0 Credentials

1. Go back to "APIs & Services" → "Credentials" (left sidebar)
2. Click "Create Credentials" → "OAuth client ID"
3. A popup says "You need to configure OAuth consent screen first" → click that blue link
4. Choose "External" for User Type
5. Click "Create"

**Fill in the Consent Screen (keep it simple):**
- App name: `InvestmentGurus`
- User support email: Your email
- Developer contact: Your email
- Click "Save and Continue"
- Skip "Scopes" and "Test Users" (click "Save and Continue" both times)
- Click "Back to Dashboard"

### Step 3.4 — Create the Client ID

1. Click "Credentials" (left sidebar) again
2. Click "Create Credentials" → "OAuth client ID"
3. Choose "Web application"
4. Name it `InvestmentGurus Web`
5. Under "Authorized redirect URIs", add **both** of these:
   ```
   https://YOUR_VERCEL_URL/auth/callback
   http://localhost:5173/auth/callback
   ```
   (Replace `YOUR_VERCEL_URL` with your actual Vercel domain, like `https://investmentgurus-app.vercel.app`)

6. Click "Create"
7. A popup shows your credentials. **Copy the "Client ID"** (the long string, not the secret)

### Step 3.5 — Add Client ID to Supabase

1. Go to `supabase.com` and log in
2. Click your InvestmentGurus project
3. Go to "Authentication" (left sidebar) → "Providers"
4. Find "Google" and click it
5. Paste your Client ID from Step 3.4 in the "Client ID" field
6. Leave "Client Secret" blank (Supabase provides it)
7. Click "Save"

---

## Part 4: Update Environment Variables in Vercel (5 minutes)

Your frontend needs to know the production Supabase URL (not your local one).

### Step 4.1 — Check your env variables are correct

1. Go back to Vercel dashboard
2. Click your InvestmentGurus project
3. Click "Settings" (top menu)
4. Click "Environment Variables" (left sidebar)
5. Make sure you see:
   - `VITE_SUPABASE_URL` = your Supabase URL
   - `VITE_SUPABASE_ANON_KEY` = your Supabase anon key
6. If they're wrong, edit them

### Step 4.2 — Redeploy

1. Go to "Deployments" tab (top menu)
2. Find the latest deployment
3. Click the "..." menu → "Redeploy"
4. Wait 2 minutes for it to rebuild

---

## Part 5: Test It (5 minutes)

### Step 5.1 — Visit your live app

1. Go to your Vercel URL (like `https://investmentgurus-app.vercel.app`)
2. Click "Sign In"
3. Click "Google"
4. Log in with your Google account
5. If you see the app load → **SUCCESS!** 🎉

### Step 5.2 — Test the core functionality

1. Enter a ticker (like `AAPL`)
2. Click "Generate Write-Up"
3. Wait 30 seconds
4. If you see a report → **Everything works!**

### Step 5.3 — Check the backend logs (if something breaks)

If there's an error:
1. Go to `supabase.com` → your project
2. Click "Edge Functions" (left sidebar)
3. Click `generate-writeup`
4. Scroll to "Logs" and look for red errors
5. Google the error message

---

## Part 6: Optional — Custom Domain (Skip if you want)

If you want `yourdomain.com` instead of `investmentgurus-app.vercel.app`:

1. Go to Vercel project settings → "Domains"
2. Enter your custom domain
3. Vercel tells you what DNS records to change (complicated, ask in tutorials if needed)

---

## TLDR Checklist

- [ ] Code pushed to GitHub
- [ ] Vercel account created
- [ ] Project imported to Vercel
- [ ] Environment variables added to Vercel
- [ ] Frontend deployed and live at Vercel URL
- [ ] Google OAuth credentials created
- [ ] Client ID added to Supabase
- [ ] Can log in with Google on live site
- [ ] Can generate a report on live site

---

## If Something Breaks

**"I get an error when I try to sign in with Google"**
- Go back to Google Cloud Console → OAuth Consent Screen
- Make sure your Vercel URL is in the "Authorized redirect URIs"

**"I get an error when I try to generate a report"**
- Check Supabase Edge Function logs (see Part 5.3)
- Make sure your `VITE_SUPABASE_ANON_KEY` and `VITE_SUPABASE_URL` are correct in Vercel

**"It says 'API key not found' or 'GEMINI_API_KEY missing'"**
- The Edge Function secrets (Gemini, etc.) are stored in Supabase, not Vercel
- Go to Supabase → Settings → "Edge Function" secrets
- Make sure they're all there

**"My app works locally but not on Vercel"**
- 99% of the time it's a missing/wrong environment variable
- Check Vercel Settings → Environment Variables again
- Redeploy after any change

---

## You're Done! 🚀

Your app is now live on the internet. You can:
- Share the Vercel URL with anyone
- Add it to your resume/portfolio
- Tell people "I built this"

Good luck! 🎉
