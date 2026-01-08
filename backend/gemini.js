import fetch from "node-fetch";
import 'dotenv/config'
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

export async function sendToGemini(audioChunk) {
  // NOTE: This is conceptual streaming logic

  const response = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": GEMINI_API_KEY
      },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [
              {
                inlineData: {
                  mimeType: "audio/webm",
                  data: audioChunk.toString("base64")
                }
              }
            ]
          }
        ]
      })
    }
  );

  const data = await response.json();

  return (
    data?.candidates?.[0]?.content?.parts?.[0]?.text || ""
  );
}
