# Passage — ATS Resume Builder

A resume builder people use in the browser: fill in a form (or upload an
existing PDF/DOCX to copy text from), see a live preview, and download a
clean, single-column resume as a real text-based **PDF** or **.docx**.

Everything runs client-side. There is no database and no backend — nothing
the user types ever leaves their browser, which also means there's no
server cost to run and nothing storing personal data for you to manage.

---

## Get it running on your own domain (no-code path)

The easiest way to put this on your domain with almost no commands is
**Vercel** (built by the makers of Next.js, free for a project like this).

### 1. Put the code on GitHub
1. Go to [github.com/new](https://github.com/new) and create a new repository
   (e.g. `resume-builder`), keep it empty (no README).
2. On your computer, open a terminal in this project folder and run:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/resume-builder.git
   git push -u origin main
   ```
   (Replace the URL with the one GitHub shows you after creating the repo.)

### 2. Deploy on Vercel
1. Go to [vercel.com](https://vercel.com) → sign up/log in with your GitHub
   account.
2. Click **Add New → Project**, pick the `resume-builder` repo you just
   pushed.
3. Leave all settings as detected (Vercel recognizes Next.js automatically)
   and click **Deploy**.
4. In a minute or two you'll get a live URL like
   `resume-builder-yourname.vercel.app` — the site is already live there.

### 3. Point your domain at it
1. In the Vercel project, go to **Settings → Domains** and type in your
   domain (e.g. `resume.yourdomain.com` or your bare domain).
2. Vercel shows you one or two DNS records to add (usually a `CNAME` or an
   `A` record).
3. Go to wherever you bought your domain (GoDaddy, Namecheap, Google
   Domains, etc.), open its DNS settings, and add the records Vercel showed
   you.
4. DNS changes can take anywhere from a few minutes to a few hours. Once it
   propagates, your domain will serve the site directly, with HTTPS set up
   automatically.

That's the whole deployment — no server to configure, no database to set
up, and no ongoing maintenance beyond pushing code updates to GitHub when
you want to change something (Vercel redeploys automatically on every
push).

---

## Running it locally (optional, to preview changes first)

You'll need [Node.js](https://nodejs.org) installed (version 18 or later).

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

## Making changes

- **Copy/wording**: `app/page.tsx` (landing page), `components/Steps.tsx`,
  `components/FeatureGrid.tsx`.
- **Colors/fonts**: `tailwind.config.ts` (the `colors` and `fontFamily`
  blocks) — change the hex values and it updates everywhere.
- **Resume fields**: `lib/types.ts` defines the data shape; the form UI is
  in `components/builder/`.
- **What the exported PDF/Word file looks like**: `lib/pdfExport.tsx` and
  `lib/docxExport.ts`.

## Login (email + Google — no SMS costs)

People can log in with a magic link sent to their email, or with Google —
both are free at any scale, unlike phone/SMS OTP which bills per message.
This uses **Supabase Auth**. Accounts exist now; saving each user's
resumes to their account is the natural next step once you're ready for
it (Supabase also gives you the database for that when the time comes).

### Setting it up

1. Create a free project at [supabase.com](https://supabase.com).
2. In your project → **Authentication → Providers**, make sure **Email**
   is on (it is by default) and toggle on **Google**. For Google, you'll
   need an OAuth Client ID/Secret from the
   [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
   — Supabase's Google provider page shows you exactly which redirect URL
   to paste into Google's setup.
3. In **Authentication → URL Configuration**, set your **Site URL** to
   your real domain (e.g. `https://akmaas.com`) once it's live, so email
   links point to the right place instead of localhost.
4. In your project → **Settings → API**, copy the **Project URL** and the
   **anon public key**.
5. **On Vercel:** Settings → Environment Variables → add
   `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` with
   those two values → redeploy.
6. **Running locally:** add the same two variables to `.env.local` (see
   `.env.local.example`).

Without these two variables set, every other part of the site still works
normally — only the "log in" button and `/login` page need them.

## How the "upload" step works

Uploading a PDF or DOCX extracts the raw text entirely in the browser
(using `pdfjs-dist` for PDF and `mammoth` for DOCX) and shows it in a
copyable text box. From there, the person can either copy sentences into
the form fields manually, or click **"auto-fill the form with AI"**, which
sends that extracted text to Claude and gets back the same information
sorted into the right fields — they should still review it afterward, since
AI can misread details.

The auto-fill button calls a small serverless function at
`app/api/parse-resume/route.ts` (this runs on Vercel automatically — no
separate server needed). That function is the only part of this project
that isn't pure client-side, and it needs an Anthropic API key.

### Setting up the API key

1. Get a key from [console.anthropic.com](https://console.anthropic.com)
   (Settings → API Keys). This is billed per use on your own Anthropic
   account — auto-fill costs a small fraction of a cent per resume with the
   default model.
2. **On Vercel:** go to your project → Settings → Environment Variables →
   add `ANTHROPIC_API_KEY` with your key as the value → Save. Then redeploy
   (Deployments tab → latest deployment → Redeploy) so it picks up the new
   variable.
3. **Running locally:** copy `.env.local.example` to `.env.local` and put
   your key in there. `.env.local` is already git-ignored, so it won't get
   pushed to GitHub.

Without this key set, the rest of the site works exactly as before — only
the "auto-fill with AI" button will show an error, and manual copy/paste
from the extracted text still works.
