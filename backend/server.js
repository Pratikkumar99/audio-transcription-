import express from "express";
import { WebSocketServer } from "ws";
import 'dotenv/config'
import http from "http";
import { sendToGemini } from "./gemini.js";

// Note: ensure GEMINI_API_KEY is available in the environment when starting the server.
// The server will fall back to mock transcripts when the key is not set.
const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

wss.on("connection", (ws) => {
  console.log("Client connected");

  ws.on("message", async (audioChunk) => {
    // audioChunk = small audio buffer from frontend

    try {
      // If GEMINI_API_KEY is not set, return a mock transcript for local testing
      if (!process.env.GEMINI_API_KEY) {
        // Send a small sequence of partial transcripts to simulate streaming
        ws.send("mock: processing...");
        await new Promise((res) => setTimeout(res, 150));
        ws.send("mock: Partial transcript 1\n");
        await new Promise((res) => setTimeout(res, 150));
        ws.send("mock: Partial transcript 2\n");
        console.log("Sent mock transcript to client (GEMINI_API_KEY not set)");
        return;
      }

      // Send chunk immediately to Gemini
      const partialText = await sendToGemini(audioChunk);

      // Stream transcription back
      if (partialText) {
        ws.send(partialText);
      }
    } catch (err) {
      console.error("Error processing audio chunk:", err);
      try {
        ws.send("error: transcription failed");
      } catch (e) {
        // ignore send errors
      }
    }
  });

  ws.on("close", () => console.log("Client disconnected"));
});

// Log whether GEMINI_API_KEY is visible to this Node process (we do NOT print the key itself)
console.log(process.env.GEMINI_API_KEY ? "GEMINI_API_KEY set — using real Gemini" : "GEMINI_API_KEY not set — using mock transcripts");

server.listen(8080, () => {
  console.log("WebSocket server running on port 8080");
});
