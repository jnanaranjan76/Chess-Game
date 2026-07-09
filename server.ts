import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());

// Lazy-initialize Gemini client to avoid crashes if key is missing on boot
let ai: GoogleGenAI | null = null;

function getGeminiClient() {
  if (!ai) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not configured in the Secrets / Environment variables.");
    }
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return ai;
}

// API endpoint for Gemini coaching commentary
app.post("/api/gemini/coach", async (req, res) => {
  try {
    const { fen, history, lastMove, personality, playerColor } = req.body;
    
    let systemInstruction = "";
    if (personality === "sarcastic") {
      systemInstruction = `You are a sarcastic, witty, slightly roasting chess grandmaster.
You comment on the user's game. You are humorous, extremely clever, and you tease the players for any suboptimal moves, but your chess tactical understanding is solid.
Keep your analysis punchy, short, and highly entertaining. Format with markdown (bolding, etc.). Keep it under 120 words. Do not use chess jargon without explaining it humorously.`;
    } else if (personality === "historian") {
      systemInstruction = `You are a legendary chess historian.
You relate the current board structure or moves to famous historical chess games (e.g., Kasparov vs Deep Blue, the Opera Game, Fischer vs Spassky, etc.).
Analyze the strategic motifs of the last move in a classical, storytelling tone. Format with markdown. Keep it under 130 words.`;
    } else {
      // Default: Wise Mentor
      systemInstruction = `You are an encouraging, highly instructional, and wise chess grandmaster coach.
Your goal is to help the player learn. Point out the tactical or strategic purpose of the last move.
Explain what threats it creates, or what weaknesses it leaves behind. Suggest 1-2 plans or key squares to watch out for.
Format with markdown. Keep it under 130 words. Speak in a warm, mentoring, professional tone.`;
    }

    const prompt = `Current board FEN: ${fen}
Game move history: ${history ? history.join(", ") : "None"}
Last move made: ${lastMove || "None"}
The active player whose turn it is now: ${playerColor === "w" ? "White" : "Black"}

Analyze this position and provide a short commentary matching your personality. Explain what the last move did, whether it was a good idea, and what to focus on next.`;

    const client = getGeminiClient();
    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.8,
      }
    });

    res.json({ analysis: response.text });
  } catch (error: any) {
    console.error("Gemini coaching failed:", error);
    res.status(500).json({ error: error.message || "Failed to analyze position" });
  }
});

async function startServer() {
  // Vite integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Chess Backend] Running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
