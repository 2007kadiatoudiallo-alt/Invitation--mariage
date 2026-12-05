/* ===== À PERSONNALISER : modifiez uniquement ce bloc ===== */
const CONFIG = {
  date: "2026-12-27T16:00:00",                 // date et heure de la cérémonie
  dateTexte: "dimanche 27 décembre 2026",
  dateAffiche: "27 · 12 · 2026",
  lieu: "Grand Mbao · Sénégal",
  whatsapp: "221770000000",                    // numéro WhatsApp qui reçoit les réponses (sans +)
  lien: "https://claude.ai/artifact/N4yFdb9x9t57G7dxkV4o4L"   // lien de l’invitation à partager
};
const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (id) => document.getElementById(id);
$("dateTxt").textContent = CONFIG.dateAffiche;
$("lieuTxt").textContent = CONFIG.lieu;

/* --- Étincelles et fleurs à différentes profondeurs (effet 3D) --- */
const SYMBOLES = ["✦", "✧", "❀", "✿", "✦", "·"];
for(let i = 0; i < 26; i++){
  const s = document.createElement("span");
  s.className = "spark";
  s.textContent = SYMBOLES[i % SYMBOLES.length];
  s.style.cssText = `left:${3 + Math.random()*92}%;top:${3 + Math.random()*92}%;font-size:${10 + Math.random()*18}px;` +
    `--z:${Math.round(-50 + Math.random()*140)}px;--t:${3 + Math.random()*4}s;animation-delay:${-Math.random()*5}s`;
  $("carte").appendChild(s);
}

/* --- Inclinaison de la carte : souris, doigt ou gyroscope du téléphone --- */
function incline(x, y){   // x et y entre -0.5 et 0.5
  $("scene").style.setProperty("--ry", (x * 16) + "deg");
  $("scene").style.setProperty("--rx", (-y * 12) + "deg");
}
if(!calme){
  addEventListener("pointermove", e => incline(e.clientX / innerWidth - .5, e.clientY / innerHeight - .5));
  addEventListener("deviceorientation", e => {
    if(e.gamma == null) return;
    incline(Math.max(-1, Math.min(1, e.gamma / 30)) / 2, Math.max(-1, Math.min(1, (e.beta - 45) / 30)) / 2);
  });
}

/* --- Apparition 3D au défilement --- */
const io = new IntersectionObserver(es => es.forEach(e => {
  if(e.isIntersecting){ e.target.classList.add("vu"); io.unobserve(e.target); }
}), { threshold: .15 });
document.querySelectorAll("section .etiq, section h2, .phrase, .orn, .compte, .etape, .rsvp, section p:not(.etiq):not(.phrase), section .btn").forEach((el, i) => {
  el.classList.add("rev");
  el.style.setProperty("--d", (i % 4) * .1 + "s");
  io.observe(el);
});

/* --- Compte à rebours : un chiffre se retourne seulement quand il change --- */
const unites = ["jours", "heures", "minutes", "secondes"];
$("compte").innerHTML = unites.map(u => `<div class="bloc"><b>0</b><span>${u}</span></div>`).join("");
const chiffres = $("compte").querySelectorAll("b");
function majCompte(){
  let reste = Math.max(0, new Date(CONFIG.date) - new Date());
  const v = [Math.floor(reste / 864e5), Math.floor(reste % 864e5 / 36e5), Math.floor(reste % 36e5 / 6e4), Math.floor(reste % 6e4 / 1e3)];
  v.forEach((n, i) => {
    if(chiffres[i].textContent != n){
      chiffres[i].textContent = n;
      chiffres[i].classList.remove("flip"); void chiffres[i].offsetWidth; chiffres[i].classList.add("flip");
    }
  });
}
majCompte(); setInterval(majCompte, 1000);

/* --- Musique : ton fichier mp3, placé dans le même dossier que index.html ---
   Il doit s'appeler musique.mp3 (ou change le nom ci-dessous). */
const audio = new Audio("musique.mp3");
audio.loop = true;        // la musique tourne en boucle
audio.volume = 0.8;
let actif = false, coupe = false;

function lancerMusique(){
  if(actif) return;
  audio.play();
  actif = true;
  $("son").classList.add("on");   // affiche le bouton ♪
}
$("son").addEventListener("click", () => {   // couper / remettre le son
  coupe = !coupe;
  audio.muted = coupe;
  $("son").classList.toggle("mute", coupe);
});

/* Bouton « Découvrir » : lance la musique (un clic est obligatoire sur téléphone), active le gyroscope et descend */
$("ouvrir").addEventListener("click", () => {
  lancerMusique();
  try{ if(window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission) DeviceOrientationEvent.requestPermission(); }catch(e){}
  $("suite").scrollIntoView({ behavior: calme ? "auto" : "smooth" });
});

/* --- Pluie d’étincelles au clic --- */
function jaillir(x, y){
  if(calme) return;
  for(let i = 0; i < 26; i++){
    const s = document.createElement("span");
    s.className = "jet"; s.textContent = ["✦", "❀", "✧", "✿"][i % 4];
    s.style.cssText = `left:${x}px;top:${y}px;--x:${(Math.random()-.5)*320}px;--y:${-80 - Math.random()*260}px;--r:${Math.random()*360}deg;font-size:${12 + Math.random()*16}px`;
    document.body.appendChild(s); setTimeout(() => s.remove(), 1500);
  }
}

/* --- Réponse : prépare un message WhatsApp (rien n’est envoyé sans clic de l’invité) --- */
$("envoyer").addEventListener("click", e => {
  const nom = $("nom").value.trim();
  if(!nom){ $("nom").focus(); return; }
  const msg = `Bonjour, c’est ${nom}. Je ${$("rep").value} au mariage de M. et Mme Diallo (${$("nb").value} personne(s)).`;
  $("merci").style.display = "block";
  const r = e.currentTarget.getBoundingClientRect(); jaillir(r.left + r.width / 2, r.top);
  window.open("https://wa.me/" + CONFIG.whatsapp + "?text=" + encodeURIComponent(msg), "_blank");
});

/* --- Partage de l’invitation sur WhatsApp --- */
$("partager").addEventListener("click", () => {
  const texte = `Vous êtes invité(e) au mariage de M. et Mme Diallo, le ${CONFIG.dateTexte} à Grand Mbao. Voici votre invitation :`;
  window.open("https://wa.me/?text=" + encodeURIComponent(texte + " " + CONFIG.lien), "_blank");
});