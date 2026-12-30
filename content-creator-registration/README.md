# SankalpAgni — Content Creator Registration Web Form (GitHub Pages)

A standalone, zero-build, mobile-friendly web form to accept registrations from educators, subject-matter experts, translators, simulation developers, and puzzle creators who want to generate content for **SankalpAgni** (`sankalpagni.com` / `sankalpagni.org`).

## Files Included
- `index.html` — Responsive registration form & confirmation receipt card.
- `styles.css` — SankalpAgni Navy / Amber / Emerald theme (mobile, tablet & desktop ready).
- `app.js` — Client-side validation, anti-spam honeypot, reference ID generation, receipt copy/download, and live backend integration.
- `google-apps-script.gs` — Free Google Sheets backend script (saves every submission straight into your Google Sheet).
- `logo.png` — SankalpAgni brand logo.

---

## Step 1: Connect a Free Live Backend (Google Sheets — Recommended)
GitHub Pages only hosts static files, so connect a free backend to save submissions:

1. Create a new **Google Sheet** (e.g., *SankalpAgni Content Creator Registrations*).
2. Go to **Extensions → Apps Script**.
3. Delete the starter code and paste the contents of **`google-apps-script.gs`**. Click **Save**.
4. Click **Deploy → New deployment → Select type: Web app**.
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
5. Click **Deploy**, authorize permissions, and copy the generated **Web app URL** (`https://script.google.com/macros/s/.../exec`).
6. Open **`app.js`** and paste the URL into `CONFIG.SUBMISSION_ENDPOINT`:
   ```js
   const CONFIG = {
     SUBMISSION_ENDPOINT: 'https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec',
     SUPPORT_EMAIL: 'support@sankalpagni.com',
     MODE: 'auto',
   };
   ```

> **Alternative:** You can also use **Formspree** (`https://formspree.io/f/xxxxxx`) or **Web3Forms** if you prefer direct email notifications instead of Google Sheets.

---

## Step 2: Publish Live on GitHub Pages
1. Create a new repository on GitHub (e.g., `sankalpagni-creator-registration`), or push this folder into your existing repo.
2. Upload all files inside this folder (`index.html`, `styles.css`, `app.js`, `logo.png`, `README.md`).
3. In your GitHub repository, go to **Settings → Pages**.
4. Under **Build and deployment**, set **Source** to **Deploy from a branch**, select **`main`** and **`/ (root)`**, then click **Save**.
5. After ~1 minute, your live web form will be available at:
   `https://<your-github-username>.github.io/<repo-name>/`

*(If placed as a subfolder inside an existing GitHub Pages repo, it will be live at `https://<your-github-username>.github.io/<existing-repo>/content-creator-registration/`.)*

---

## Features Built In
- Personal & contact fields (Full Name, Email, 10-digit Mobile, WhatsApp auto-sync, City, State/UT)
- Academic & professional background (Qualification, Current Role, Organization, Experience)
- Multi-select **Subjects** (Physics, Chemistry, Botany, Zoology, Mathematics)
- Multi-select **Content Types** (Study Material, Revision Notes, Simulations, Puzzles, Q-Bank, Translation/QA)
- Multi-select **Languages** (English + 12 Indian regional languages)
- Weekly availability, collaboration model, optional portfolio link, bio with live character counter
- Originality declaration checkbox & hidden anti-spam honeypot field
- Instant confirmation receipt with unique Reference ID (`SA-CC-YYYY-XXXX`), **Copy Summary**, **Download Receipt (.txt)**, and **Send via Email** fallback
