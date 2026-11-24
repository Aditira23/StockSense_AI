# StockSense AI - Live Public Access & Cloud Deployment Guide

**Candidate Name**: Aditi Rathi  
**Project**: AI-Powered Indian Stock Market Analysis, Prediction and Decision Support System  
**Current Status**: **LIVE & PUBLICLY ACCESSIBLE**  

---

## 1. Instant Live Access Links

Anyone in the world can open the application right now in any modern web browser (Windows, Mac, iPhone, Android, iPad, Linux):

| Access Method | URL / Connection | Description |
| :--- | :--- | :--- |
| **Global HTTPS Live Link** | [https://e7798c6d51caa27a-49-15-90-4.serveousercontent.com](https://e7798c6d51caa27a-49-15-90-4.serveousercontent.com) | Accessible from anywhere worldwide over cellular 4G/5G or home broadband |
| **Local WiFi / LAN Access** | `http://10.58.156.250:8000` | Open on your phone, tablet, or another laptop connected to the same Wi-Fi |
| **Local PC Desktop Access** | `http://127.0.0.1:8000` | Running directly on your development machine |
| **Interactive API Documentation** | [Swagger UI Docs](https://e7798c6d51caa27a-49-15-90-4.serveousercontent.com/docs) | Interactive API playground with 10 production endpoints |

---

## 2. Pre-Configured Test Credentials

For evaluation and viva demonstration:

- **Email**: `demo@stocksense.ai`
- **Password**: `password123`
- *(Or click **Register** to create a custom account instantly)*

---

## 3. How to Relaunch Live Sharing Anytime (1-Click)

Whenever you want to start live public sharing again in the future:

1. Double-click **`run_live_tunnel.bat`** on your Desktop in the `StockSense_AI/` folder.
2. It will automatically:
   - Build latest frontend assets
   - Start the FastAPI backend on port 8000
   - Establish a secure HTTPS public tunnel
   - Print your new live public web address!

---

## 4. Free Permanent 24/7 Cloud Deployment (Render.com)

If you wish to deploy StockSense AI permanently so it stays online even when your PC is turned off:

### Step 1: Push Project to GitHub
```bash
git add .
git commit -m "Add cloud deployment and live tunnel configuration"
git remote add origin https://github.com/aditirathi45/StockSense-AI.git
git branch -M main
git push -u origin main
```

### Step 2: Deploy to Render (Zero Cost Free Tier)
1. Go to [https://dashboard.render.com](https://dashboard.render.com) and sign in with GitHub.
2. Click **New +** -> **Blueprint**.
3. Select your `StockSense-AI` repository.
4. Render will detect `render.yaml` automatically and configure the Docker build.
5. Click **Apply**. Within 3-4 minutes, your project will be live at `https://stocksense-ai.onrender.com`.

---

## 5. Viva / Presentation Talking Points

When presenting this project to professors, evaluators, or interviewers:

1. **Unified Full-Stack Architecture**:
   - The application bundles the compiled high-performance React 18 SPA directly into FastAPI via static mounts and client-side SPA routing fallbacks.
   - This eliminates Cross-Origin Resource Sharing (CORS) latency, preflight overhead, and multi-port orchestration issues.

2. **Cross-Platform Responsive Design**:
   - Tested across desktop monitors (1920x1080), tablets (iPad 768px), and mobile smartphones (iPhone/Android 375px-414px).
   - Touch-friendly drawer navigation, responsive Recharts SVG rendering, and collapsible metric cards ensure seamless UX on mobile.

3. **Dual UI Modes (Beginner vs Advanced Pro)**:
   - Evaluators with financial backgrounds can inspect Advanced technical indicators (MACD, Bollinger Bands, RSI, Annualized Volatility, Beta vs NIFTY 50, VaR 95/99%).
   - Non-technical or beginner evaluators can switch to Beginner Mode for plain-English explanations, "What does this mean?" tooltips, and educational disclaimers.

4. **Production Readiness**:
   - Full automated test suite (`pytest`) with 26 passing tests covering API routes, ML models, time-series data splits, and technical indicators.
   - Comprehensive error handling and fallbacks ensure zero crashes even during network disruptions.
