# nitcyber — Nitin Sharma Portfolio

[![Live Demo](https://img.shields.io/badge/Live_Demo-nitcyber.vercel.app-0284c7?style=for-the-badge&logo=vercel&logoColor=white)](https://nitcyber.vercel.app)
[![Resume PDF](https://img.shields.io/badge/Resume-PDF-059669?style=for-the-badge&logo=adobeacrobatreader&logoColor=white)](https://nitcyber.vercel.app/assets/Nitin_Sharma_Resume.pdf)

> **Live Website:** https://nitcyber.vercel.app

Interactive cybersecurity & software developer portfolio featuring a Three.js 3D WebGL background, dark/light high-contrast themes, live security utilities, and interactive sandboxes.

## Features
- **3D WebGL Background (Three.js):** Switchable *Cyber Globe*, *Quantum Vortex*, and *Cyber Matrix Grid* scenes with automatic theme-aware colors.
- **6 Live Client-Side Security Tools:**
  1. Threat & Risk Estimator (CVSS simulation)
  2. Cryptographic Hash (real RFC 1321 MD5, SHA-256, SHA-512) & Strong Password Generator
  3. HTTP Security Header Builder (Express.js & Nginx + copy config)
  4. IPv4 Subnet & CIDR Calculator (`/0`–`/32`)
  5. JWT Token Decoder & Security Inspector (`alg: none` & expiry checks)
  6. Base64 / URL / Hex Encoder & Decoder (UTF-8 safe)
- **4 Interactive Sandboxes:**
  1. CyberGuard AI Chatbot
  2. RBAC Policy Playground (least-privilege simulator + live JSON)
  3. AI Resume Parser Sandbox
  4. `nitin@nitcyber` CLI Terminal (command history, `Tab` autocomplete, quick chips, `neofetch`, `matrix`, `theme`)
- **Extras:** `⌘K` Command Palette, scroll progress bar, telemetry stats strip, Web Audio FX toggle, interactive/printable CV modal, and downloadable PDF resume.

## Tech Stack
Pure static **HTML5**, **CSS3**, **Vanilla JavaScript**, **Three.js**, and **Font Awesome** — zero build step required.

## Local Preview
```bash
python3 -m http.server 8765
```
Open http://localhost:8765

## Deploy
- **Vercel:** Import this repo on [vercel.com/new](https://vercel.com/new) (Framework Preset: *Other*, Output Directory: `.`). Security headers are preconfigured in `vercel.json`.
- **Netlify:** Import this repo on [app.netlify.com](https://app.netlify.com) or drag & drop the folder on Netlify Drop. Security headers are preconfigured in `netlify.toml`.

## Contact
- **GitHub:** https://github.com/nitin7700
- **LinkedIn:** https://www.linkedin.com/in/nitin-sharma-4699a0289
- **Email:** nitinsharma5277@gmail.com
