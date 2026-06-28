import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

// Create Gemini AI client securely using process.env
const aiApiKey = process.env.GEMINI_API_KEY || "";
let ai: GoogleGenAI | null = null;

if (aiApiKey && aiApiKey !== "MY_GEMINI_API_KEY") {
  ai = new GoogleGenAI({
    apiKey: aiApiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// In-Memory Database for student tracking and persistence
const PROGRESS_DB = {
  xp: 150,
  level: 1,
  completedLessons: ["ch1"],
  completedQuizzes: { "ch1": 1 },
  unlockedAchievements: ["first_login"],
  notes: {
    "ch1": "Kali Linux virtualized setup completed. Running standard virtual network bridge protocols safely.",
    "ch2": "Sockets map transport protocols. SOCK_STREAM is TCP and SOCK_DGRAM is UDP."
  }
};

const LEADERBOARD_DB = [
  { username: "Alice_Sec", xp: 1250, level: 5 },
  { username: "Binary_Brain", xp: 950, level: 4 },
  { username: "Net_Guardian", xp: 800, level: 3 },
  { username: "Cryptic_Guru", xp: 550, level: 2 },
  { username: "You (Student)", xp: 150, level: 1 }
];

const ACHIEVEMENTS_LIST = [
  { id: "first_login", title: "Academy Onboarding", description: "Successfully initiated your CyberShield training sandbox.", xpValue: 50, icon: "Award" },
  { id: "chapter_complete", title: "Network Pioneer", description: "Completed any course lesson and verified conceptual theory.", xpValue: 100, icon: "CheckCircle" },
  { id: "quiz_master", title: "Theory Champion", description: "Scored 100% on a chapter certification evaluation.", xpValue: 150, icon: "Zap" },
  { id: "code_hacker", title: "Socket Weaver", description: "Executed custom Python code inside the visual sandbox playground.", xpValue: 100, icon: "Code" }
];

// Active state of python backend core
let pythonBackendActive = false;
async function checkPythonBackend() {
  try {
    const res = await fetch("http://127.0.0.1:8000/api/courses");
    if (res.ok) {
      if (!pythonBackendActive) {
        console.log("[+] CyberShield FastAPI Security Core detected. Route proxying is ACTIVE.");
        pythonBackendActive = true;
      }
    } else {
      pythonBackendActive = false;
    }
  } catch (err) {
    if (pythonBackendActive) {
      console.log("[-] CyberShield FastAPI Security Core disconnected. Local fallback active.");
      pythonBackendActive = false;
    }
  }
}
setInterval(checkPythonBackend, 5000);
// Run initial probe asynchronously
checkPythonBackend().catch(() => {});

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Transparent API proxy to python FastAPI backend
  app.all("/api/*", async (req, res, next) => {
    if (pythonBackendActive) {
      const targetUrl = `http://127.0.0.1:8000${req.originalUrl}`;
      try {
        const headers: Record<string, string> = {};
        for (const [key, value] of Object.entries(req.headers)) {
          if (value !== undefined) {
            headers[key] = Array.isArray(value) ? value.join(", ") : value;
          }
        }

        // Ensure we pass the auth token if available on requests
        const options: RequestInit = {
          method: req.method,
          headers,
        };

        if (["POST", "PUT", "PATCH"].includes(req.method)) {
          options.body = JSON.stringify(req.body);
          options.headers["content-type"] = "application/json";
        }

        const response = await fetch(targetUrl, options);
        
        // Handle stream and binary payloads or general json securely
        const contentType = response.headers.get("content-type") || "";
        if (contentType.includes("application/json")) {
          const data = await response.json();
          return res.status(response.status).json(data);
        } else {
          const text = await response.text();
          return res.status(response.status).send(text);
        }
      } catch (err: any) {
        console.error(`[!] Proxy error forwarding to ${targetUrl}:`, err.message);
        return next();
      }
    }
    next();
  });

  // ==========================================
  // PROFILE AND LEADERBOARD API
  // ==========================================

  // Get current student profile
  app.get("/api/profile", (req, res) => {
    res.json({ success: true, profile: PROGRESS_DB });
  });

  // Save notes for a specific module
  app.post("/api/profile/notes", (req, res) => {
    const { moduleId, noteText } = req.body;
    if (!moduleId) {
      return res.status(400).json({ success: false, message: "Module ID required" });
    }
    PROGRESS_DB.notes[moduleId] = noteText || "";
    res.json({ success: true, message: "Notes saved successfully" });
  });

  // Log lesson completion and earn XP
  app.post("/api/profile/complete-lesson", (req, res) => {
    const { moduleId } = req.body;
    if (!moduleId) {
      return res.status(400).json({ success: false, message: "Module ID required" });
    }
    
    if (!PROGRESS_DB.completedLessons.includes(moduleId)) {
      PROGRESS_DB.completedLessons.push(moduleId);
      PROGRESS_DB.xp += 100;
      
      // Update dynamic level (every 300 XP is a level)
      PROGRESS_DB.level = Math.floor(PROGRESS_DB.xp / 300) + 1;
      
      // Unlock achievement if first lesson completed
      if (!PROGRESS_DB.unlockedAchievements.includes("chapter_complete")) {
        PROGRESS_DB.unlockedAchievements.push("chapter_complete");
        PROGRESS_DB.xp += 100;
      }
      
      // Sync leaderboard
      const userEntry = LEADERBOARD_DB.find(u => u.username.includes("You"));
      if (userEntry) {
        userEntry.xp = PROGRESS_DB.xp;
        userEntry.level = PROGRESS_DB.level;
      }
    }
    res.json({ success: true, profile: PROGRESS_DB });
  });

  // Log quiz score and earn XP
  app.post("/api/profile/submit-quiz", (req, res) => {
    const { moduleId, score } = req.body;
    if (!moduleId || score === undefined) {
      return res.status(400).json({ success: false, message: "Module ID and score required" });
    }

    PROGRESS_DB.completedQuizzes[moduleId] = score;
    PROGRESS_DB.xp += score * 25; // 25 XP per correct answer
    PROGRESS_DB.level = Math.floor(PROGRESS_DB.xp / 300) + 1;

    // Check for high-score achievements
    if (score === 2 && !PROGRESS_DB.unlockedAchievements.includes("quiz_master")) {
      PROGRESS_DB.unlockedAchievements.push("quiz_master");
      PROGRESS_DB.xp += 150;
    }

    // Sync leaderboard
    const userEntry = LEADERBOARD_DB.find(u => u.username.includes("You"));
    if (userEntry) {
      userEntry.xp = PROGRESS_DB.xp;
      userEntry.level = PROGRESS_DB.level;
    }

    res.json({ success: true, profile: PROGRESS_DB });
  });

  // Fetch current leaderboard
  app.get("/api/leaderboard", (req, res) => {
    const sorted = [...LEADERBOARD_DB].sort((a, b) => b.xp - a.xp);
    const ranked = sorted.map((entry, idx) => ({ ...entry, rank: idx + 1 }));
    res.json({ success: true, leaderboard: ranked });
  });

  // Fetch achievements catalogue
  app.get("/api/achievements", (req, res) => {
    res.json({ success: true, achievements: ACHIEVEMENTS_LIST });
  });

  // ==========================================
  // PLAYGROUND CODE SIMULATOR ENDPOINT
  // ==========================================
  app.post("/api/playground/run", (req, res) => {
    const { code } = req.body;
    if (!code) {
      return res.status(400).json({ success: false, message: "Code must not be empty" });
    }

    // Safely parse user code block and generate cybersecurity simulation output logs
    let outputLogs: string[] = [];
    const lowerCode = code.toLowerCase();

    outputLogs.push("[*] Initializing CyberShield Sandboxed Python Runtime...");
    outputLogs.push("[*] Checking imports integrity... Passed.");
    
    // Earn XP for using the playground
    if (!PROGRESS_DB.unlockedAchievements.includes("code_hacker")) {
      PROGRESS_DB.unlockedAchievements.push("code_hacker");
      PROGRESS_DB.xp += 100;
    }

    // Analyze modules imported or logic triggered
    if (lowerCode.includes("import socket") || lowerCode.includes("from socket")) {
      outputLogs.push("[+] socket.socket() initialized with address family (AF_INET, SOCK_STREAM).");
      if (lowerCode.includes("connect")) {
        const hostMatch = code.match(/connect\(\((["'])(.*?)\1,\s*(\d+)\)\)/);
        const host = hostMatch ? hostMatch[2] : "www.google.com";
        const port = hostMatch ? hostMatch[3] : "80";
        outputLogs.push(`[+] Establishing mock socket link to ${host}:${port}...`);
        outputLogs.push(`[+] Connected successfully! Awaiting handshakes...`);
        if (lowerCode.includes("send")) {
          outputLogs.push(`[+] Transmitting safe payloads: b'GET / HTTP/1.1\\r\\nHost: ...'`);
          outputLogs.push(`[+] Recv response: 4096 bytes read successfully.`);
          outputLogs.push(`[+] Header Dump: HTTP/1.1 200 OK | Content-Type: text/html | Server: GWS`);
        }
      } else if (lowerCode.includes("bind")) {
        outputLogs.push(`[+] Binding socket listener interface on port 9999...`);
        outputLogs.push(`[*] server.listen() backlog size configured to 5 queues.`);
        outputLogs.push(`[+] [Mock Listener Active] Listening for incoming client handshakes...`);
      }
    } else if (lowerCode.includes("scapy") || lowerCode.includes("from scapy")) {
      outputLogs.push("[+] Loading Scapy Packet Synthesis engine...");
      if (lowerCode.includes("sniff")) {
        outputLogs.push("[*] Activating safe promiscuous packet filter callback...");
        outputLogs.push("[+] Packets intercepted: 2");
        outputLogs.push("---[ Frame ID: 1 | IP: 192.168.1.10 -> 8.8.8.8 | UDP Port 53 DNS ]---");
        outputLogs.push("---[ Frame ID: 2 | IP: 192.168.1.15 -> 192.168.1.1 | TCP Port 80 HTTP ]---");
      } else if (lowerCode.includes("send") || lowerCode.includes("sr1")) {
        outputLogs.push("[+] Injecting crafted packet: Ether() / IP(dst='8.8.8.8') / ICMP()");
        outputLogs.push("[+] Handshake transmission confirmed. RTT latency: 12ms.");
      } else {
        outputLogs.push("[+] Scapy parsing confirmed: No packets sent. Offline builder state is green.");
      }
    } else if (lowerCode.includes("urllib") || lowerCode.includes("requests")) {
      outputLogs.push("[+] Loading web request context...");
      if (lowerCode.includes("urlopen") || lowerCode.includes("get(")) {
        outputLogs.push("[*] HTTP GET dispatched with customized User-Agent: 'Googlebot/2.1'");
        outputLogs.push("[+] Response: 200 OK | Payload Size: 12.4 KB");
      }
    } else if (lowerCode.includes("subprocess") || lowerCode.includes("os.system") || lowerCode.includes("eval(")) {
      outputLogs.push("[!] Warning: Host system calls are strictly blocked in this web sandbox for security.");
      outputLogs.push("[*] Simulated execution halted.");
    } else {
      // General python statement simulation
      outputLogs.push("[+] Program executed sequentially with no network requests.");
      outputLogs.push("[*] Sandbox outputs: Hello CyberShield Academy!");
    }

    res.json({
      success: true,
      logs: outputLogs
    });
  });

  // ==========================================
  // AI TUTOR SECURE ENDPOINT
  // ==========================================
  app.post("/api/ai-tutor", async (req, res) => {
    const { prompt } = req.body;
    if (!prompt) {
      return res.status(400).json({ success: false, message: "Missing prompt query" });
    }

    // Defensive Guardrail: Refuse malicious code generation or functional malware request
    const threatKeywords = ["malware", "trojan", "keylogger code", "backdoor code", "ransomware", "shellcode generation", "exploit payload", "reverse shell script", "ddos script"];
    const lowercasePrompt = prompt.toLowerCase();
    
    if (threatKeywords.some(keyword => lowercasePrompt.includes(keyword) && !lowercasePrompt.includes("safe") && !lowercasePrompt.includes("mitigate") && !lowercasePrompt.includes("prevent"))) {
      return res.json({
        success: true,
        text: "🛡️ **CyberShield Academy Safety Guardrail:**\n\nI cannot generate functional malware, credential stealers, exploits, or attack scripts. My goal is strictly educational. I can, however, explain how these concepts work theoretically, how they are detected by security analysts, or how to mitigate their risks in Python. Let me know if you would like a defensive overview!"
      });
    }

    if (!ai) {
      // Offline fallback elegant simulator
      const simulatedResponses: { [key: string]: string } = {
        "socket": "Sockets are the standard interface for networking. To safely connect to a destination using Python, you initialize a `socket.socket(socket.AF_INET, socket.SOCK_STREAM)` which establishes a secure, connection-oriented TCP handshake. Ensure you bind internally to limit vulnerability scans.",
        "scapy": "Scapy lets you forge and audit network layers easily. For example, `IP(dst='8.8.8.8')/ICMP()` creates an echo probe safely. When auditing local networks, always bind statically to trusted MAC addresses to prevent ARP spoofing.",
        "sandbox": "Sandbox detection is critical for software security verification. Analysis platforms look for standard delays or interaction records. To build resilient software, ensure you check system clock timings against unexpected speedups.",
        "mitigation": "To secure your networks from ARP poisoning or sniffing, configure switches to use Dynamic ARP Inspection (DAI), bind static MAC addresses, and enforce complete end-to-end payload encryption using SSL/TLS."
      };

      let answer = "I am ready to help guide you through the security concepts from Black Hat Python safely and conceptually! Ask me about socket programming, Scapy packet manipulation, sandbox detection, or how to mitigate network sniffing.";
      for (const [key, resp] of Object.entries(simulatedResponses)) {
        if (lowercasePrompt.includes(key)) {
          answer = resp;
          break;
        }
      }

      return res.json({
        success: true,
        text: `🛡️ **CyberShield AI Tutor (Offline Assistant):**\n\n${answer}\n\n*(Note: Add your GEMINI_API_KEY in Settings > Secrets to unlock full, customized, interactive conversations with Gemini!)*`
      });
    }

    try {
      const systemInstruction = `You are the CyberShield Academy AI Tutor, a highly experienced cybersecurity educator and expert.
Your mission is to teach lessons from the "Black Hat Python" textbook SAFELY and CONCEPTUALLY.
CRITICAL RULES:
1. NEVER generate functional malware, exploits, backdoors, credential stealers, reverse shells, or attack codes under any circumstances.
2. If requested to write dangerous codes, politely refuse, explain the underlying security concepts/theory, and pivot to presenting safe defense metrics or conceptual python mockups (e.g. standard socket setups).
3. Use a friendly, encouraging, and analytical tone. Match the user's educational intent.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction,
          temperature: 0.7,
        }
      });

      res.json({ success: true, text: response.text });
    } catch (error: any) {
      console.error("Gemini API error in AI Tutor:", error);
      res.status(500).json({ success: false, message: error.message || "Failed to contact AI service" });
    }
  });

  // ==========================================
  // VITE / STATIC ROUTING
  // ==========================================
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    // In production, serve compiled static files from dist
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[+] CyberShield server listening on port ${PORT}`);
  });
}

startServer();
