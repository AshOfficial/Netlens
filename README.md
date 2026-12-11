# NetLens — API & HTTP Header Security Scanner

**Live Demo:** [netlens-pi.vercel.app](https://netlens-pi.vercel.app/)  
**Author:** [Asil Mukadam](https://asilmukadam.vercel.app/)

NetLens is a browser-based HTTP security header and API auditing tool built to help developers identify misconfigured response headers, quantify application security posture, and apply copy-ready fixes without heavy command-line scanners.

![NetLens Scanner Preview](./docs/netlens-preview.png)

---

## Key Features

- **Dual-Mode Inspection:** Overcomes browser CORS restrictions while protecting sensitive targets by offering both a live serverless scanner and a zero-network offline analyzer.
- **Security Header Auditing:** Evaluates responses against essential defensive headers (`Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, and `Access-Control-Allow-Origin`) while flagging server-fingerprinting leaks (`Server`, `X-Powered-By`).
- **0–100 Posture Scoring Engine:** Weights missing, weak, and properly configured headers into a clear numerical score and severity breakdown.
- **Copy-Ready Remediation Snippets:** Generates ready-to-paste configuration blocks (such as `vercel.json` header rules) for immediate patching.

---

## Architecture & Security Design

| Inspection Mode | How It Works | Best Used For |
| :--- | :--- | :--- |
| **Live URL Scanner (`/api/scan`)** | Routes target URLs through a Vercel Serverless Function that fetches response headers server-side and returns them to the React UI. | Auditing live staging/production websites and public APIs in one click. |
| **Offline Header Analyzer** | Parses raw HTTP response headers pasted directly into the browser (from DevTools or `curl -I`) with zero outbound requests. | Inspecting internal, `localhost`, or authenticated endpoints privately. |

### Built-In SSRF Protection
Because `/api/scan` accepts user-supplied URLs, the serverless proxy enforces strict input validation—allowing only `http://` and `https://` schemes and blocking loopback (`127.0.0.1`, `localhost`) and private internal IP ranges before issuing outbound requests.

---

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, JavaScript (ES6+)
- **Backend & Hosting:** Vercel Serverless Functions (`/api/scan`), Vercel Edge Hosting
- **Version Control:** Git & GitHub

---

## Real-World Validation

NetLens was used to audit and harden a live production portfolio ([asilmukadam.vercel.app](https://asilmukadam.vercel.app/)). By identifying missing `Content-Security-Policy`, `Strict-Transport-Security`, and clickjacking protections and applying the generated edge header rules, the site's security posture score increased from **45/100 to 95/100**.

---

## Local Development

### Prerequisites
- Node.js (v18+) and npm
- [Vercel CLI](https://vercel.com/docs/cli) (recommended for testing the `/api/scan` serverless route locally)

### Setup
```bash
# 1. Clone the repository
git clone [https://github.com/AshOfficial/Netlens.git](https://github.com/AshOfficial/Netlens.git)
cd Netlens

# 2. Install dependencies
npm install

# 3. Start full-stack local environment (Frontend + /api/scan serverless route)
vercel dev

# Or run frontend-only mode (Offline Analyzer works; /api/scan requires Vercel CLI)
npm run dev
