// =====================================================================
//  LA PORTE ROUGE — mini-carte (version 07, 2 déc. 2026)
//  Petite carte du quartier en bas à droite pendant la partie :
//  le joueur au centre (flèche = direction du regard), nord en haut.
//  Appelée par le jeu : window.__minimap(() => G) juste après la création de G.
//  Choix pour le protocole : la porte rouge n'est PAS indiquée, et la cathédrale
//  est dessinée comme les autres bâtiments (MONTRER_CATHEDRALE = false).
//  Tout est en try/catch : si la carte plante, le jeu continue.
// =====================================================================
(function () {
  const TAILLE = 220;              // diamètre de la carte à l'écran (px)
  const RAYON_M = 90;              // mètres visibles du centre au bord
  const PX_M = 3;                  // résolution du fond pré-dessiné (px par mètre)
  const MONTRER_CATHEDRALE = false;

  let cv = null, g = null, fond = null, emprise = null, raf = 0, getG = null, monde = null;

  function creerCanevas() {
    if (cv) return;
    const st = document.createElement('style');
    st.textContent =
      '#minimap{position:fixed;right:22px;bottom:22px;width:' + TAILLE + 'px;height:' + TAILLE + 'px;border-radius:50%;' +
      'z-index:4;pointer-events:none;box-shadow:0 4px 18px rgba(0,0,0,.55);border:2px solid rgba(241,237,228,.75);' +
      'opacity:0;transition:opacity 1.5s;background:#e9e5dc}#minimap.on{opacity:.92}';
    document.head.appendChild(st);
    cv = document.createElement('canvas');
    cv.id = 'minimap';
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = cv.height = Math.round(TAILLE * dpr);
    document.body.appendChild(cv);
    g = cv.getContext('2d');
  }

  // fond : tous les bâtiments du quartier (+ les blocs ajoutés en B/C), dessinés une fois
  function dessinerFond(world) {
    const D = window.QUARTIER;
    const [minX, minN, maxX, maxN] = D.emprise;
    emprise = { minX, minN, maxX, maxN };
    fond = document.createElement('canvas');
    fond.width = Math.ceil((maxX - minX) * PX_M);
    fond.height = Math.ceil((maxN - minN) * PX_M);
    const f = fond.getContext('2d');
    const P = ([x, n]) => [(x - minX) * PX_M, (maxN - n) * PX_M];
    const poly = b => { f.beginPath(); b.o.forEach((p, i) => { const [a, c] = P(p); i ? f.lineTo(a, c) : f.moveTo(a, c); }); f.closePath(); f.fill(); f.stroke(); };
    f.fillStyle = '#e9e5dc'; f.fillRect(0, 0, fond.width, fond.height);
    f.lineJoin = 'round'; f.lineWidth = 1; f.strokeStyle = '#b3ac9e';
    f.fillStyle = '#c9c3b6';
    D.batiments.forEach(poly);
    if (MONTRER_CATHEDRALE) { f.fillStyle = '#8f8778'; D.batiments.filter(b => b.k === 'cathedral').forEach(poly); }
    const infill = (world && world.bats || []).filter(b => b.k === 'infill');
    f.fillStyle = '#c9c3b6'; infill.forEach(poly);
  }

  function dessiner() {
    raf = requestAnimationFrame(dessiner);
    try {
      const G = getG && getG();
      if (!G || G.ending) { cv.classList.remove('on'); if (!G) stop(); return; }
      if (G.world !== monde) { monde = G.world; dessinerFond(monde); }
      if (G.t > 2) cv.classList.add('on');
      const { x, z, yaw } = G.player, n = -z;
      const W = cv.width, s = W / (2 * RAYON_M);         // px écran par mètre
      g.save();
      g.clearRect(0, 0, W, W);
      g.beginPath(); g.arc(W / 2, W / 2, W / 2, 0, Math.PI * 2); g.clip();
      g.fillStyle = '#e9e5dc'; g.fillRect(0, 0, W, W);
      // morceau du fond centré sur le joueur
      const fx = (x - emprise.minX) * PX_M, fy = (emprise.maxN - n) * PX_M, r = RAYON_M * PX_M;
      g.imageSmoothingEnabled = true;
      g.drawImage(fond, fx - r, fy - r, 2 * r, 2 * r, 0, 0, W, W);
      // le joueur : flèche dans la direction du regard
      g.translate(W / 2, W / 2);
      g.rotate(-yaw);
      const k = W / 220;
      g.fillStyle = 'rgba(43,108,176,.18)';
      g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 34 * k, -Math.PI / 2 - 0.5, -Math.PI / 2 + 0.5); g.closePath(); g.fill();
      g.fillStyle = '#2b6cb0'; g.strokeStyle = '#fff'; g.lineWidth = 2 * k;
      g.beginPath(); g.moveTo(0, -11 * k); g.lineTo(7.5 * k, 8 * k); g.lineTo(0, 4 * k); g.lineTo(-7.5 * k, 8 * k); g.closePath();
      g.fill(); g.stroke();
      g.restore();
      // nord
      g.fillStyle = '#1f2528'; g.font = `600 ${Math.round(13 * W / 220)}px system-ui, sans-serif`; g.textAlign = 'center';
      g.fillText('N', W / 2, 17 * W / 220);
      // échelle : 25 m
      const L = 25 * s, y0 = W - 30 * W / 220;
      g.strokeStyle = '#1f2528'; g.lineWidth = 2 * W / 220;
      g.beginPath(); g.moveTo(W / 2 - L / 2, y0); g.lineTo(W / 2 + L / 2, y0); g.stroke();
      g.font = `${Math.round(10 * W / 220)}px system-ui, sans-serif`;
      g.fillText('25 m', W / 2, y0 - 5 * W / 220);
    } catch (e) { console.warn('[minimap]', e); stop(); }
  }

  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; if (cv) cv.classList.remove('on'); monde = null; }

  window.__minimap = function (getter) {
    try {
      if (!window.QUARTIER) return;
      creerCanevas();
      getG = getter; monde = null;
      if (!raf) raf = requestAnimationFrame(dessiner);
    } catch (e) { console.warn('[minimap]', e); }
  };
})();
