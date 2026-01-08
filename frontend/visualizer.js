const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

canvas.width = 400;
canvas.height = 400;

let audioCtx;
let analyser;
let dataArray;
let mediaStream;
let mediaRecorder;
let animationId;

document.getElementById("closeBtn").onclick = () => {
  if (mediaRecorder) mediaRecorder.stop();
  if (audioCtx) audioCtx.close();
  if (animationId) cancelAnimationFrame(animationId);

  if (mediaStream) {
    mediaStream.getTracks().forEach(track => track.stop());
  }
};



document.getElementById("startBtn").onclick = async () => {
  mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });

  audioCtx = new AudioContext();
  const source = audioCtx.createMediaStreamSource(mediaStream);

  analyser = audioCtx.createAnalyser();
  analyser.fftSize = 256;

  dataArray = new Uint8Array(analyser.frequencyBinCount);

  source.connect(analyser);

  // 🎤 send audio chunks to backend
  mediaRecorder = new MediaRecorder(mediaStream, {
    mimeType: "audio/webm"
  });

  mediaRecorder.ondataavailable = (e) => {
    if (e.data.size > 0 && ws.readyState === WebSocket.OPEN) {
      ws.send(e.data);
    }
  };

  mediaRecorder.start(200); // send every 200ms

  draw();
};

function draw() {
  if (!analyser) return;

  animationId = requestAnimationFrame(draw);

  analyser.getByteFrequencyData(dataArray);
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;
  const radius = 120;

  for (let i = 0; i < dataArray.length; i++) {
    const angle = (i / dataArray.length) * Math.PI * 2;
    const value = dataArray[i];
    const barLength = value * 0.6;

    const x1 = centerX + Math.cos(angle) * radius;
    const y1 = centerY + Math.sin(angle) * radius;
    const x2 = centerX + Math.cos(angle) * (radius + barLength);
    const y2 = centerY + Math.sin(angle) * (radius + barLength);

    ctx.strokeStyle = `hsl(${i * 2}, 100%, 50%)`;
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
}

const ws = new WebSocket("ws://localhost:8080");

const textEl = document.getElementById("text");

ws.onopen = () => {
  console.log("WS connected");
  if (textEl) textEl.innerHTML = "";
};

const historyEl = document.getElementById("history");
const currentEl = document.getElementById("current");

let lastMessage = null;
let repeatCount = 0;

function isPartialMessage(msg) {
  if (!msg) return false;
  return /partial|processing|partial transcript/i.test(msg) || msg.trim().endsWith("...");
}

ws.onmessage = (event) => {
  const msg = (event.data || "").toString();
  console.log("Transcription:", msg);
  if (!historyEl || !currentEl) return;

  if (isPartialMessage(msg)) {
    // ignore identical partial updates
    if (msg === lastMessage) {
      repeatCount += 1;
      const countEl = currentEl.querySelector('.count');
      if (countEl) countEl.textContent = ` (x${repeatCount + 1})`;
      return;
    }

    // update the current live partial
    currentEl.className = 'partial';
    currentEl.innerHTML = `<span class="ts">${new Date().toLocaleTimeString()}</span> <span class="msg">${msg}</span><span class="count"></span>`;

    lastMessage = msg;
    repeatCount = 0;
    historyEl.scrollTop = historyEl.scrollHeight;
    return;
  }

  // treat as final: append to history with final styling
  const line = document.createElement('div');
  line.className = 'transcript-line final';
  const time = document.createElement('span');
  time.className = 'ts';
  time.textContent = new Date().toLocaleTimeString();

  const text = document.createElement('span');
  text.className = 'msg';
  text.textContent = msg;

  line.appendChild(time);
  line.appendChild(document.createTextNode(' '));
  line.appendChild(text);

  historyEl.appendChild(line);

  // clear current
  currentEl.innerHTML = '';
  lastMessage = null;
  repeatCount = 0;
  historyEl.scrollTop = historyEl.scrollHeight;
};

ws.onclose = () => console.log("WS disconnected");
