# JOE CyberShield Academy

**JOE CyberShield Academy** is an elite, interactive defensive cybersecurity learning platform and sandbox lab. It allows security operators, analysts, and students to master networking sockets, protocol packets, and host forensics safely in a highly visual browser-based environment. 

Inspired by the textbook *Black Hat Python*, the curriculum spans 11 comprehensive lessons rendered with real-time state machine animations, safe client-side interpreters, and an ethical AI Tutor.

---

## 👨‍💻 Developer Branding

*   **Developer Name**: Joseph Steven
*   **Brand**: JOE CyberShield Academy
*   **Role**: Full Stack Software Developer
*   **Specialization**: Python • React • Next.js • FastAPI • Cybersecurity • AI
*   **Location**: India
*   **Contact Email**: josephstevenit@gmail.com
*   **Contact Phone**: +91 9043409645

---

## ⚡ Key Features

1.  **Interactive Socket Simulators**: Handshake animations representing TCP/IP, UDP client-servers, packet sniffing, ARP requests, and DNS sweeps.
2.  **Mock Python Sandbox**: Safe browser console to test low-level networking commands and Scapy scans.
3.  **JOE CyberShield AI Advisor**: Context-grounded ethical tutor powered by Google Gemini, trained to explain defensive concepts without giving exploit payloads.
4.  **Student Portals & Leaderboards**: Full authentication system with persistent course progress cards, quiz logs, and performance standings.
5.  **Competency Credentials**: Custom-rendered completion certificate featuring the operator's name and cryptographic hashes.

---

## 🛠️ Technology Stack

*   **Frontend**: React (Vite), TypeScript, Tailwind CSS, Lucide Icons, Motion Transitions.
*   **Backend**: Node.js (Express), Server-Side Gemini API Proxy.
*   **Database**: PostgreSQL / Neon Serverless Postgres, Drizzle ORM.
*   **Security & Auth**: JWT (JSON Web Tokens), Session-Storage Guards.

---

## 📁 Project Structure

```text
├── public/                 # Static assets (logo.svg, favicon.ico)
├── src/
│   ├── components/         # React Views (Header, Footer, Lab simulators, Portfolio)
│   │   ├── AboutDeveloperPage.tsx   # Premium Developer Portfolio Card layout
│   │   ├── ContactPage.tsx          # secure dispatch form and node info
│   │   ├── JoeLogo.tsx              # SVG Cyber-Shield Circuit logo integration
│   │   ├── StudentDashboard.tsx     # Student grades and certificates generator
│   │   └── ...
│   ├── data/               # Course syllabi, quiz metadata
│   ├── utils/              # API Client fetch proxying
│   ├── App.tsx             # Main router & user session synchronization
│   ├── main.tsx            # React application mount
│   └── index.css           # Global Tailwind CSS configurations & keyframes
├── metadata.json           # Application descriptor permissions metadata
├── server.ts               # Full-stack Node/Express server entry point
├── package.json            # Node configuration dependencies
└── README.md               # This project documentation
```

---

## 🚀 Installation & Local Development

### Prerequisites

*   Node.js (v18 or higher)
*   PostgreSQL Database URL
*   Gemini API Key

### Configuration

Create a `.env` file in the root directory:

```env
DATABASE_URL=your_postgresql_database_url
JWT_SECRET=your_secure_jwt_secret
GEMINI_API_KEY=your_google_gemini_api_key
```

### Setup Commands

1.  **Install dependencies**:
    ```bash
    npm install
    ```
2.  **Generate / Migrate Database Schema**:
    ```bash
    npm run db:push
    ```
3.  **Run Dev Server**:
    ```bash
    npm run dev
    ```
    The application will launch on port `3000`.

---

## 🌐 Production Deployment

The application compiles into an optimized bundle suitable for deployment on GCP Cloud Run, Docker containers, or static frontends.

To compile:
```bash
npm run build
```
To run production:
```bash
npm run start
```
