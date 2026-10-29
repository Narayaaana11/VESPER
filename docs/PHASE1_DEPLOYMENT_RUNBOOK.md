# VESPER Phase 1 Staging & Production Deployment Runbook

**Document Version:** 1.0.0-phase1-rc1  
**Target Release:** Commercial Phase 1 Release  
**Status:** Approved for Release Engineering  
**Author:** VESPER Release Engineering & DevOps Operations  

---

## 1. Prerequisites & Environment Matrix

### 1.1 Infrastructure Requirements
- **Host Runtime:** Node.js `>= 20.18.0` (LTS) and npm `>= 10.8.0`.
- **Operating Systems:**
  - **SaaS Server:** Linux (Ubuntu 22.04 LTS / Debian 12) or Windows Server 2022.
  - **Desktop Build Environment:** Windows 10/11 x64 with Visual Studio C++ Build Tools (for native node modules).
- **Database:** MongoDB `>= 6.0` (MongoDB Atlas Dedicated/Shared Cluster or self-hosted replica set with replica set enabled for multi-document ACID transactions).
- **External API Services:**
  - **Groq Cloud:** Active API key with access to `whisper-large-v3-turbo` and `llama-3.3-70b-versatile`.
  - **Stripe Account:** Stripe dashboard in Test or Live mode with configured product catalog.
  - **Transactional Email:** Resend or standard SMTP credentials (AWS SES / SendGrid).

### 1.2 Environment Variables Reference (`launchpad/.env`)
| Variable | Required | Description | Example / Format |
| :--- | :---: | :--- | :--- |
| `NODE_ENV` | Yes | Node execution environment | `production` |
| `PORT` | No | Server listen port (default: 3001) | `8899` or `3001` |
| `MONGODB_URI` | Yes | MongoDB connection string | `mongodb+srv://vesper_app:pass@cluster.mongodb.net/vesper?retryWrites=true&w=majority` |
| `SESSION_SECRET` | Yes | 32-byte CSPRNG secret for cookies | `32-byte random hex string` |
| `STRIPE_SECRET_KEY` | Yes | Stripe API secret key | `sk_test_...` or `sk_live_...` |
| `STRIPE_WEBHOOK_SECRET` | Yes | Stripe webhook endpoint secret | `whsec_...` |
| `GROQ_API_KEY` | Yes | Cloud gateway Groq API key | `gsk_...` |
| `RESEND_API_KEY` | Optional | Transactional email provider key | `re_...` |
| `APP_URL` | Yes | Fully qualified public URL | `https://vesper.dev` |

---

## 2. Launchpad SaaS Deployment Procedure

### Step 2.1 — Clone & Dependency Installation
```bash
git clone https://github.com/vesper-ai/vesper.git /opt/vesper
cd /opt/vesper/launchpad
npm ci
```

### Step 2.2 — Compile Nitro Production Server
```bash
# Set production environment and build Node.js standalone server
cmd.exe /c "set NODE_ENV=production&& set NITRO_PRESET=node-server&& npm run build"
# On Linux:
# export NODE_ENV=production NITRO_PRESET=node-server && npm run build
```

### Step 2.3 — Process Management via PM2 (or Systemd)
Create `ecosystem.config.cjs`:
```javascript
module.exports = {
  apps: [
    {
      name: 'vesper-launchpad',
      script: './.output/server/index.mjs',
      instances: 'max',
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
        PORT: 3001
      }
    }
  ]
}
```
Start and save the service:
```bash
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup
```

### Step 2.4 — Reverse Proxy (Nginx Configuration)
```nginx
server {
    listen 80;
    server_name app.vesper.dev;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name app.vesper.dev;

    ssl_certificate /etc/letsencrypt/live/app.vesper.dev/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/app.vesper.dev/privkey.pem;

    location / {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

---

## 3. Desktop Application Packaging Procedure (`Production/`)

### Step 3.1 — Install Dependencies & Native Rebuild
```bash
cd /opt/vesper/Production
npm ci
```

### Step 3.2 — Build Renderer & Main Executables
```bash
npm run build
```
This builds:
- `out/main/index.js` (Main process)
- `out/preload/index.js` (Preload script)
- `out/renderer/` (Vite production bundle)
- Copies native helpers: `detect-window.exe`, `send-input.exe`, `WinKeyServer.exe`

### Step 3.3 — Package Windows Installer
```bash
npm run package:win
```
- Electron Builder generates the standalone Windows setup executable in `dist/`:
  - `VESPER-Setup-1.0.0.exe` (NSIS Installer)
  - `VESPER-1.0.0-win.zip` (Portable Archive)

### Step 3.4 — Code Signing (Production Release)
For commercial release, sign the installer using an EV Code Signing Certificate or Azure Trusted Signing:
```powershell
signtool sign /tr http://timestamp.digicert.com /td sha256 /fd sha256 /a "dist/VESPER-Setup-1.0.0.exe"
```

---

## 4. Post-Deployment Verification & Smoke Test

1. **Gateway Health Check:**
   ```bash
   curl -i https://app.vesper.dev/api/health
   # Expected response: HTTP 200 { "status": "ok", "db": "connected" }
   ```
2. **Stripe Webhook Forwarding (Staging Test):**
   ```bash
   stripe listen --forward-to https://app.vesper.dev/api/billing/webhook
   stripe trigger checkout.session.completed
   # Check logs: Event processed and customer plan updated
   ```
3. **Desktop Pairing Test:**
   - Launch desktop client.
   - Open Settings -> Connect to Cloud.
   - Generate pairing code on web dashboard (`/dashboard`).
   - Enter 6-digit code in desktop client -> Verify green "Connected: Pro Plan" badge appears.
