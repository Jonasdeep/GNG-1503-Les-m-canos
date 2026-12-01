# Borne CRX en ligne : le serveur Node et Ollama (gemma2:2b) dans le même conteneur.
# Prévu pour Hugging Face Spaces (Docker) : le site reste en ligne sans l'ordinateur de l'équipe.
FROM ollama/ollama:latest

# Node.js, copié de l'image officielle.
COPY --from=node:22-slim /usr/local/bin/node /usr/local/bin/node
COPY --from=node:22-slim /usr/local/lib/node_modules /usr/local/lib/node_modules
RUN ln -s /usr/local/lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm

# Le modèle est téléchargé une fois, à la construction : il est prêt dès le démarrage.
ENV OLLAMA_MODELS=/modeles OLLAMA_HOST=127.0.0.1:11434
RUN mkdir -p /modeles && (ollama serve & sleep 6 && ollama pull gemma2:2b) && chmod -R a+rwX /modeles

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
# Hugging Face lance le conteneur avec un autre utilisateur : les dossiers doivent rester accessibles en écriture.
RUN mkdir -p /app/documents && chmod -R a+rwX /app /modeles && chmod +x /app/demarrer.sh

ENV PORT=7860 OLLAMA_URL=http://127.0.0.1:11434 OLLAMA_MODELE=gemma2:2b OLLAMA_CONTEXTE=8192 HOME=/tmp
EXPOSE 7860
ENTRYPOINT ["/app/demarrer.sh"]
