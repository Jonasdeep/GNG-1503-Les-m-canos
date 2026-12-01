#!/bin/sh
# Démarre Ollama, attend qu'il réponde, charge le modèle en mémoire, puis lance la borne.
ollama serve &
node -e '
const pret = async () => { for (let i = 0; i < 90; i++) { try { if ((await fetch("http://127.0.0.1:11434/api/tags")).ok) return; } catch {} await new Promise(r => setTimeout(r, 1000)); } };
pret().then(() => fetch("http://127.0.0.1:11434/api/generate", { method: "POST", body: JSON.stringify({ model: "gemma2:2b", prompt: "", keep_alive: "24h" }) }).catch(() => {}));
'
exec node server.js
