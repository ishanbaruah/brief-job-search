# Deploying Brief to Railway

Railway is the easiest platform for this app — it supports Node.js out of the box and lets you attach a persistent disk for the SQLite database.

---

## 1 — Push your code to GitHub

```bash
git init                        # skip if you already have a repo
git add .
git commit -m "Initial commit"
```

Create a new repo on github.com, then:

```bash
git remote add origin https://github.com/YOUR_USERNAME/brief-job-search.git
git push -u origin main
```

---

## 2 — Create a Railway project

1. Go to **railway.app** and sign in (free account is fine).
2. Click **New Project → Deploy from GitHub repo**.
3. Select your `brief-job-search` repo.
4. Railway detects Node.js automatically and starts a deploy. Wait for it to go green.

---

## 3 — Add a persistent volume (for the database)

SQLite needs a real disk — Railway's default file system resets on every deploy.

1. In your Railway project, click your service → **Volumes** tab → **Add Volume**.
2. Set **Mount Path** to `/data`.
3. Click **Add**.

Then add one environment variable so the app knows where to store the database:

| Variable   | Value  |
|------------|--------|
| `DATA_DIR` | `/data` |

---

## 4 — Set environment variables

In Railway: **your service → Variables → Add Variable**

| Variable      | Value                                         | Required |
|---------------|-----------------------------------------------|----------|
| `JWT_SECRET`  | A long random string (run `openssl rand -hex 32`) | **Yes** |
| `APP_URL`     | Your Railway public URL, e.g. `https://brief-xyz.railway.app` | **Yes** |
| `SMTP_HOST`   | `smtp.gmail.com`                              | For email |
| `SMTP_PORT`   | `587`                                         | For email |
| `SMTP_USER`   | Your Gmail address                            | For email |
| `SMTP_PASS`   | Your Gmail **App Password** (not your real password) | For email |
| `SMTP_FROM`   | `digest@brief.app` (or your address)          | For email |

> **Gmail App Password**: Go to myaccount.google.com → Security → 2-Step Verification → App Passwords → generate one for "Mail".

---

## 5 — Deploy

Railway redeploys automatically when you push to GitHub. After the deploy:

- Your app is live at the URL Railway shows (e.g. `https://brief-xyz.railway.app`)
- Anyone can sign up and use it
- Morning digests run automatically via the built-in cron

---

## Updating the app

```bash
# make changes locally, then:
git add .
git commit -m "update"
git push
```

Railway picks up the push and redeploys in ~30 seconds.

---

## Local development

```bash
cp .env.example .env    # fill in values
node server.js          # → http://localhost:3000
```
