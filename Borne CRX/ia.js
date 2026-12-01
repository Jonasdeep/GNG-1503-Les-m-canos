// Fournisseur d'IA : Ollama, exécuté localement. Les questions ne quittent pas l'ordinateur.
// Réglages dans .env : OLLAMA_URL, OLLAMA_MODELE, OLLAMA_CONTEXTE.

const URL_OLLAMA = (process.env.OLLAMA_URL || "http://localhost:11434").replace(/\/+$/, "");
const MODELE = process.env.OLLAMA_MODELE || "gemma2:2b";
// Les consignes et la base dépassent la fenêtre par défaut d'Ollama : sans ce réglage, elles seraient tronquées.
export const CONTEXTE = Number(process.env.OLLAMA_CONTEXTE || 8192);

export const iaConfiguree = true;

/**
 * Réponse courte, d'un seul bloc (sans diffusion) : sert au tri « liée à l'Université d'Ottawa ou non ».
 * Mêmes consignes et même fenêtre que repondre() : Ollama garde le modèle chargé et réutilise son cache.
 */
export async function demander({ consignes, messages, signal, max = 4 }) {
  const rep = await fetch(`${URL_OLLAMA}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal,
    body: JSON.stringify({
      model: MODELE,
      stream: false,
      keep_alive: "30m",
      options: { num_ctx: CONTEXTE, temperature: 0, num_predict: max },
      messages: [{ role: "system", content: consignes }, ...messages]
    })
  });
  if (!rep.ok) throw new Error(`Ollama ${rep.status}`);
  return (await rep.json()).message?.content || "";
}

/**
 * consignes : les règles de la borne et la base d'informations (texte).
 * messages  : [{ role: "user" | "assistant", content: "..." }], le dernier vient de l'utilisateur.
 * signal    : AbortSignal, déclenché si la personne arrête la réponse.
 * surTexte  : à appeler avec chaque morceau de texte reçu de l'IA.
 */
export async function repondre({ consignes, messages, signal, surTexte }) {
  const rep = await fetch(`${URL_OLLAMA}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal,
    body: JSON.stringify({
      model: MODELE,
      stream: true,
      keep_alive: "30m",
      options: { num_ctx: CONTEXTE, temperature: 0.2 },
      messages: [{ role: "system", content: consignes }, ...messages]
    })
  });

  if (!rep.ok || !rep.body) {
    const erreur = new Error(`Ollama ${rep.status} : ${await rep.text().catch(() => "")}`);
    erreur.status = rep.status === 429 ? 429 : 502;
    throw erreur;
  }

  // Ollama renvoie une ligne JSON par morceau.
  const decodeur = new TextDecoder();
  let tampon = "";
  const traiter = (ligne) => {
    ligne = ligne.trim();
    if (!ligne) return;
    const donnees = JSON.parse(ligne);
    if (donnees.error) throw new Error(`Ollama : ${donnees.error}`);
    if (donnees.message?.content) surTexte(donnees.message.content);
  };

  for await (const morceau of rep.body) {
    tampon += decodeur.decode(morceau, { stream: true });
    let fin;
    while ((fin = tampon.indexOf("\n")) >= 0) {
      traiter(tampon.slice(0, fin));
      tampon = tampon.slice(fin + 1);
    }
  }
  traiter(tampon + decodeur.decode());
}
