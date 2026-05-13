# Job Matching SaaS

_Started 2026-05-13 13:04 UTC_

---

## User

I want to make a saas website where the user will be able to put his cv,his preference job profile and his location.the Saas app will now query all the provided api and send show him his available jobs .Also every mrg the schedular will run and he will get a gmail on the list of jobs available to him.
Make a high fidelity wireframe 
use the md file for best pratices

## Assistant

_[tool: read_file]_

_[tool: update_todos]_

I'll build a high-fidelity wireframe for this. Quick design notes before I start:

**Assumptions** (per CLAUDE.md — surfacing rather than picking silently):
- Wireframe = structural fidelity with real copy, neutral palette, no decorative illustration. Not a full color-pixelated mockup.
- Original design (not copying the attached Freshservice screenshot).
- Key screens: 3-step onboarding (CV → role prefs → location), Jobs dashboard, Job detail, Settings (sources + email schedule), the morning email itself.
- Brand: I'll invent a generic placeholder name ("Brief") so the wireframe reads as a real product. Easy to rename.

**Aesthetic** — default neutral: Inter/system sans, near-black on warm off-white, one muted accent (oklch indigo). Wireframe placeholders for imagery. No icons beyond functional ones.

Laying these out on a design canvas so you can compare side-by-side.

_[tool: copy_starter_component]_

_[tool: read_file]_

_[tool: write_file]_

Now I'll build all the screens in one HTML file with inline JSX. Let me keep this lean.

_[tool: write_file]_

_[tool: write_file]_

_[tool: write_file]_

_[tool: write_file]_

## Assistant

_[tool: write_file]_

_[tool: write_file]_

_[tool: write_file]_

_[tool: done]_

_[tool: fork_verifier_agent]_

Wireframe is ready — laid out on a design canvas so you can compare screens side-by-side. **Brief** is a placeholder brand name; easy to rename.

**What's there:**
- **Onboarding** (3 steps) — CV upload + parsed preview, role/skill/salary preferences, locations + digest schedule
- **App** — Jobs feed (with filters, source banner, match %), Job detail (with "why this matched" / gaps)
- **Settings** — Sources (LinkedIn, Greenhouse, Lever, Workable, Indeed, Ashby with sync states), digest schedule, profile/CV
- **Morning digest email** — Top 5 matches with match scores and a "see all" link

**Aesthetic:** Helvetica Neue + monospace accents, warm off-white background, near-black ink, one muted indigo accent. Wireframe-style hatched placeholders for imagery — easy to swap later.

**Open questions** I made unilateral calls on (per CLAUDE.md, surfacing rather than burying):
1. Brand name "Brief" — placeholder, swap any time
2. Match score (0–100) shown as a ring — invented this; lmk if you want a simpler ✓/✗ instead
3. Email is shown inside generic mail-client chrome, not a real Gmail clone (copyright)
4. No marketing/landing page — assumed product-only scope

Want me to add a sign-in/landing screen, mobile views, or a "first email sent" empty state?

