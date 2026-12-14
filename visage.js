// =====================================================================
//  LA PORTE ROUGE — visage du joueur (version 09, 2 déc. 2026)
//  Seulement pour le profil « Le joueur ».
//  1. Consentement : le joueur accepte (ou non) que la webcam observe son visage.
//  2. Pendant la partie : MediaPipe Face Landmarker (dans le navigateur) mesure
//     2 fois par seconde des mouvements du visage (0 à 100). AUCUNE image n'est gardée.
//  3. Fin : les mesures sont ajoutées à la partie (run.visage) ; compte rendu
//     des moments où le visage change nettement, visible en mode chercheuse (#admin).
//  Ce sont des mouvements du visage, pas des émotions.
//  Tout est en try/catch : si la caméra ou MediaPipe échoue, le jeu continue.
// =====================================================================
(function () {
  const MP = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
  const MODELE = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
  const PAS = 0.5;   // secondes entre deux mesures
  const avg = (b, a, c) => ((b[a] || 0) + (b[c] || 0)) / 2;
  // [clé, calcul à partir des blendshapes, description, utilisé pour repérer les moments]
  const CH = [
    ['sourcils_leves', b => Math.max(b.browInnerUp || 0, avg(b, 'browOuterUpLeft', 'browOuterUpRight')), 'sourcils levés', true],
    ['sourcils_fronces', b => avg(b, 'browDownLeft', 'browDownRight'), 'sourcils froncés', true],
    ['yeux_grands', b => avg(b, 'eyeWideLeft', 'eyeWideRight'), 'yeux grands ouverts', true],
    ['yeux_plisses', b => avg(b, 'eyeSquintLeft', 'eyeSquintRight'), 'yeux plissés', true],
    ['bouche_ouverte', b => b.jawOpen || 0, 'bouche ouverte', true],
    ['sourire', b => avg(b, 'mouthSmileLeft', 'mouthSmileRight'), 'sourire', true],
    ['coins_bas', b => avg(b, 'mouthFrownLeft', 'mouthFrownRight'), 'coins de la bouche vers le bas', true],
    ['levres_pincees', b => avg(b, 'mouthPressLeft', 'mouthPressRight'), 'lèvres pincées', true],
    ['moue', b => b.mouthPucker || 0, 'lèvres en avant (moue)', true],
    ['nez_plisse', b => avg(b, 'noseSneerLeft', 'noseSneerRight'), 'nez plissé', true],
    ['joues_remontees', b => avg(b, 'cheekSquintLeft', 'cheekSquintRight'), 'joues remontées', true],
    ['clignement', b => avg(b, 'eyeBlinkLeft', 'eyeBlinkRight'), 'yeux fermés / clignement', false],
  ];
  const EVT = {
    depart: 'le départ', porte_visible: 'l\'apparition de la porte rouge', chat_vu: 'l\'apparition du chat',
    chat_reapparait: 'le retour du chat', musicien_entendu: 'les premières notes du musicien', musicien_vu: 'l\'apparition du musicien',
    cloches: 'les cloches', seuil: 'l\'arrivée devant la porte',
  };
  // pistes de lecture (prudentes) selon les mouvements les plus forts
  function lecture(cles) {
    const has = k => cles.includes(k);
    if ((has('sourcils_leves') || has('yeux_grands')) && has('bouche_ouverte')) return 'Sourcils levés et bouche ouverte vont souvent avec la surprise.';
    if (has('sourire') || has('joues_remontees')) return 'Un sourire va souvent avec le plaisir, l\'amusement ou le soulagement.';
    if (has('sourcils_fronces') || has('yeux_plisses')) return 'Froncer les sourcils ou plisser les yeux va souvent avec la concentration, le doute ou la confusion.';
    if (has('sourcils_leves') || has('yeux_grands')) return 'Des sourcils levés vont souvent avec l\'étonnement ou une attention soudaine.';
    if (has('coins_bas') || has('levres_pincees')) return 'Les coins de la bouche vers le bas ou les lèvres pincées vont souvent avec la déception, l\'agacement ou la concentration.';
    if (has('nez_plisse')) return 'Un nez plissé va souvent avec la gêne ou le rejet.';
    if (has('moue')) return 'Une moue va souvent avec l\'hésitation.';
    if (has('bouche_ouverte')) return 'Une bouche qui s\'ouvre peut marquer la surprise ou simplement une respiration, un mot dit à voix haute.';
    return '';
  }
  const ADMIN = location.hash === '#admin';
  const V = { streams: [], accepte: false, stream: null, video: null, fl: null, flP: null, timer: 0, rows: [], getG: null, lastT: -1, debut: null, erreur: null };

  // ---------- styles ----------
  const st = document.createElement('style');
  st.textContent = `
#visage-ok{position:fixed;inset:0;z-index:15;display:none;align-items:center;justify-content:center;background:rgba(10,12,16,.86);padding:24px;box-sizing:border-box}
#visage-ok.on{display:flex}
#visage-ok .box{max-width:560px;background:#1b1e23;border:1px solid rgba(241,237,228,.18);border-radius:6px;padding:28px 30px;color:#f1ede4;line-height:1.55}
#visage-ok h2{font-family:Georgia,serif;font-weight:normal;margin:0 0 12px;font-size:26px}
#visage-ok p{margin:0 0 12px;color:#d9d4c9}
#visage-ok .row{display:flex;gap:12px;margin-top:18px;flex-wrap:wrap}
#visage-ok button{padding:10px 18px;border-radius:4px;border:1px solid rgba(241,237,228,.35);background:transparent;color:#f1ede4;font:inherit;cursor:pointer}
#visage-ok button.oui{background:#b3261e;border-color:#b3261e}
#visage-ok .msg{color:#a9a49a;font-size:14px;min-height:1.4em;margin-top:10px}
#visage-cam{position:fixed;left:16px;top:14px;z-index:4;font-size:12px;color:#fff;text-shadow:0 1px 4px #000;display:none;pointer-events:none}
#visage-cam.on{display:block}#visage-cam i{display:inline-block;width:8px;height:8px;border-radius:50%;background:#e53e3e;margin-right:6px}
#visage-rapport{position:fixed;inset:0;z-index:25;display:none;background:rgba(10,12,16,.9);overflow:auto;padding:24px;box-sizing:border-box}
#visage-rapport.on{display:block}
#visage-rapport .box{max-width:900px;margin:0 auto;background:#f4f1ea;color:#1f2528;border-radius:6px;padding:26px 30px;line-height:1.5}
#visage-rapport h2{font-family:Georgia,serif;font-weight:normal;margin:0 0 6px}
#visage-rapport .sub{color:#5b5650;margin-bottom:14px}
#visage-rapport .m{border-top:1px solid #d8d2c6;padding:10px 0}
#visage-rapport .m b{font-variant-numeric:tabular-nums}
#visage-rapport .note{font-size:13px;color:#6b655d;margin-top:14px}
#visage-rapport canvas{width:100%;height:auto;border:1px solid #d8d2c6;border-radius:4px;background:#fff;margin:6px 0 4px}
#visage-rapport .bt{display:flex;gap:10px;margin:12px 0}
#visage-rapport button,#visage-rapport select{padding:6px 12px;font:inherit;border:1px solid #b9b2a5;border-radius:4px;background:#fff;cursor:pointer}
`;
  document.head.appendChild(st);

  function el(html) { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; }
  let ok = null, cam = null, rap = null;
  function ensureDom() {
    if (ok) return;
    ok = el(`<div id="visage-ok"><div class="box">
      <h2>Ta caméra</h2>
      <p>Dans ce parcours, la webcam observe les mouvements de ton visage pendant la partie (sourire, sourcils, bouche…).</p>
      <p><b>Aucune photo ni vidéo n'est enregistrée.</b> Seuls des chiffres décrivant ces mouvements sont gardés sur cet ordinateur, pour un mémoire de recherche, avec ton parcours dans la ville.</p>
      <p>Tu peux refuser : le jeu se déroule exactement pareil.</p>
      <div class="row"><button class="oui" id="visage-oui">J'accepte</button><button id="visage-non">Jouer sans caméra</button></div>
      <div class="msg" id="visage-msg"></div></div></div>`);
    cam = el('<div id="visage-cam"><i></i>caméra</div>');
    rap = el('<div id="visage-rapport"></div>');
    document.body.append(ok, cam, rap);
  }

  // ---------- MediaPipe ----------
  function chargerModele() {
    if (V.flP) return V.flP;
    V.flP = (async () => {
      const vision = await import(MP + '/vision_bundle.mjs');
      const files = await vision.FilesetResolver.forVisionTasks(MP + '/wasm');
      V.fl = await vision.FaceLandmarker.createFromOptions(files, {
        baseOptions: { modelAssetPath: MODELE, delegate: 'CPU' },
        outputFaceBlendshapes: true, runningMode: 'VIDEO', numFaces: 1,
      });
      return V.fl;
    })().catch(e => { V.erreur = 'modèle : ' + (e && e.message || e); console.warn('[visage]', e); return null; });
    return V.flP;
  }

  // v20 : couper la caméra — tous les flux ouverts, même ceux d'une partie précédente
  function couper() {
    try {
      clearInterval(V.timer); V.timer = 0;
      V.streams.forEach(st => st.getTracks().forEach(t => t.stop())); V.streams = [];
      if (V.stream) V.stream.getTracks().forEach(t => t.stop());
      V.stream = null;
      if (V.video) { V.video.pause(); V.video.srcObject = null; V.video = null; }
      if (cam) cam.classList.remove('on');
    } catch (e) { console.warn('[visage]', e); }
  }
  window.addEventListener('pagehide', couper);

  // ---------- 1. consentement ----------
  function demander(suite) {
    try {
      ensureDom();
      ok.classList.add('on');
      const fin = () => { ok.classList.remove('on'); suite(); };
      document.getElementById('visage-non').onclick = () => { V.accepte = false; fin(); };
      document.getElementById('visage-oui').onclick = async () => {
        const msg = document.getElementById('visage-msg');
        msg.textContent = 'Ton navigateur va te demander l\'autorisation…';
        try {
          couper();                                                    // v20 : jamais deux caméras ouvertes
          V.stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480, facingMode: 'user' }, audio: false });
          V.streams.push(V.stream);
          V.video = document.createElement('video');
          V.video.muted = true; V.video.playsInline = true; V.video.srcObject = V.stream;
          await V.video.play();
          V.accepte = true;
          chargerModele();
          fin();
        } catch (e) {
          V.accepte = false; V.erreur = 'caméra : ' + (e && e.name || e);
          msg.textContent = 'La caméra n\'est pas disponible. Le jeu continue sans elle.';
          setTimeout(fin, 1600);
        }
      };
    } catch (e) { console.warn('[visage]', e); suite(); }
  }

  // ---------- 2. mesures pendant la partie ----------
  function start(getG) {
    try {
      V.rows = []; V.lastT = -1; V.getG = getG; V.debut = new Date().toISOString();
      if (!V.accepte || !V.video) return;
      ensureDom(); cam.classList.add('on');
      clearInterval(V.timer);
      V.timer = setInterval(mesurer, PAS * 1000);
    } catch (e) { console.warn('[visage]', e); }
  }
  function mesurer() {
    try {
      const G = V.getG && V.getG();
      if (!G) return;
      if (G.t === V.lastT || !V.fl || V.video.readyState < 2) return;
      V.lastT = G.t;
      const r = V.fl.detectForVideo(V.video, performance.now());
      const cats = r && r.faceBlendshapes && r.faceBlendshapes[0] && r.faceBlendshapes[0].categories;
      const row = [+G.t.toFixed(1), +G.player.x.toFixed(1), +(-G.player.z).toFixed(1), cats ? 1 : 0];
      if (cats) { const b = {}; cats.forEach(c => b[c.categoryName] = c.score); CH.forEach(c => row.push(Math.round(c[1](b) * 100))); }
      else CH.forEach(() => row.push(null));
      V.rows.push(row);
    } catch (e) { console.warn('[visage]', e); }
  }
  function stop() {
    clearInterval(V.timer); V.timer = 0;
    if (cam) cam.classList.remove('on');
    couper();                                                            // v20 : la caméra s'éteint à la fin de la partie
    const out = {
      accepte: V.accepte, debut: V.debut, pas_s: PAS, erreur: V.erreur,
      colonnes: ['t', 'x_est', 'y_nord', 'visage_detecte', ...CH.map(c => c[0])], mesures: V.rows,
    };
    V.accepte = false; V.rows = [];
    return out;
  }

  // ---------- 3. analyse : moments où le visage change nettement ----------
  function analyser(run, portal) {
    const vz = run.visage; if (!vz || !vz.mesures || !vz.mesures.length) return null;
    const M = vz.mesures, nC = CH.length, FEN = Math.round(10 / (vz.pas_s || PAS));
    const vus = M.filter(r => r[3]).length;
    const med = a => { const s = a.slice().sort((p, q) => p - q); return s.length ? s[Math.floor(s.length / 2)] : 0; };
    const score = M.map((r, i) => {
      if (!r[3]) return null;
      const prev = M.slice(Math.max(0, i - FEN), i).filter(q => q[3]);
      if (prev.length < 4) return null;
      const d = CH.map((c, k) => c[3] ? r[4 + k] - med(prev.map(q => q[4 + k])) : 0);
      return { i, t: r[0], d, s: Math.max(...d) };
    });
    const SEUIL = 25, moments = [];
    let actif = false;                                                  // une expression tenue = un seul moment
    score.forEach(p => {
      if (!p) return;
      if (actif) {
        if (p.s < SEUIL / 2) actif = false;
        else if (p.s > moments[moments.length - 1].s && p.t - moments[moments.length - 1].t < 3) moments[moments.length - 1] = p;
        return;
      }
      if (p.s >= SEUIL) { moments.push(p); actif = true; }
    });
    const ev = (run.events || []).slice().sort((p, q) => p.t - q.t);
    const fmt = t => `${Math.floor(t / 60)} min ${String(Math.floor(t % 60)).padStart(2, '0')} s`;
    const out = moments.map(p => {
      const r = M[p.i];
      const tr = CH.map((c, k) => [c[2], p.d[k], c[0]]).filter(x => x[1] >= 15).sort((a, b) => b[1] - a[1]).slice(0, 3);
      const traits = tr.map(x => [x[0], x[1]]), interp = lecture(tr.map(x => x[2]));
      const avant = ev.filter(e => e.t <= p.t && p.t - e.t <= 8 && e.type !== 'depart').pop();
      const apres = !avant && ev.find(e => e.t > p.t && e.t - p.t <= 3);
      const dPorte = portal ? Math.round(Math.hypot(r[1] - portal[0], r[2] - portal[1])) : null;
      let lien;
      if (avant) lien = `${(p.t - avant.t).toFixed(1).replace('.', ',')} s après ${EVT[avant.type] || avant.type}.`;
      else if (apres) lien = `juste avant ${EVT[apres.type] || apres.type} (${(apres.t - p.t).toFixed(1).replace('.', ',')} s plus tard).`;
      else lien = 'rien de particulier ne se passait dans le jeu : la réaction vient sans doute de ce que tu voyais (une rue, un bâtiment, une place, une impasse…).';
      return { t: p.t, quand: fmt(p.t), force: p.s, traits, interp, lien, dPorte, x: r[1], n: r[2] };
    });
    return { moments: out, vus, total: M.length, fmt, ev };
  }

  function dessinerFrise(cv, run, A) {
    const g = cv.getContext('2d'), M = run.visage.mesures, W = cv.width, H = cv.height, T = Math.max(run.duree_s || 1, M[M.length - 1][0]);
    const X = t => 40 + (W - 60) * t / T, Y = v => H - 30 - (H - 50) * v / 100;
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#e3ded4'; g.lineWidth = 1; g.fillStyle = '#6b655d'; g.font = '12px system-ui';
    for (let v = 0; v <= 100; v += 25) { g.beginPath(); g.moveTo(40, Y(v)); g.lineTo(W - 20, Y(v)); g.stroke(); g.fillText(v, 10, Y(v) + 4); }
    for (let t = 0; t <= T; t += 60) g.fillText(Math.round(t / 60) + ' min', X(t) - 12, H - 10);
    const cols = { sourcils_leves: '#2b6cb0', sourcils_fronces: '#6b46c1', bouche_ouverte: '#d69e2e', sourire: '#2f855a', yeux_grands: '#c05621' };
    Object.entries(cols).forEach(([k, col]) => {
      const j = CH.findIndex(c => c[0] === k) + 4;
      g.strokeStyle = col; g.lineWidth = 1.6; g.beginPath(); let on = false;
      M.forEach(r => { if (r[j] == null) { on = false; return; } const x = X(r[0]), y = Y(r[j]); on ? g.lineTo(x, y) : g.moveTo(x, y); on = true; });
      g.stroke();
    });
    g.fillStyle = 'rgba(31,37,40,.08)';
    M.forEach((r, i) => { if (!r[3]) g.fillRect(X(r[0]), 10, Math.max(1, X(r[0] + PAS) - X(r[0])), H - 40); });
    A.ev.forEach(e => { if (!EVT[e.type]) return; g.strokeStyle = '#b3261e'; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(X(e.t), 10); g.lineTo(X(e.t), H - 30); g.stroke(); g.setLineDash([]); });
    A.moments.forEach(m => { g.fillStyle = '#1f2528'; g.beginPath(); g.arc(X(m.t), 16, 5, 0, 7); g.fill(); });
    return Object.entries(cols).map(([k, col]) => `<span style="color:${col}">■</span> ${CH.find(c => c[0] === k)[2]}`).join(' &nbsp; ');
  }

  function dessinerCarte(cv, run, A, portal) {
    const g = cv.getContext('2d'), D = window.QUARTIER, W = cv.width, H = cv.height;
    const tr = (run.trace || []).map(r => [r[1], r[2]]), pts = tr.concat(A.moments.map(m => [m.x, m.n]));
    if (portal) pts.push(portal);
    if (!pts.length) return;
    let x0 = Math.min(...pts.map(p => p[0])) - 30, x1 = Math.max(...pts.map(p => p[0])) + 30;
    let y0 = Math.min(...pts.map(p => p[1])) - 30, y1 = Math.max(...pts.map(p => p[1])) + 30;
    const sc = Math.min(W / (x1 - x0), H / (y1 - y0)), ox = (W - (x1 - x0) * sc) / 2, oy = (H - (y1 - y0) * sc) / 2;
    const P = ([x, n]) => [ox + (x - x0) * sc, H - (oy + (n - y0) * sc)];
    g.fillStyle = '#e9e5dc'; g.fillRect(0, 0, W, H);
    if (D) { g.fillStyle = '#c9c3b6'; D.batiments.forEach(b => { g.beginPath(); b.o.forEach((p, i) => { const [a, c] = P(p); i ? g.lineTo(a, c) : g.moveTo(a, c); }); g.closePath(); g.fill(); }); }
    g.strokeStyle = '#2b6cb0'; g.lineWidth = 4; g.lineJoin = g.lineCap = 'round';
    g.beginPath(); tr.forEach((p, i) => { const [a, c] = P(p); i ? g.lineTo(a, c) : g.moveTo(a, c); }); g.stroke();
    if (tr.length) { const [a, c] = P(tr[0]); g.fillStyle = '#2b6cb0'; g.beginPath(); g.arc(a, c, 9, 0, 7); g.fill(); g.fillStyle = '#1f2528'; g.font = '600 20px system-ui'; g.fillText('départ', a + 13, c + 6); }
    if (portal) { const [a, c] = P(portal); g.fillStyle = '#b3261e'; g.fillRect(a - 9, c - 9, 18, 18); }
    A.moments.forEach((m, k) => {
      const [a, c] = P([m.x, m.n]);
      g.fillStyle = '#1f2528'; g.beginPath(); g.arc(a, c, 15, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.font = '700 18px system-ui'; g.textAlign = 'center'; g.fillText(k + 1, a, c + 6); g.textAlign = 'left';
    });
  }

  function rapport(run, portal) {
    try {
      ensureDom();
      const runs = (() => { try { return JSON.parse(localStorage.getItem('porte-rouge:runs') || '[]'); } catch { return []; } })().filter(r => r.visage);
      if (!run) run = runs[runs.length - 1];
      if (!run) { rap.innerHTML = '<div class="box"><h2>Compte rendu du visage</h2><p>Aucune partie « Le joueur » avec caméra n\'est enregistrée dans ce navigateur.</p><div class="bt"><button id="vr-x">Fermer</button></div></div>'; rap.classList.add('on'); document.getElementById('vr-x').onclick = () => rap.classList.remove('on'); return; }
      portal = portal || window.__portePortal || null;
      const A = analyser(run, portal);
      const choix = runs.length > 1 ? `<select id="vr-sel">${runs.map((r, i) => `<option value="${i}" ${r.id === run.id ? 'selected' : ''}>${(r.date || '').slice(0, 16).replace('T', ' ')} · ${r.prenom || ''}</option>`).join('')}</select>` : '';
      let h = `<div class="box"><h2>Tes expressions pendant la partie</h2>
        <div class="sub">${run.prenom || ''} · ${(run.date || '').slice(0, 16).replace('T', ' ')} · ${run.trouvee ? 'porte trouvée' : 'porte non trouvée'} · ${A ? A.fmt(run.duree_s || 0) : ''}</div>
        <div class="bt">${choix}<button id="vr-copie">Copier le texte</button><button id="vr-x">Fermer</button></div>`;
      if (!run.visage.accepte || !A) {
        h += `<p>${run.visage.accepte ? 'Aucune mesure enregistrée.' : 'Le joueur a joué sans caméra.'}${run.visage.erreur ? ' (' + run.visage.erreur + ')' : ''}</p>`;
      } else {
        const pc = Math.round(100 * A.vus / A.total);
        h += `<p>Visage détecté pendant ${pc} % de la partie (${A.total} mesures, une toutes les ${String(run.visage.pas_s).replace('.', ',')} s). <b>${A.moments.length} moment(s)</b> où ton visage change nettement par rapport aux 10 secondes d'avant.</p>
          <canvas id="vr-frise" width="1680" height="380"></canvas><div style="font-size:13px" id="vr-leg"></div>
          <div style="font-size:12px;color:#6b655d">Points noirs = moments repérés · traits rouges = événements du jeu · zones grises = visage non détecté.</div>`;
        if (!A.moments.length) h += '<p class="m">Pas de changement net : ton visage est resté plutôt stable pendant toute la partie.</p>';
        else h += `<h3 style="font-family:Georgia,serif;font-weight:normal;margin:16px 0 4px">Où ?</h3><canvas id="vr-carte" width="1200" height="760"></canvas>
          <div style="font-size:12px;color:#6b655d">Trait bleu = ton chemin · carré rouge = la porte · cercles numérotés = les moments ci-dessous.</div>`;
        A.moments.forEach((m, k) => {
          h += `<div class="m"><b>${k + 1}. ${m.quand}</b> — ${m.traits.map(([n, d]) => `${n} (+${d})`).join(', ') || 'changement général'}.<br>
            <b>Ce qui se passait :</b> ${m.lien}${m.dPorte != null ? ` Tu étais à ${m.dPorte} m de la porte rouge.` : ''}<br>
            ${m.interp ? `<b>Piste de lecture :</b> ${m.interp}` : ''}</div>`;
        });
        h += `<p class="note">Ce compte rendu est calculé automatiquement à partir des mouvements de ton visage (de 0 à 100). Il ne lit pas tes émotions : un même mouvement peut vouloir dire des choses différentes, et toi seul·e sais ce que tu as ressenti. À croiser avec les réponses du questionnaire${run.reponses && run.reponses.mot ? ` (mot au seuil : « ${run.reponses.mot} »)` : ''} et, si possible, avec un entretien.</p>`;
      }
      h += '</div>';
      rap.innerHTML = h; rap.classList.add('on');
      if (A && run.visage.accepte) { document.getElementById('vr-leg').innerHTML = dessinerFrise(document.getElementById('vr-frise'), run, A); const cc = document.getElementById('vr-carte'); if (cc) dessinerCarte(cc, run, A, portal); }
      document.getElementById('vr-x').onclick = () => rap.classList.remove('on');
      const sel = document.getElementById('vr-sel'); if (sel) sel.onchange = () => rapport(runs[+sel.value], portal);
      document.getElementById('vr-copie').onclick = () => navigator.clipboard?.writeText(rap.querySelector('.box').innerText);
    } catch (e) { console.warn('[visage]', e); }
  }

  // bouton dans le panneau chercheuse
  if (ADMIN) {
    const add = () => {
      const adm = document.getElementById('admin'); if (!adm) return;
      const b = document.createElement('button'); b.textContent = 'Compte rendu visage (profil joueur)';
      b.onclick = () => rapport(null);
      const info = document.getElementById('adm-info'); adm.insertBefore(b, info);
    };
    document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', add) : add();
  }

  window.__visage = { demander, start, stop, rapport, couper, get actif() { return V.accepte; } };
})();
