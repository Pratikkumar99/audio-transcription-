# 🎧 Real-Time Audio Visualizer & Streaming Transcription

A full-stack real-time audio application that captures microphone input, renders a circular audio frequency visualizer, and streams audio chunks to a backend service for live transcription using WebSockets.

---

## 🚀 Features

### Frontend
- 🎤 Live microphone capture using **MediaStream API**
- 📊 Frequency analysis via **Web Audio API (AnalyserNode)**
- 🔵 Custom **circular audio equalizer**
- ⚡ Smooth animation at **60 FPS**
- 📝 Live transcription displayed in real-time

### Backend
- 🔄 Real-time bi-directional streaming using **WebSockets**
- 📦 Audio sent in **small continuous chunks (200ms)**
- 🤖 Gemini API (mocked / pluggable) for streaming transcription
- 🚀 Low-latency, non-buffered processing

---

## 🧠 Architecture Overview

```

Microphone
↓
Frontend (MediaRecorder + Web Audio API)
↓ (WebSocket audio chunks)
Backend (Node.js WebSocket Server)
↓
Gemini API (Streaming / Mock)
↓
Live Transcription (WebSocket)
↓
Frontend UI

```

---

## 🖥️ Tech Stack

### Frontend
- HTML5
- CSS3
- JavaScript
- Canvas API
- Web Audio API

### Backend
- Node.js
- WebSocket (`ws`)
- Express (optional)

---

## 📂 Project Structure

```

project/
├── frontend/
│    ├── index.html
│    ├── style.css
│    └── visualizer.js
├── backend/
│    ├── server.js
│    └── gemini.js
└── README.md

````

---

## ▶️ How to Run

### 1️⃣ Start Backend
```bash
cd backend
npm install
node server.js
````

Backend runs on:

```
ws://localhost:8080
```

---

### 2️⃣ Start Frontend

* Open `frontend/index.html` in browser
* Click **Start Mic**
* Speak into microphone

---

## 👀 What You Will See

* Circular audio equalizer reacts to your voice
* Live transcription text appears below the visualizer
* Partial transcription streamed continuously

---

## 🔧 Gemini Integration

Currently, Gemini API is **mocked** for demonstration:

```js
export async function sendToGemini(audioChunk) {
  return "Partial transcript...\n";
}
```

### Production Concept

* Each audio chunk is forwarded immediately
* Gemini returns partial transcription
* Text is streamed back to client via WebSockets

---

## ⚡ Performance Notes

* No audio buffering
* Near-instant response
* Handles network fluctuations gracefully
* Efficient event-driven architecture

---

## 📹 Demo Video

The demo video includes:

1. Circular audio visualizer walkthrough
2. Real-time streaming transcription demo
