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

## How the "upload" step works

Per your choice, uploading a PDF or DOCX does **not** auto-fill the form —
it extracts the raw text (entirely in the browser, using `pdfjs-dist` for
PDF and `mammoth` for DOCX) and shows it in a copyable text box, so the
person can pull sentences into the right fields themselves. If you ever
want auto-fill later, that's a bigger addition (typically an AI call to
structure the raw text into fields) and would need a small backend or an
API key — happy to help with that when you're ready.
