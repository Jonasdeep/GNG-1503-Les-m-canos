---
title: Borne CRX
emoji: 🏛️
colorFrom: red
colorTo: gray
sdk: docker
app_port: 7860
pinned: false
---

# Borne CRX : assistant virtuel de l'Université d'Ottawa

Le site de la borne du Carrefour des apprentissages (CRX) : carte 3D du campus, itinéraires, codes QR et réponses de l'IA (Ollama, gemma2:2b), en français et en anglais.

Sur Hugging Face, le conteneur (voir `Dockerfile`) fait tourner le serveur Node et Ollama ensemble : le site fonctionne sans l'ordinateur de l'équipe.

Pour l'administration, ajoutez le secret `MOT_DE_PASSE_ADMIN` dans les réglages du Space (Settings → Variables and secrets).

En local : `npm start` (avec Ollama installé sur l'ordinateur et un fichier `.env`).
