/* ==========================================================================
   Book of Life / Life OS - Cover Page (Executive Index & System Compass)
   Operating Philosophy: [simple] → [visible] → [next step] → [done]
   ========================================================================== */

let editingTopicAuditId = null;
let compassUndoState = null;
let compassToastTimer = null;

function getCompassLens() {
  try {
    return localStorage.getItem('BOL_COMPASS_LENS') || 'visible';
  } catch (e) {
    return 'visible';
  }
}

function setCompassLens(lens) {
  try {
    localStorage.setItem('BOL_COMPASS_LENS', lens);
  } catch (e) {}
  renderCoverHubPage();
}
window.setCompassLens = setCompassLens;

function isCompassFwOpen() {
  try {
    const raw = localStorage.getItem('BOL_COMPASS_FW_OPEN');
    return raw === null ? true : raw === 'true';
  } catch (e) {
    return true;
  }
}

function toggleCompassFramework() {
  const next = !isCompassFwOpen();
  try {
    localStorage.setItem('BOL_COMPASS_FW_OPEN', String(next));
  } catch (e) {}
  renderCoverHubPage();
}
window.toggleCompassFramework = toggleCompassFramework;

const COMPASS_PILLARS = [
  { k: 'M', n: 'Move', c: ['10k steps', 'Close rings', 'Calorie deficit', 'Cardio', 'Yoga', 'Weights'] },
  { k: 'A', n: 'Aesthetic', c: ['Skincare', 'Signature outfits', 'Hair health', 'Footcare', 'Makeup'] },
  { k: 'R', n: 'Reflect', c: ['Meditate', 'Journal', 'Me time'] },
  { k: 'G', n: 'Grow', c: ['Hobbies', 'Learning'] },
  { k: 'O', n: 'Organize', c: ['Home projects', 'Finances', 'Travel', 'Everyday chores'] }
];

const COMPASS_MAIL_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 8l9 6 9-6"/></svg>';

function getCompassAvatarSvg(presetId = 'img-renewed', width = 68, height = 74) {
  const pid = presetId || 'img-renewed';
  if (pid.startsWith('img-')) {
    const map = {
      'img-renewed': 'img/avatars/avatar-renewed.jpg',
      'img-ghibli': 'img/avatars/avatar-ghibli.jpg',
      'img-rubberhose': 'img/avatars/avatar-rubberhose.jpg',
      'img-kawaii': 'img/avatars/avatar-kawaii.jpg',
      'img-y2k': 'img/avatars/avatar-y2k.jpg'
    };
    const src = map[pid] || 'img/avatars/avatar-renewed.jpg';
    return `<img src="${src}" alt="Compass Avatar" style="width:${width}px;height:${height}px;border-radius:18px;object-fit:cover;">`;
  }

  if (pid === 'ghibli-anime' || pid === 'ghibli' || pid === 'lofi') {
    return `
      <svg width="${width}" height="${height}" viewBox="0 0 104 112" role="img" aria-label="Studio Ghibli / Lofi Anime Avatar" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="ghSkin" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#E2A67B"/>
            <stop offset="60%" stop-color="#D49163"/>
            <stop offset="100%" stop-color="#BA774B"/>
          </linearGradient>
          <linearGradient id="ghNeck" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#C58053"/>
            <stop offset="100%" stop-color="#A7673C"/>
          </linearGradient>
          <linearGradient id="ghHair" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#241829"/>
            <stop offset="50%" stop-color="#160E1A"/>
            <stop offset="100%" stop-color="#0E0812"/>
          </linearGradient>
          <linearGradient id="ghDarkEye" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#100814"/>
            <stop offset="60%" stop-color="#1F1126"/>
            <stop offset="100%" stop-color="#2D1936"/>
          </linearGradient>
          <linearGradient id="ghSweater" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#7C3AED"/>
            <stop offset="100%" stop-color="#5B21B6"/>
          </linearGradient>
          <radialGradient id="ghAmbient" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#8B5CF6" stop-opacity="0.22"/>
            <stop offset="70%" stop-color="#8B5CF6" stop-opacity="0.08"/>
            <stop offset="100%" stop-color="#8B5CF6" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <circle cx="52" cy="54" r="48" fill="url(#ghAmbient)"/>
        <path d="M 20 42 C 16 66 20 84 32 88 C 36 88 38 82 36 76 C 30 62 28 48 30 40 Z" fill="url(#ghHair)"/>
        <path d="M 84 42 C 88 66 84 84 72 88 C 68 88 66 82 68 76 C 74 62 76 48 74 40 Z" fill="url(#ghHair)"/>
        <ellipse cx="52" cy="42" rx="35" ry="34" fill="url(#ghHair)"/>
        <path d="M 23 112 C 23 88 35 83 52 83 C 69 83 81 88 81 112 Z" fill="url(#ghSweater)"/>
        <rect x="35" y="73" width="34" height="15" rx="6" fill="#8B5CF6" stroke="#6D28D9" stroke-width="1.2"/>
        <line x1="42" y1="74" x2="42" y2="87" stroke="#7C3AED" stroke-width="1" opacity="0.6"/>
        <line x1="48" y1="74" x2="48" y2="87" stroke="#7C3AED" stroke-width="1" opacity="0.6"/>
        <line x1="54" y1="74" x2="54" y2="87" stroke="#7C3AED" stroke-width="1" opacity="0.6"/>
        <line x1="60" y1="74" x2="60" y2="87" stroke="#7C3AED" stroke-width="1" opacity="0.6"/>
        <rect x="44" y="65" width="16" height="14" rx="4" fill="url(#ghNeck)"/>
        <path d="M 33 40 C 33 62 38 74 52 74 C 66 74 71 62 71 40 C 71 24 66 18 52 18 C 38 18 33 24 33 40 Z" fill="url(#ghSkin)"/>
        <ellipse cx="52" cy="51" rx="16" ry="4" fill="#D65D7A" opacity="0.22"/>
        <circle cx="36" cy="51" r="5" fill="#E26D8A" opacity="0.32"/>
        <circle cx="68" cy="51" r="5" fill="#E26D8A" opacity="0.32"/>
        <path d="M 36 34.5 Q 42 31.5 47 33.5" fill="none" stroke="#24172B" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M 57 33.5 Q 62 31.5 68 34.5" fill="none" stroke="#24172B" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M 37.5 38.5 Q 42 36.8 46.5 38.5" fill="none" stroke="#9E5D3A" stroke-width="1.2" stroke-linecap="round" opacity="0.75"/>
        <path d="M 57.5 38.5 Q 62 36.8 66.5 38.5" fill="none" stroke="#9E5D3A" stroke-width="1.2" stroke-linecap="round" opacity="0.75"/>
        <ellipse cx="42" cy="44" rx="5" ry="4.5" fill="#FDFBF9"/>
        <ellipse cx="42.5" cy="44" rx="4.2" ry="4.5" fill="url(#ghDarkEye)"/>
        <circle cx="42.5" cy="44.2" r="2.2" fill="#0A040E"/>
        <circle cx="43.8" cy="42.2" r="1.3" fill="#FFFFFF"/>
        <circle cx="41.2" cy="45.8" r="0.65" fill="#FFFFFF" opacity="0.9"/>
        <path d="M 36 43.5 Q 42 39 48 42.5" fill="none" stroke="#160C1B" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M 47.8 42.5 L 49.8 41.2" stroke="#160C1B" stroke-width="2" stroke-linecap="round"/>
        <path d="M 39 47.5 Q 42.5 48.5 46 47.5" fill="none" stroke="#7A4225" stroke-width="1.1" stroke-linecap="round" opacity="0.5"/>
        <ellipse cx="62" cy="44" rx="5" ry="4.5" fill="#FDFBF9"/>
        <ellipse cx="61.5" cy="44" rx="4.2" ry="4.5" fill="url(#ghDarkEye)"/>
        <circle cx="61.5" cy="44.2" r="2.2" fill="#0A040E"/>
        <circle cx="62.8" cy="42.2" r="1.3" fill="#FFFFFF"/>
        <circle cx="60.2" cy="45.8" r="0.65" fill="#FFFFFF" opacity="0.9"/>
        <path d="M 56 42.5 Q 62 39 68 43.5" fill="none" stroke="#160C1B" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M 68 43.5 L 70 42.2" stroke="#160C1B" stroke-width="2" stroke-linecap="round"/>
        <path d="M 58 47.5 Q 61.5 48.5 65 47.5" fill="none" stroke="#7A4225" stroke-width="1.1" stroke-linecap="round" opacity="0.5"/>
        <path d="M 51 47 Q 53 50.5 50.5 51.5" fill="none" stroke="#9C5934" stroke-width="1.7" stroke-linecap="round"/>
        <path d="M 45 59.5 Q 52 64.5 59 59.5" fill="none" stroke="#BE185D" stroke-width="2.4" stroke-linecap="round"/>
        <ellipse cx="52" cy="61.5" rx="3.2" ry="1.1" fill="#FDA4AF" opacity="0.75"/>
        <path d="M 28 32 C 32 20 44 16 52 16 C 60 16 72 20 76 32 C 72 26 62 24 52 24 C 42 24 32 26 28 32 Z" fill="url(#ghHair)"/>
        <path d="M 33 26 C 40 23 50 23 58 26" fill="none" stroke="#483353" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M 31 34 C 36 41 40 48 39 52" fill="none" stroke="#241829" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M 73 34 C 68 41 64 48 65 52" fill="none" stroke="#241829" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M 23 44 C 21 16 40 8 52 8 C 64 8 83 16 81 44" fill="none" stroke="#A78BFA" stroke-width="5" stroke-linecap="round"/>
        <path d="M 33 18 C 41 12 50 11 60 13" fill="none" stroke="#DDD6FE" stroke-width="1.8" stroke-linecap="round" opacity="0.8"/>
        <rect x="18" y="37" width="11" height="23" rx="5.5" fill="#7C3AED" stroke="#EDE9FE" stroke-width="1.5"/>
        <rect x="25" y="41" width="3" height="15" rx="1.5" fill="#C4B5FD" opacity="0.9"/>
        <rect x="75" y="37" width="11" height="23" rx="5.5" fill="#7C3AED" stroke="#EDE9FE" stroke-width="1.5"/>
        <rect x="76" y="41" width="3" height="15" rx="1.5" fill="#C4B5FD" opacity="0.9"/>
      </svg>`;
  }
  if (pid === 'headphones-bob' || pid === 'headphones') {
    return `
      <svg width="${width}" height="${height}" viewBox="0 0 104 112" role="img" aria-label="Headphones with Bob Hair" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="hbHair" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#231B2B"/>
            <stop offset="60%" stop-color="#140E1B"/>
            <stop offset="100%" stop-color="#0E0914"/>
          </linearGradient>
          <linearGradient id="hbSkin" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#F2C9A5"/>
            <stop offset="100%" stop-color="#DF9E71"/>
          </linearGradient>
          <linearGradient id="hbSweater" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#7C3AED"/>
            <stop offset="100%" stop-color="#5B21B6"/>
          </linearGradient>
          <linearGradient id="hbLip" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#E75480"/>
            <stop offset="100%" stop-color="#BE185D"/>
          </linearGradient>
          <filter id="hbGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#7C3AED" flood-opacity="0.18"/>
          </filter>
        </defs>
        <!-- Soft violet ambient halo -->
        <circle cx="52" cy="54" r="46" fill="#8B5CF6" opacity="0.12"/>

        <!-- Sleek Bob Silhouette (Back and chin-length curves) -->
        <path d="M 22 42 C 18 64 21 82 32 86 C 36 87 38 82 36 76 C 31 62 30 46 32 40 Z" fill="url(#hbHair)"/>
        <path d="M 82 42 C 86 64 83 82 72 86 C 68 87 66 82 68 76 C 73 62 74 46 72 40 Z" fill="url(#hbHair)"/>
        <ellipse cx="52" cy="42" rx="35" ry="34" fill="url(#hbHair)"/>

        <!-- Cozy Violet Turtleneck Sweater -->
        <path d="M 23 112 C 23 88 35 83 52 83 C 69 83 81 88 81 112 Z" fill="url(#hbSweater)" filter="url(#hbGlow)"/>
        <rect x="35" y="74" width="34" height="15" rx="6" fill="#8B5CF6" stroke="#6D28D9" stroke-width="1.2"/>
        <line x1="42" y1="75" x2="42" y2="88" stroke="#7C3AED" stroke-width="1" opacity="0.6"/>
        <line x1="48" y1="75" x2="48" y2="88" stroke="#7C3AED" stroke-width="1" opacity="0.6"/>
        <line x1="54" y1="75" x2="54" y2="88" stroke="#7C3AED" stroke-width="1" opacity="0.6"/>
        <line x1="60" y1="75" x2="60" y2="88" stroke="#7C3AED" stroke-width="1" opacity="0.6"/>

        <!-- Neck -->
        <rect x="44" y="66" width="16" height="14" rx="4" fill="url(#hbSkin)"/>

        <!-- Face / Jawline -->
        <path d="M 33 40 C 33 62 38 74 52 74 C 66 74 71 62 71 40 C 71 24 66 18 52 18 C 38 18 33 24 33 40 Z" fill="url(#hbSkin)"/>

        <!-- Arched Brows -->
        <path d="M 36 34.5 Q 42 31 48 33.5" fill="none" stroke="#1A1320" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M 56 33.5 Q 62 31 68 34.5" fill="none" stroke="#1A1320" stroke-width="2.2" stroke-linecap="round"/>

        <!-- Left Eye: Radiant Almond (Full Sclera + Deep Iris + Sparkle Catchlights) -->
        <path d="M 36.5 44 C 37 40.5 42.5 39 48 42 C 48 45 42 47 36.5 44 Z" fill="#FFFFFF"/>
        <ellipse cx="42.8" cy="43.2" rx="3.1" ry="3.1" fill="#241829"/>
        <circle cx="42.2" cy="42.8" r="1.3" fill="#120A17"/>
        <circle cx="44" cy="42" r="1" fill="#FFFFFF"/>
        <circle cx="41.8" cy="44.5" r="0.5" fill="#FFFFFF" opacity="0.85"/>
        <path d="M 36 44 C 38.5 40.5 45.5 39.5 48.5 42" fill="none" stroke="#140E1B" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M 48.5 42 L 50.5 40.8" stroke="#140E1B" stroke-width="2" stroke-linecap="round"/>

        <!-- Right Eye: Radiant Almond (Full Sclera + Deep Iris + Sparkle Catchlights) -->
        <path d="M 56 42 C 61.5 39 67 40.5 67.5 44 C 62 47 56 45 56 42 Z" fill="#FFFFFF"/>
        <ellipse cx="61.2" cy="43.2" rx="3.1" ry="3.1" fill="#241829"/>
        <circle cx="61.8" cy="42.8" r="1.3" fill="#120A17"/>
        <circle cx="62" cy="42" r="1" fill="#FFFFFF"/>
        <circle cx="60.2" cy="44.5" r="0.5" fill="#FFFFFF" opacity="0.85"/>
        <path d="M 55.5 42 C 58.5 39.5 65.5 40.5 68 44" fill="none" stroke="#140E1B" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M 68 44 L 70 42.8" stroke="#140E1B" stroke-width="2" stroke-linecap="round"/>

        <!-- Nose -->
        <path d="M 51 47 Q 53 51 50 52" fill="none" stroke="#B87D4E" stroke-width="1.8" stroke-linecap="round"/>

        <!-- Sassy Berry Smile & Lip Gloss -->
        <path d="M 45 60 Q 52 65 60 59" fill="none" stroke="url(#hbLip)" stroke-width="2.6" stroke-linecap="round"/>
        <ellipse cx="53" cy="62" rx="3.5" ry="1.2" fill="#FDA4AF" opacity="0.8"/>

        <!-- Rosy Cheeks -->
        <circle cx="36" cy="51" r="4.5" fill="#F472B6" opacity="0.35"/>
        <circle cx="68" cy="51" r="4.5" fill="#F472B6" opacity="0.35"/>

        <!-- Sleek Bob Bangs Fringe -->
        <path d="M 28 32 C 32 20 44 16 52 16 C 60 16 72 20 76 32 C 72 26 62 24 52 24 C 42 24 32 26 28 32 Z" fill="url(#hbHair)"/>

        <!-- Studio Headphones Arc (over crown) -->
        <path d="M 23 44 C 21 16 40 8 52 8 C 64 8 83 16 81 44" fill="none" stroke="#A78BFA" stroke-width="5" stroke-linecap="round"/>
        <path d="M 33 18 C 41 12 50 11 60 13" fill="none" stroke="#DDD6FE" stroke-width="1.8" stroke-linecap="round" opacity="0.8"/>

        <!-- Studio Earcups (Plush lilac cushions resting over bob sides) -->
        <rect x="18" y="37" width="11" height="23" rx="5.5" fill="#7C3AED" stroke="#EDE9FE" stroke-width="1.5"/>
        <rect x="25" y="41" width="3" height="15" rx="1.5" fill="#C4B5FD" opacity="0.9"/>
        <rect x="75" y="37" width="11" height="23" rx="5.5" fill="#7C3AED" stroke="#EDE9FE" stroke-width="1.5"/>
        <rect x="76" y="41" width="3" height="15" rx="1.5" fill="#C4B5FD" opacity="0.9"/>
      </svg>`;
  }

  if (pid === 'headphones-bob-zen') {
    return `
      <svg width="${width}" height="${height}" viewBox="0 0 104 112" role="img" aria-label="Headphones with Bob Hair (Serene Zen)" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="hbHairZ" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#231B2B"/><stop offset="60%" stop-color="#140E1B"/><stop offset="100%" stop-color="#0E0914"/>
          </linearGradient>
          <linearGradient id="hbSkinZ" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#F2C9A5"/><stop offset="100%" stop-color="#DF9E71"/>
          </linearGradient>
          <linearGradient id="hbSweaterZ" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#7C3AED"/><stop offset="100%" stop-color="#5B21B6"/>
          </linearGradient>
          <linearGradient id="hbLipZ" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#E75480"/><stop offset="100%" stop-color="#BE185D"/>
          </linearGradient>
          <filter id="hbGlowZ" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#7C3AED" flood-opacity="0.18"/>
          </filter>
        </defs>
        <circle cx="52" cy="54" r="46" fill="#8B5CF6" opacity="0.12"/>
        <path d="M 22 42 C 18 64 21 82 32 86 C 36 87 38 82 36 76 C 31 62 30 46 32 40 Z" fill="url(#hbHairZ)"/>
        <path d="M 82 42 C 86 64 83 82 72 86 C 68 87 66 82 68 76 C 73 62 74 46 72 40 Z" fill="url(#hbHairZ)"/>
        <ellipse cx="52" cy="42" rx="35" ry="34" fill="url(#hbHairZ)"/>
        <path d="M 23 112 C 23 88 35 83 52 83 C 69 83 81 88 81 112 Z" fill="url(#hbSweaterZ)" filter="url(#hbGlowZ)"/>
        <rect x="35" y="74" width="34" height="15" rx="6" fill="#8B5CF6" stroke="#6D28D9" stroke-width="1.2"/>
        <line x1="42" y1="75" x2="42" y2="88" stroke="#7C3AED" stroke-width="1" opacity="0.6"/>
        <line x1="48" y1="75" x2="48" y2="88" stroke="#7C3AED" stroke-width="1" opacity="0.6"/>
        <line x1="54" y1="75" x2="54" y2="88" stroke="#7C3AED" stroke-width="1" opacity="0.6"/>
        <line x1="60" y1="75" x2="60" y2="88" stroke="#7C3AED" stroke-width="1" opacity="0.6"/>
        <rect x="44" y="66" width="16" height="14" rx="4" fill="url(#hbSkinZ)"/>
        <path d="M 33 40 C 33 62 38 74 52 74 C 66 74 71 62 71 40 C 71 24 66 18 52 18 C 38 18 33 24 33 40 Z" fill="url(#hbSkinZ)"/>
        <path d="M 36 34 Q 42 30 48 33" fill="none" stroke="#1A1320" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M 56 33 Q 62 30 68 34" fill="none" stroke="#1A1320" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M 37 42 Q 42 46.5 47 42" fill="none" stroke="#140E1B" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M 47 42 L 49.5 40" stroke="#140E1B" stroke-width="2" stroke-linecap="round"/>
        <path d="M 57 42 Q 62 46.5 67 42" fill="none" stroke="#140E1B" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M 67 42 L 69.5 40" stroke="#140E1B" stroke-width="2" stroke-linecap="round"/>
        <path d="M 51 47 Q 53 51 50 52" fill="none" stroke="#B87D4E" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M 45 59 Q 52 64 60 58" fill="none" stroke="url(#hbLipZ)" stroke-width="2.6" stroke-linecap="round"/>
        <ellipse cx="53" cy="61" rx="3.5" ry="1.2" fill="#FDA4AF" opacity="0.8"/>
        <circle cx="36" cy="50" r="4.5" fill="#F472B6" opacity="0.38"/>
        <circle cx="68" cy="50" r="4.5" fill="#F472B6" opacity="0.38"/>
        <path d="M 28 32 C 32 20 44 16 52 16 C 60 16 72 20 76 32 C 72 26 62 24 52 24 C 42 24 32 26 28 32 Z" fill="url(#hbHairZ)"/>
        <path d="M 23 44 C 21 16 40 8 52 8 C 64 8 83 16 81 44" fill="none" stroke="#A78BFA" stroke-width="5" stroke-linecap="round"/>
        <path d="M 33 18 C 41 12 50 11 60 13" fill="none" stroke="#DDD6FE" stroke-width="1.8" stroke-linecap="round" opacity="0.8"/>
        <rect x="18" y="37" width="11" height="23" rx="5.5" fill="#7C3AED" stroke="#EDE9FE" stroke-width="1.5"/>
        <rect x="25" y="41" width="3" height="15" rx="1.5" fill="#C4B5FD" opacity="0.9"/>
        <rect x="75" y="37" width="11" height="23" rx="5.5" fill="#7C3AED" stroke="#EDE9FE" stroke-width="1.5"/>
        <rect x="76" y="41" width="3" height="15" rx="1.5" fill="#C4B5FD" opacity="0.9"/>
      </svg>`;
  }

  if (pid === 'headphones-shades') {
    return `
      <svg width="${width}" height="${height}" viewBox="0 0 104 112" role="img" aria-label="Headphones and Shades" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="hsHair" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#241A2D"/><stop offset="60%" stop-color="#150E1C"/><stop offset="100%" stop-color="#0E0814"/>
          </linearGradient>
          <linearGradient id="hsSkin" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#F2C9A5"/><stop offset="100%" stop-color="#DF9E71"/>
          </linearGradient>
          <linearGradient id="hsSweater" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#7C3AED"/><stop offset="100%" stop-color="#5B21B6"/>
          </linearGradient>
          <linearGradient id="hsLip" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#E11D48"/><stop offset="100%" stop-color="#BE185D"/>
          </linearGradient>
        </defs>
        <circle cx="52" cy="54" r="46" fill="#8B5CF6" opacity="0.12"/>
        <path d="M 22 42 C 18 64 21 82 32 86 C 36 87 38 82 36 76 C 31 62 30 46 32 40 Z" fill="url(#hsHair)"/>
        <path d="M 82 42 C 86 64 83 82 72 86 C 68 87 66 82 68 76 C 73 62 74 46 72 40 Z" fill="url(#hsHair)"/>
        <ellipse cx="52" cy="42" rx="35" ry="34" fill="url(#hsHair)"/>
        <path d="M 23 112 C 23 88 35 83 52 83 C 69 83 81 88 81 112 Z" fill="url(#hsSweater)"/>
        <rect x="35" y="74" width="34" height="15" rx="6" fill="#8B5CF6" stroke="#6D28D9" stroke-width="1.2"/>
        <line x1="42" y1="75" x2="42" y2="88" stroke="#7C3AED" stroke-width="1" opacity="0.6"/>
        <line x1="48" y1="75" x2="48" y2="88" stroke="#7C3AED" stroke-width="1" opacity="0.6"/>
        <line x1="54" y1="75" x2="54" y2="88" stroke="#7C3AED" stroke-width="1" opacity="0.6"/>
        <line x1="60" y1="75" x2="60" y2="88" stroke="#7C3AED" stroke-width="1" opacity="0.6"/>
        <rect x="44" y="66" width="16" height="14" rx="4" fill="url(#hsSkin)"/>
        <path d="M 33 40 C 33 62 38 74 52 74 C 66 74 71 62 71 40 C 71 24 66 18 52 18 C 38 18 33 24 33 40 Z" fill="url(#hsSkin)"/>
        <path d="M 36 34 Q 42 30 48 33" fill="none" stroke="#1A1320" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M 56 33 Q 62 30 68 34" fill="none" stroke="#1A1320" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M 32 40 L 48 37 C 49 42 48 48 44 49 C 37 51 32 47 32 40 Z" fill="#181224" stroke="#8B5CF6" stroke-width="1.2"/>
        <path d="M 72 40 L 56 37 C 55 42 56 48 60 49 C 67 51 72 47 72 40 Z" fill="#181224" stroke="#8B5CF6" stroke-width="1.2"/>
        <line x1="48" y1="41" x2="56" y2="41" stroke="#8B5CF6" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M 35 40 L 44 47" stroke="#DDD6FE" stroke-width="1.3" stroke-linecap="round" opacity="0.5"/>
        <path d="M 59 40 L 68 47" stroke="#DDD6FE" stroke-width="1.3" stroke-linecap="round" opacity="0.5"/>
        <path d="M 51 49 Q 53 53 50 54" fill="none" stroke="#B87D4E" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M 45 61 Q 52 66 60 60" fill="none" stroke="url(#hsLip)" stroke-width="2.6" stroke-linecap="round"/>
        <ellipse cx="53" cy="63" rx="3.5" ry="1.2" fill="#FDA4AF" opacity="0.8"/>
        <circle cx="36" cy="53" r="4.5" fill="#F472B6" opacity="0.3"/>
        <circle cx="68" cy="53" r="4.5" fill="#F472B6" opacity="0.3"/>
        <path d="M 28 32 C 32 20 44 16 52 16 C 60 16 72 20 76 32 C 72 26 62 24 52 24 C 42 24 32 26 28 32 Z" fill="url(#hsHair)"/>
        <path d="M 23 44 C 21 16 40 8 52 8 C 64 8 83 16 81 44" fill="none" stroke="#A78BFA" stroke-width="5" stroke-linecap="round"/>
        <path d="M 33 18 C 41 12 50 11 60 13" fill="none" stroke="#DDD6FE" stroke-width="1.8" stroke-linecap="round" opacity="0.8"/>
        <rect x="18" y="37" width="11" height="23" rx="5.5" fill="#7C3AED" stroke="#EDE9FE" stroke-width="1.5"/>
        <rect x="25" y="41" width="3" height="15" rx="1.5" fill="#C4B5FD" opacity="0.9"/>
        <rect x="75" y="37" width="11" height="23" rx="5.5" fill="#7C3AED" stroke="#EDE9FE" stroke-width="1.5"/>
        <rect x="76" y="41" width="3" height="15" rx="1.5" fill="#C4B5FD" opacity="0.9"/>
      </svg>`;
  }

  if (pid === 'faceless-nordic') {
    return `
      <svg width="${width}" height="${height}" viewBox="0 0 104 112" role="img" aria-label="Minimalist Faceless Nordic" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="fnHair" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#281D33"/><stop offset="60%" stop-color="#17101E"/><stop offset="100%" stop-color="#0F0914"/>
          </linearGradient>
          <linearGradient id="fnSkin" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#F3CBB0"/><stop offset="100%" stop-color="#DF9E71"/>
          </linearGradient>
          <linearGradient id="fnSweater" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#7C3AED"/><stop offset="100%" stop-color="#5B21B6"/>
          </linearGradient>
        </defs>
        <circle cx="52" cy="54" r="46" fill="#8B5CF6" opacity="0.12"/>
        <path d="M 22 42 C 18 64 21 82 32 86 C 36 87 38 82 36 76 C 31 62 30 46 32 40 Z" fill="url(#fnHair)"/>
        <path d="M 82 42 C 86 64 83 82 72 86 C 68 87 66 82 68 76 C 73 62 74 46 72 40 Z" fill="url(#fnHair)"/>
        <ellipse cx="52" cy="42" rx="35" ry="34" fill="url(#fnHair)"/>
        <path d="M 23 112 C 23 88 35 83 52 83 C 69 83 81 88 81 112 Z" fill="url(#fnSweater)"/>
        <rect x="35" y="74" width="34" height="15" rx="6" fill="#8B5CF6" stroke="#6D28D9" stroke-width="1.2"/>
        <line x1="42" y1="75" x2="42" y2="88" stroke="#7C3AED" stroke-width="1" opacity="0.6"/>
        <line x1="48" y1="75" x2="48" y2="88" stroke="#7C3AED" stroke-width="1" opacity="0.6"/>
        <line x1="54" y1="75" x2="54" y2="88" stroke="#7C3AED" stroke-width="1" opacity="0.6"/>
        <line x1="60" y1="75" x2="60" y2="88" stroke="#7C3AED" stroke-width="1" opacity="0.6"/>
        <rect x="44" y="66" width="16" height="14" rx="4" fill="url(#fnSkin)"/>
        <path d="M 33 40 C 33 62 38 74 52 74 C 66 74 71 62 71 40 C 71 24 66 18 52 18 C 38 18 33 24 33 40 Z" fill="url(#fnSkin)"/>
        <path d="M 37 36 Q 43 32 48 35" fill="none" stroke="#1A1320" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M 56 35 Q 61 32 67 36" fill="none" stroke="#1A1320" stroke-width="2.2" stroke-linecap="round"/>
        <ellipse cx="38" cy="49" rx="5" ry="4" fill="#F472B6" opacity="0.4"/>
        <ellipse cx="66" cy="49" rx="5" ry="4" fill="#F472B6" opacity="0.4"/>
        <path d="M 46 61 Q 52 64 58 61" fill="none" stroke="#BE185D" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M 28 32 C 32 20 44 16 52 16 C 60 16 72 20 76 32 C 72 26 62 24 52 24 C 42 24 32 26 28 32 Z" fill="url(#fnHair)"/>
        <path d="M 23 44 C 21 16 40 8 52 8 C 64 8 83 16 81 44" fill="none" stroke="#A78BFA" stroke-width="5" stroke-linecap="round"/>
        <path d="M 33 18 C 41 12 50 11 60 13" fill="none" stroke="#DDD6FE" stroke-width="1.8" stroke-linecap="round" opacity="0.8"/>
        <rect x="18" y="37" width="11" height="23" rx="5.5" fill="#7C3AED" stroke="#EDE9FE" stroke-width="1.5"/>
        <rect x="25" y="41" width="3" height="15" rx="1.5" fill="#C4B5FD" opacity="0.9"/>
        <rect x="75" y="37" width="11" height="23" rx="5.5" fill="#7C3AED" stroke="#EDE9FE" stroke-width="1.5"/>
        <rect x="76" y="41" width="3" height="15" rx="1.5" fill="#C4B5FD" opacity="0.9"/>
      </svg>`;
  }

  if (pid === 'chic-wire-glasses') {
    return `
      <svg width="${width}" height="${height}" viewBox="0 0 104 112" role="img" aria-label="Chic Wire Glasses" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="wgHair" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#231B2B"/><stop offset="60%" stop-color="#140E1B"/><stop offset="100%" stop-color="#0E0914"/>
          </linearGradient>
          <linearGradient id="wgSkin" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#F2C9A5"/><stop offset="100%" stop-color="#DF9E71"/>
          </linearGradient>
          <linearGradient id="wgSweater" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#7C3AED"/><stop offset="100%" stop-color="#5B21B6"/>
          </linearGradient>
        </defs>
        <circle cx="52" cy="54" r="46" fill="#8B5CF6" opacity="0.12"/>
        <path d="M 22 42 C 18 64 21 82 32 86 C 36 87 38 82 36 76 C 31 62 30 46 32 40 Z" fill="url(#wgHair)"/>
        <path d="M 82 42 C 86 64 83 82 72 86 C 68 87 66 82 68 76 C 73 62 74 46 72 40 Z" fill="url(#wgHair)"/>
        <ellipse cx="52" cy="42" rx="35" ry="34" fill="url(#wgHair)"/>
        <path d="M 23 112 C 23 88 35 83 52 83 C 69 83 81 88 81 112 Z" fill="url(#wgSweater)"/>
        <rect x="35" y="74" width="34" height="15" rx="6" fill="#8B5CF6" stroke="#6D28D9" stroke-width="1.2"/>
        <line x1="42" y1="75" x2="42" y2="88" stroke="#7C3AED" stroke-width="1" opacity="0.6"/>
        <line x1="48" y1="75" x2="48" y2="88" stroke="#7C3AED" stroke-width="1" opacity="0.6"/>
        <line x1="54" y1="75" x2="54" y2="88" stroke="#7C3AED" stroke-width="1" opacity="0.6"/>
        <line x1="60" y1="75" x2="60" y2="88" stroke="#7C3AED" stroke-width="1" opacity="0.6"/>
        <rect x="44" y="66" width="16" height="14" rx="4" fill="url(#wgSkin)"/>
        <path d="M 33 40 C 33 62 38 74 52 74 C 66 74 71 62 71 40 C 71 24 66 18 52 18 C 38 18 33 24 33 40 Z" fill="url(#wgSkin)"/>
        <path d="M 36 33 Q 42 30 48 33" fill="none" stroke="#1A1320" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M 56 33 Q 62 30 68 33" fill="none" stroke="#1A1320" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="42" cy="43.5" r="2.2" fill="#1E1428"/>
        <circle cx="62" cy="43.5" r="2.2" fill="#1E1428"/>
        <rect x="32" y="37" width="18" height="14" rx="5" fill="none" stroke="#7C3AED" stroke-width="1.8"/>
        <rect x="54" y="37" width="18" height="14" rx="5" fill="none" stroke="#7C3AED" stroke-width="1.8"/>
        <line x1="50" y1="42" x2="54" y2="42" stroke="#7C3AED" stroke-width="1.8"/>
        <path d="M 34 39 L 41 47" stroke="#EDE9FE" stroke-width="1.2" stroke-linecap="round" opacity="0.8"/>
        <path d="M 56 39 L 63 47" stroke="#EDE9FE" stroke-width="1.2" stroke-linecap="round" opacity="0.8"/>
        <path d="M 51 48 Q 53 52 50 53" fill="none" stroke="#B87D4E" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M 45 60 Q 52 65 60 59" fill="none" stroke="#BE185D" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="36" cy="52" r="4" fill="#F472B6" opacity="0.35"/>
        <circle cx="68" cy="52" r="4" fill="#F472B6" opacity="0.35"/>
        <path d="M 28 32 C 32 20 44 16 52 16 C 60 16 72 20 76 32 C 72 26 62 24 52 24 C 42 24 32 26 28 32 Z" fill="url(#wgHair)"/>
        <path d="M 23 44 C 21 16 40 8 52 8 C 64 8 83 16 81 44" fill="none" stroke="#A78BFA" stroke-width="5" stroke-linecap="round"/>
        <path d="M 33 18 C 41 12 50 11 60 13" fill="none" stroke="#DDD6FE" stroke-width="1.8" stroke-linecap="round" opacity="0.8"/>
        <rect x="18" y="37" width="11" height="23" rx="5.5" fill="#7C3AED" stroke="#EDE9FE" stroke-width="1.5"/>
        <rect x="25" y="41" width="3" height="15" rx="1.5" fill="#C4B5FD" opacity="0.9"/>
        <rect x="75" y="37" width="11" height="23" rx="5.5" fill="#7C3AED" stroke="#EDE9FE" stroke-width="1.5"/>
        <rect x="76" y="41" width="3" height="15" rx="1.5" fill="#C4B5FD" opacity="0.9"/>
      </svg>`;
  }

  if (pid === 'nordic-compass-astral') {
    return `
      <svg width="${width}" height="${height}" viewBox="0 0 104 112" role="img" aria-label="Nordic Astral Compass" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="cmGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#8B5CF6"/>
            <stop offset="50%" stop-color="#7C3AED"/>
            <stop offset="100%" stop-color="#0E7490"/>
          </linearGradient>
          <radialGradient id="cmCenter" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#FFFFFF"/>
            <stop offset="50%" stop-color="#DDD6FE"/>
            <stop offset="100%" stop-color="#7C3AED"/>
          </radialGradient>
        </defs>
        <circle cx="52" cy="56" r="48" fill="#8B5CF6" opacity="0.08"/>
        <circle cx="52" cy="56" r="42" fill="none" stroke="#7C3AED" stroke-width="1.8" stroke-dasharray="3 4" opacity="0.45"/>
        <circle cx="52" cy="56" r="34" fill="none" stroke="#0D98BA" stroke-width="1.2" opacity="0.5"/>
        <line x1="52" y1="18" x2="52" y2="24" stroke="#7C3AED" stroke-width="2" stroke-linecap="round"/>
        <line x1="52" y1="88" x2="52" y2="94" stroke="#7C3AED" stroke-width="2" stroke-linecap="round"/>
        <line x1="14" y1="56" x2="20" y2="56" stroke="#7C3AED" stroke-width="2" stroke-linecap="round"/>
        <line x1="84" y1="56" x2="90" y2="56" stroke="#7C3AED" stroke-width="2" stroke-linecap="round"/>
        <polygon points="52,24 58,52 52,56" fill="url(#cmGrad)"/>
        <polygon points="52,24 46,52 52,56" fill="#6D28D9"/>
        <polygon points="52,88 58,60 52,56" fill="#0E7490"/>
        <polygon points="52,88 46,60 52,56" fill="#0891B2"/>
        <polygon points="84,56 56,62 52,56" fill="url(#cmGrad)"/>
        <polygon points="84,56 56,50 52,56" fill="#6D28D9"/>
        <polygon points="20,56 48,62 52,56" fill="#0E7490"/>
        <polygon points="20,56 48,50 52,56" fill="#0891B2"/>
        <polygon points="72,36 55,53 52,56" fill="#A78BFA" opacity="0.8"/>
        <polygon points="32,76 49,59 52,56" fill="#38BDF8" opacity="0.8"/>
        <polygon points="32,36 49,53 52,56" fill="#A78BFA" opacity="0.8"/>
        <polygon points="72,76 55,59 52,56" fill="#38BDF8" opacity="0.8"/>
        <circle cx="52" cy="56" r="10" fill="url(#cmCenter)" stroke="#FFFFFF" stroke-width="1.8"/>
        <circle cx="50" cy="54" r="2.5" fill="#FFFFFF"/>
        <circle cx="54" cy="58" r="1" fill="#FFFFFF" opacity="0.8"/>
        <circle cx="76" cy="28" r="2" fill="#7C3AED"/>
        <circle cx="28" cy="84" r="2" fill="#0D98BA"/>
        <circle cx="30" cy="26" r="1.5" fill="#A78BFA"/>
        <circle cx="74" cy="86" r="1.5" fill="#A78BFA"/>
      </svg>`;
  }

  if (pid === 'bob') {
    return `
      <svg width="${width}" height="${height}" viewBox="0 0 104 112" role="img" aria-label="The Parisian Bob" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bobHair" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#231B2B"/>
            <stop offset="60%" stop-color="#140E1B"/>
            <stop offset="100%" stop-color="#0E0914"/>
          </linearGradient>
          <linearGradient id="bobHeadband" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#8B5CF6"/>
            <stop offset="50%" stop-color="#7C3AED"/>
            <stop offset="100%" stop-color="#5B21B6"/>
          </linearGradient>
          <linearGradient id="bobSkin" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#F3CBB0"/>
            <stop offset="100%" stop-color="#DF9E71"/>
          </linearGradient>
          <linearGradient id="bobSweater" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#6D28D9"/>
            <stop offset="100%" stop-color="#4C1D95"/>
          </linearGradient>
        </defs>
        <circle cx="52" cy="54" r="46" fill="#8B5CF6" opacity="0.12"/>
        <path d="M 22 42 C 18 64 21 82 32 86 C 36 87 38 82 36 76 C 31 62 30 46 32 40 Z" fill="url(#bobHair)"/>
        <path d="M 82 42 C 86 64 83 82 72 86 C 68 87 66 82 68 76 C 73 62 74 46 72 40 Z" fill="url(#bobHair)"/>
        <ellipse cx="52" cy="42" rx="35" ry="34" fill="url(#bobHair)"/>
        <path d="M 23 112 C 23 88 35 83 52 83 C 69 83 81 88 81 112 Z" fill="url(#bobSweater)"/>
        <rect x="36" y="75" width="32" height="14" rx="5" fill="#7C3AED" stroke="#5B21B6" stroke-width="1.2"/>
        <rect x="44" y="66" width="16" height="14" rx="4" fill="url(#bobSkin)"/>
        <path d="M 33 40 C 33 62 38 74 52 74 C 66 74 71 62 71 40 C 71 24 66 18 52 18 C 38 18 33 24 33 40 Z" fill="url(#bobSkin)"/>
        <circle cx="31" cy="48" r="5" fill="#D99E6C"/>
        <circle cx="30" cy="53" r="4" fill="none" stroke="#E2E8F0" stroke-width="1.6"/>
        <circle cx="73" cy="48" r="5" fill="#D99E6C"/>
        <path d="M 37 36 Q 42 32 47 35" fill="none" stroke="#1A1320" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M 57 35 Q 62 32 67 36" fill="none" stroke="#1A1320" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M 37 43 Q 42 39 47 43" fill="none" stroke="#120D17" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="42" cy="44.5" r="3.2" fill="#241B2B"/>
        <circle cx="43.2" cy="43.5" r="1.1" fill="#FFFFFF"/>
        <path d="M 57 43 Q 62 39 67 43" fill="none" stroke="#120D17" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="62" cy="44.5" r="3.2" fill="#241B2B"/>
        <circle cx="63.2" cy="43.5" r="1.1" fill="#FFFFFF"/>
        <path d="M 51 47 Q 53 51 50 52" fill="none" stroke="#B87D4E" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M 45 60 Q 52 65 59 60" fill="none" stroke="#BE185D" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="36" cy="51" r="4" fill="#F472B6" opacity="0.4"/>
        <circle cx="68" cy="51" r="4" fill="#F472B6" opacity="0.4"/>
        <path d="M 28 32 C 32 20 44 16 52 16 C 60 16 72 20 76 32 C 72 26 62 24 52 24 C 42 24 32 26 28 32 Z" fill="url(#bobHair)"/>
        <path d="M 25 36 C 25 15 40 8 52 8 C 64 8 79 15 79 36" fill="none" stroke="url(#bobHeadband)" stroke-width="7" stroke-linecap="round"/>
        <path d="M 34 20 C 42 14 50 13 58 14" fill="none" stroke="#DDD6FE" stroke-width="1.8" stroke-linecap="round" opacity="0.75"/>
      </svg>`;
  }

  if (pid === 'aviator') {
    return `
      <svg width="${width}" height="${height}" viewBox="0 0 104 112" role="img" aria-label="The Glam Aviators" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="avHair" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#2D2235"/>
            <stop offset="50%" stop-color="#1A1320"/>
            <stop offset="100%" stop-color="#120D17"/>
          </linearGradient>
          <linearGradient id="avSkin" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#ECC095"/>
            <stop offset="100%" stop-color="#D99E6C"/>
          </linearGradient>
          <linearGradient id="avSweater" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#7C3AED"/>
            <stop offset="100%" stop-color="#5B21B6"/>
          </linearGradient>
          <linearGradient id="avLip" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#E75480"/>
            <stop offset="100%" stop-color="#BE185D"/>
          </linearGradient>
        </defs>
        <circle cx="52" cy="54" r="46" fill="#8B5CF6" opacity="0.12"/>
        <path d="M 24 44 C 20 62 21 82 28 98 C 30 102 34 102 36 96 C 33 80 32 62 35 48 Z" fill="url(#avHair)"/>
        <path d="M 80 44 C 84 62 83 82 76 98 C 74 102 70 102 68 96 C 71 80 72 62 69 48 Z" fill="url(#avHair)"/>
        <ellipse cx="52" cy="40" rx="34" ry="32" fill="url(#avHair)"/>
        <path d="M 23 112 C 23 88 35 83 52 83 C 69 83 81 88 81 112 Z" fill="url(#avSweater)"/>
        <rect x="35" y="74" width="34" height="15" rx="6" fill="#8B5CF6" stroke="#6D28D9" stroke-width="1.2"/>
        <line x1="42" y1="75" x2="42" y2="88" stroke="#7C3AED" stroke-width="1" opacity="0.6"/>
        <line x1="48" y1="75" x2="48" y2="88" stroke="#7C3AED" stroke-width="1" opacity="0.6"/>
        <line x1="54" y1="75" x2="54" y2="88" stroke="#7C3AED" stroke-width="1" opacity="0.6"/>
        <line x1="60" y1="75" x2="60" y2="88" stroke="#7C3AED" stroke-width="1" opacity="0.6"/>
        <rect x="44" y="66" width="16" height="14" rx="4" fill="url(#avSkin)"/>
        <path d="M 32 40 C 32 62 38 74 52 74 C 66 74 72 62 72 40 C 72 24 66 18 52 18 C 38 18 32 24 32 40 Z" fill="url(#avSkin)"/>
        <circle cx="31" cy="45" r="5" fill="#D99E6C"/>
        <circle cx="73" cy="45" r="5" fill="#D99E6C"/>
        <rect x="33" y="36" width="16" height="13" rx="4.5" fill="#1E1B3A" stroke="#5B3FD9" stroke-width="1.4"/>
        <rect x="55" y="36" width="16" height="13" rx="4.5" fill="#1E1B3A" stroke="#5B3FD9" stroke-width="1.4"/>
        <path d="M 49 41 L 55 41" stroke="#5B3FD9" stroke-width="1.5" stroke-linecap="round"/>
        <path d="M 35 39 L 43 45" stroke="#FFFFFF" stroke-width="1" stroke-linecap="round" opacity="0.45"/>
        <path d="M 57 39 L 65 45" stroke="#FFFFFF" stroke-width="1" stroke-linecap="round" opacity="0.45"/>
        <path d="M 46 62 Q 52 66 58 62" stroke="url(#avLip)" stroke-width="2.4" stroke-linecap="round" fill="none"/>
        <circle cx="36" cy="53" r="4" fill="#F472B6" opacity="0.3"/>
        <circle cx="68" cy="53" r="4" fill="#F472B6" opacity="0.3"/>
        <path d="M 26 34 C 30 18 42 12 52 12 C 64 12 76 18 78 34 C 74 24 64 22 52 23 C 40 22 30 25 26 34 Z" fill="url(#avHair)"/>
        <path d="M 28 32 C 34 38 38 46 38 52 C 34 46 32 40 28 32 Z" fill="#2D2235"/>
        <path d="M 76 32 C 70 38 66 46 66 52 C 70 46 72 40 76 32 Z" fill="#2D2235"/>
      </svg>`;
  }

  if (pid === 'headphones') {
    return `
      <svg width="${width}" height="${height}" viewBox="0 0 104 112" role="img" aria-label="Zen Studio Flow" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="hpHair" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#2D2235"/>
            <stop offset="60%" stop-color="#1A1320"/>
            <stop offset="100%" stop-color="#120D17"/>
          </linearGradient>
          <linearGradient id="hpSkin" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#F2C9A5"/>
            <stop offset="100%" stop-color="#DF9F6E"/>
          </linearGradient>
          <linearGradient id="hpSweater" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#7C3AED"/>
            <stop offset="100%" stop-color="#5B21B6"/>
          </linearGradient>
        </defs>
        <circle cx="52" cy="54" r="46" fill="#8B5CF6" opacity="0.12"/>
        <ellipse cx="52" cy="15" rx="14" ry="12" fill="url(#hpHair)"/>
        <ellipse cx="50" cy="13" rx="10" ry="7" fill="#3D2E47"/>
        <ellipse cx="52" cy="42" rx="32" ry="30" fill="url(#hpHair)"/>
        <path d="M 23 112 C 23 88 35 83 52 83 C 69 83 81 88 81 112 Z" fill="url(#hpSweater)"/>
        <rect x="36" y="75" width="32" height="14" rx="5" fill="#8B5CF6" stroke="#6D28D9" stroke-width="1.2"/>
        <rect x="44" y="66" width="16" height="14" rx="4" fill="url(#hpSkin)"/>
        <path d="M 33 40 C 33 62 38 74 52 74 C 66 74 71 62 71 40 C 71 24 66 18 52 18 C 38 18 33 24 33 40 Z" fill="url(#hpSkin)"/>
        <path d="M 37 36 Q 42 32 47 35" fill="none" stroke="#1A1320" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M 57 35 Q 62 32 67 36" fill="none" stroke="#1A1320" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M 37 43 Q 42 39 47 43" fill="none" stroke="#120D17" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="42" cy="44.5" r="3.2" fill="#241B2B"/>
        <circle cx="43.2" cy="43.5" r="1.1" fill="#FFFFFF"/>
        <path d="M 57 43 Q 62 39 67 43" fill="none" stroke="#120D17" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="62" cy="44.5" r="3.2" fill="#241B2B"/>
        <circle cx="63.2" cy="43.5" r="1.1" fill="#FFFFFF"/>
        <path d="M 51 47 Q 53 51 50 52" fill="none" stroke="#B87D4E" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M 45 60 Q 52 65 59 60" fill="none" stroke="#BE185D" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="36" cy="51" r="4.5" fill="#F472B6" opacity="0.35"/>
        <circle cx="68" cy="51" r="4.5" fill="#F472B6" opacity="0.35"/>
        <path d="M 33 40 C 31 52 30 64 33 72" fill="none" stroke="#2D2235" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M 71 40 C 73 52 74 64 71 72" fill="none" stroke="#2D2235" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M 25 44 C 23 20 40 12 52 12 C 64 12 81 20 79 44" fill="none" stroke="#A78BFA" stroke-width="4.5" stroke-linecap="round"/>
        <rect x="21" y="38" width="10" height="22" rx="5" fill="#8B5CF6" stroke="#EDE9FE" stroke-width="1.5"/>
        <rect x="73" y="38" width="10" height="22" rx="5" fill="#8B5CF6" stroke="#EDE9FE" stroke-width="1.5"/>
      </svg>`;
  }

  // Default: 'smirk' (The Executive Smirk)
  return `
    <svg width="${width}" height="${height}" viewBox="0 0 104 112" role="img" aria-label="The Executive Smirk" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="smirkHair" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#2D2235"/>
          <stop offset="60%" stop-color="#1A1320"/>
          <stop offset="100%" stop-color="#120D17"/>
        </linearGradient>
        <linearGradient id="smirkSkin" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#F2C9A5"/>
          <stop offset="100%" stop-color="#DF9F6E"/>
        </linearGradient>
        <linearGradient id="smirkSweater" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#7C3AED"/>
          <stop offset="100%" stop-color="#5B21B6"/>
        </linearGradient>
        <linearGradient id="smirkLip" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#E75480"/>
          <stop offset="100%" stop-color="#BE185D"/>
        </linearGradient>
      </defs>
      <circle cx="52" cy="54" r="46" fill="#8B5CF6" opacity="0.12"/>
      <path d="M 24 44 C 20 62 21 82 28 98 C 30 102 34 102 36 96 C 33 80 32 62 35 48 Z" fill="url(#smirkHair)"/>
      <path d="M 80 44 C 84 62 83 82 76 98 C 74 102 70 102 68 96 C 71 80 72 62 69 48 Z" fill="url(#smirkHair)"/>
      <ellipse cx="52" cy="40" rx="34" ry="32" fill="url(#smirkHair)"/>
      <path d="M 23 112 C 23 88 35 83 52 83 C 69 83 81 88 81 112 Z" fill="url(#smirkSweater)"/>
      <rect x="35" y="74" width="34" height="15" rx="6" fill="#8B5CF6" stroke="#6D28D9" stroke-width="1.2"/>
      <line x1="42" y1="75" x2="42" y2="88" stroke="#7C3AED" stroke-width="1" opacity="0.6"/>
      <line x1="48" y1="75" x2="48" y2="88" stroke="#7C3AED" stroke-width="1" opacity="0.6"/>
      <line x1="54" y1="75" x2="54" y2="88" stroke="#7C3AED" stroke-width="1" opacity="0.6"/>
      <line x1="60" y1="75" x2="60" y2="88" stroke="#7C3AED" stroke-width="1" opacity="0.6"/>
      <rect x="44" y="66" width="16" height="14" rx="4" fill="url(#smirkSkin)"/>
      <path d="M 32 40 C 32 62 38 74 52 74 C 66 74 72 62 72 40 C 72 24 66 18 52 18 C 38 18 32 24 32 40 Z" fill="url(#smirkSkin)"/>
      <circle cx="31" cy="47" r="5" fill="#D99E6C"/>
      <circle cx="73" cy="47" r="5" fill="#D99E6C"/>
      <path d="M 37 36 Q 43 31 48 34" fill="none" stroke="#1A1320" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M 56 34 Q 61 31 67 36" fill="none" stroke="#1A1320" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M 36 43 Q 42 38 48 43" fill="none" stroke="#120D17" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M 48 43 L 50 41" stroke="#120D17" stroke-width="2" stroke-linecap="round"/>
      <circle cx="42" cy="44.5" r="3.2" fill="#241B2B"/>
      <circle cx="43.2" cy="43.5" r="1.1" fill="#FFFFFF"/>
      <path d="M 56 43 Q 62 38 68 43" fill="none" stroke="#120D17" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M 68 43 L 70 41" stroke="#120D17" stroke-width="2" stroke-linecap="round"/>
      <circle cx="62" cy="44.5" r="3.2" fill="#241B2B"/>
      <circle cx="63.2" cy="43.5" r="1.1" fill="#FFFFFF"/>
      <path d="M 51 47 Q 53 51 50 52" fill="none" stroke="#B87D4E" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M 45 59 Q 52 64 61 58" fill="none" stroke="url(#smirkLip)" stroke-width="2.6" stroke-linecap="round"/>
      <ellipse cx="53" cy="61.5" rx="3.5" ry="1.2" fill="#FDA4AF" opacity="0.8"/>
      <circle cx="36" cy="51" r="4.5" fill="#F472B6" opacity="0.35"/>
      <circle cx="68" cy="51" r="4.5" fill="#F472B6" opacity="0.35"/>
      <path d="M 26 34 C 30 18 42 12 52 12 C 64 12 76 18 78 34 C 74 24 64 22 52 23 C 40 22 30 25 26 34 Z" fill="url(#smirkHair)"/>
      <path d="M 28 32 C 34 38 38 46 38 52 C 34 46 32 40 28 32 Z" fill="#2D2235"/>
      <path d="M 76 32 C 70 38 66 46 66 52 C 70 46 72 40 76 32 Z" fill="#2D2235"/>
      <g transform="translate(32, 13)">
        <rect x="0" y="2" width="18" height="11" rx="3.5" fill="#1E1B3A" stroke="#7C3AED" stroke-width="1.2"/>
        <line x1="3" y1="4" x2="8" y2="10" stroke="#FFFFFF" stroke-width="1" opacity="0.45" stroke-linecap="round"/>
        <path d="M 17 6 Q 20 4 23 6" fill="none" stroke="#7C3AED" stroke-width="1.5"/>
        <rect x="22" y="2" width="18" height="11" rx="3.5" fill="#1E1B3A" stroke="#7C3AED" stroke-width="1.2"/>
        <line x1="25" y1="4" x2="30" y2="10" stroke="#FFFFFF" stroke-width="1" opacity="0.45" stroke-linecap="round"/>
      </g>
    </svg>`;
}
window.getCompassAvatarSvg = getCompassAvatarSvg;

let compassActiveQuarterId = null;
let compassChallengeFormOpen = false;
let compassChallengeDraftTag = 'F';
let compassChallengeDraftDuration = 14;
let compassTodaySaveTimer = null;
let compassTodayShiftEnter = false;
let compassOneADayGraphRange = 'all';

function getCompassTodayLabels(dateObj) {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return {
    full: `${days[dateObj.getDay()]}, ${months[dateObj.getMonth()]} ${dateObj.getDate()}, ${dateObj.getFullYear()}`,
    short: `${months[dateObj.getMonth()]} ${dateObj.getDate()}`
  };
}

function computeCompassOneADayStats(checkedDates, todayDate) {
  const todayIso = formatDateIso(todayDate);
  const validSorted = Array.from(new Set(
    (Array.isArray(checkedDates) ? checkedDates : []).filter(d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d))
  )).sort();
  const checkedSet = new Set(validSorted);
  const todayDone = checkedSet.has(todayIso);

  // Current streak (consecutive days ending today, or yesterday if today not yet checked)
  let currentStreak = 0;
  let cursor = new Date(todayDate.getTime());
  if (!todayDone) {
    cursor = new Date(todayDate.getTime() - 86400000);
  }
  while (checkedSet.has(formatDateIso(cursor))) {
    currentStreak++;
    cursor = new Date(cursor.getTime() - 86400000);
  }

  // Best streak across all checked dates
  let bestStreak = 0;
  let run = 0;
  let prevMs = null;
  validSorted.forEach(iso => {
    const ms = parseDateIso(iso).getTime();
    if (prevMs !== null && Math.round((ms - prevMs) / 86400000) === 1) {
      run++;
    } else {
      run = 1;
    }
    if (run > bestStreak) bestStreak = run;
    prevMs = ms;
  });

  // All-time rate since first logged day (up to today)
  const loggedUpToToday = validSorted.filter(d => d <= todayIso);
  let allTimeRate = 0;
  let daysSinceFirst = 0;
  const firstIso = loggedUpToToday.length > 0 ? loggedUpToToday[0] : null;
  if (firstIso) {
    const firstDt = parseDateIso(firstIso);
    firstDt.setHours(12, 0, 0, 0);
    daysSinceFirst = Math.max(1, Math.round((todayDate.getTime() - firstDt.getTime()) / 86400000) + 1);
    allTimeRate = Math.min(100, Math.round((loggedUpToToday.length / daysSinceFirst) * 100));
  }

  return {
    checkedSet,
    validSorted,
    totalLogged: validSorted.length,
    loggedUpToTodayCount: loggedUpToToday.length,
    todayDone,
    currentStreak,
    bestStreak,
    firstIso,
    daysSinceFirst,
    allTimeRate
  };
}

function getCurrentCompassQuarterId() {
  const m = new Date().getMonth(); // 0 = Jan ... 11 = Dec
  if (m >= 1 && m <= 3) return 'q1'; // Feb - Apr
  if (m >= 4 && m <= 6) return 'q2'; // May - Jul
  if (m >= 7 && m <= 9) return 'q3'; // Aug - Oct
  return 'q4'; // Nov - Jan
}

function getActiveCompassAvatarPreset() {
  let preset = null;
  try {
    preset = localStorage.getItem('BOL_COMPASS_AVATAR_PRESET');
  } catch (e) {}
  if (!preset || !preset.startsWith('img-')) {
    preset = 'img-ghibli';
    try { localStorage.setItem('BOL_COMPASS_AVATAR_PRESET', 'img-ghibli'); } catch (e) {}
  }
  return preset;
}

function renderCoverHubPage() {
  currentView = 'cover';
  try {
    localStorage.setItem('BOL_ACTIVE_VIEW', 'cover');
    if (window.location.hash !== '#compass' && window.location.hash !== '#cover') {
      window.location.hash = 'compass';
    }
  } catch (e) {}

  const coverTab = document.getElementById('nav-btn-cover');
  const todayTab = document.getElementById('nav-btn-today');
  const zhubTab = document.getElementById('nav-btn-zhub');
  const financeTab = document.getElementById('nav-btn-finance');
  const hobbyTab = document.getElementById('nav-btn-hobby');

  if (coverTab) { coverTab.classList.add('active', 'on'); coverTab.setAttribute('aria-current', 'page'); }
  if (todayTab) { todayTab.classList.remove('active', 'on'); todayTab.removeAttribute('aria-current'); }
  if (zhubTab) { zhubTab.classList.remove('active', 'on'); zhubTab.removeAttribute('aria-current'); }
  if (financeTab) { financeTab.classList.remove('active', 'on'); financeTab.removeAttribute('aria-current'); }
  if (hobbyTab) { hobbyTab.classList.remove('active', 'on'); hobbyTab.removeAttribute('aria-current'); }

  const container = document.getElementById('daily-sheet-container');
  if (!container) return;

  const cv = (typeof storage !== 'undefined' && typeof storage.getCompassV2 === 'function')
    ? storage.getCompassV2()
    : null;
  if (!cv) return;

  const currentQuarterId = getCurrentCompassQuarterId();
  if (!compassActiveQuarterId || !cv.quarters[compassActiveQuarterId]) {
    compassActiveQuarterId = currentQuarterId;
  }

  const quarterOrder = ['q1', 'q2', 'q3', 'q4'];
  const activeQ = cv.quarters[compassActiveQuarterId] || cv.quarters.q4;
  const steps = Array.isArray(activeQ.steps) ? activeQ.steps : [];
  const doneSteps = steps.filter(s => s && s.done).length;
  const firstUndoneIdx = steps.findIndex(s => !s || !s.done);

  const avatarPreset = getActiveCompassAvatarPreset();
  const avatarImgMap = {
    'img-ghibli': 'img/avatars/avatar-ghibli.jpg',
    'img-renewed': 'img/avatars/avatar-renewed.jpg',
    'img-rubberhose': 'img/avatars/avatar-rubberhose.jpg',
    'img-kawaii': 'img/avatars/avatar-kawaii.jpg',
    'img-y2k': 'img/avatars/avatar-y2k.jpg'
  };
  const avatarImgSrc = avatarImgMap[avatarPreset] || 'img/avatars/avatar-ghibli.jpg';

  const todayDate = new Date();
  todayDate.setHours(12, 0, 0, 0);
  const todayIso = formatDateIso(todayDate);
  const todayLabels = getCompassTodayLabels(todayDate);
  const todayNoteVal = (cv.todayNotes && typeof cv.todayNotes[todayIso] === 'string')
    ? cv.todayNotes[todayIso]
    : '';
  const todayCheckedDates = Array.isArray(cv.todayCheckedDates) ? cv.todayCheckedDates : [];
  const todayCheckStats = computeCompassOneADayStats(todayCheckedDates, todayDate);
  const challengeDoneToday = (Array.isArray(cv.challenges) ? cv.challenges : []).some(
    ch => ch && Array.isArray(ch.checkedDates) && ch.checkedDates.includes(todayIso)
  );

  // One a Day: 14-day grid starting from oneADay.startDate (2026-12-27), rolling forward once >14 days elapse
  const oneADayStartIso = (cv.oneADay && typeof cv.oneADay.startDate === 'string') ? cv.oneADay.startDate : '2026-12-27';
  const oneADayStartDate = parseDateIso(oneADayStartIso);
  oneADayStartDate.setHours(12, 0, 0, 0);
  const oneADayChecked = (cv.oneADay && Array.isArray(cv.oneADay.checkedDates)) ? cv.oneADay.checkedDates : [];
  const oneADayStats = computeCompassOneADayStats(oneADayChecked, todayDate);
  const oneADayElapsedDays = Math.max(1, Math.round((todayDate.getTime() - oneADayStartDate.getTime()) / 86400000) + 1);
  const oneADayDoneSinceStart = oneADayStats.validSorted.filter(d => d >= oneADayStartIso && d <= todayIso).length;
  const oneADayRateSinceStart = Math.min(100, Math.round((oneADayDoneSinceStart / oneADayElapsedDays) * 100));
  const monthNamesShort = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dayNamesShort = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  const thisWeekSunday = new Date(todayDate.getTime() - todayDate.getDay() * 86400000);
  const rollingStart = new Date(thisWeekSunday.getTime() - 7 * 86400000);
  const gridStart = rollingStart < oneADayStartDate ? oneADayStartDate : rollingStart;
  let lastOadMonth = -1;
  const oneADayButtons = [];
  for (let i = 0; i < 14; i++) {
    const d = new Date(gridStart.getTime() + i * 86400000);
    const iso = formatDateIso(d);
    const isChecked = oneADayStats.checkedSet.has(iso);
    const isToday = iso === todayIso;
    const isFuture = d > todayDate;
    const showMonth = i === 0 || d.getMonth() !== lastOadMonth;
    lastOadMonth = d.getMonth();
    const topLabel = showMonth ? monthNamesShort[d.getMonth()] : dayNamesShort[d.getDay()];
    const numLabel = d.getDate();
    oneADayButtons.push(`
      <button type="button"
        class="cv2-oad-day ${isChecked ? 'is-checked' : ''} ${isToday ? 'is-today' : ''} ${isFuture ? 'is-future' : ''}"
        onclick="toggleCompassOneADayDate('${iso}')"
        title="${monthNamesShort[d.getMonth()]} ${numLabel} (${isChecked ? 'Checked — tap to undo' : 'Tap to check off'})"
        aria-pressed="${isChecked ? 'true' : 'false'}">
        <span class="cv2-oad-day-top">${topLabel}</span>
        <span class="cv2-oad-day-num">${isChecked ? '✓' : numLabel}</span>
      </button>
    `);
  }

  const dailyDoneCount = (todayCheckStats.todayDone ? 1 : 0) + (challengeDoneToday ? 1 : 0) + (oneADayStats.todayDone ? 1 : 0);

  const renderChallengeItem = (ch) => {
    const start = parseDateIso(ch.start || todayIso);
    const end = parseDateIso(ch.end || todayIso);
    const totalDays = Math.max(1, Math.round((end - start) / 86400000) + 1);
    const checkedDates = Array.isArray(ch.checkedDates) ? ch.checkedDates : [];
    const checkedSet = new Set(checkedDates);
    const doneCount = checkedDates.length;
    const pct = Math.min(100, Math.round((doneCount / totalDays) * 100));
    const durLabel = totalDays <= 7 ? '1 week' : totalDays <= 14 ? '2 weeks' : totalDays <= 31 ? '1 month' : `${totalDays} days`;
    const tag = ['F', 'G', 'S'].includes(ch.tag) ? ch.tag : 'F';
    const tagFull = tag === 'F' ? 'F · Fuel' : tag === 'G' ? 'G · Glow' : 'S · Spark';

    const maxRenderDays = Math.min(totalDays, 62);
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const dayNames = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
    let lastMonth = -1;
    const dayButtons = [];
    for (let i = 0; i < maxRenderDays; i++) {
      const d = new Date(start.getTime() + i * 86400000);
      const iso = formatDateIso(d);
      const isChecked = checkedSet.has(iso);
      const isToday = iso === todayIso;
      const isFuture = d > todayDate;
      const showMonth = d.getMonth() !== lastMonth;
      lastMonth = d.getMonth();
      const topLabel = showMonth ? monthNames[d.getMonth()] : dayNames[d.getDay()];
      const numLabel = d.getDate();
      dayButtons.push(`
        <button type="button"
          class="cv2-ch-day ${isChecked ? 'is-checked' : ''} ${isToday ? 'is-today' : ''} ${isFuture ? 'is-future' : ''}"
          onclick="toggleCompassChallengeDate('${ch.id}', '${iso}')"
          title="${monthNames[d.getMonth()]} ${numLabel} (${isChecked ? 'Checked — tap to undo' : 'Tap to check off'})"
          aria-pressed="${isChecked ? 'true' : 'false'}">
          <span class="cv2-ch-day-top">${topLabel}</span>
          <span class="cv2-ch-day-num">${isChecked ? '✓' : numLabel}</span>
        </button>
      `);
    }

    return `
      <div class="cv2-ch-item">
        <div class="cv2-ch-top">
          <div class="cv2-ch-title">${escapeHtml(ch.title || 'Challenge')}</div>
          <div class="cv2-ch-badges">
            <span class="cv2-ch-badge tag-${tag}">${tag}</span>
            <span class="cv2-ch-badge dur">${durLabel}</span>
          </div>
        </div>
        <div class="cv2-progress-track">
          <div class="cv2-progress-fill" style="width:${pct}%;"></div>
        </div>
        <div class="cv2-ch-days-grid" role="group" aria-label="Challenge dates">
          ${dayButtons.join('')}
        </div>
        <div class="cv2-ch-foot">
          <span>${doneCount} of ${totalDays} days checked</span>
          <div style="display:flex;align-items:center;gap:10px;">
            <span>${tagFull}</span>
            <button type="button" class="cv2-ch-del" onclick="deleteCompassChallenge('${ch.id}')" title="Remove challenge" aria-label="Remove challenge">×</button>
          </div>
        </div>
      </div>
    `;
  };

  const pillarConfigs = [
    { key: 'fuel', name: 'Fuel', icon: 'coffee' },
    { key: 'glow', name: 'Glow', icon: 'sparkles' },
    { key: 'spark', name: 'Spark', icon: 'flame' }
  ];

  const statusOrder = ['focus', 'maintain', 'not_started', 'parked'];
  const statusLabels = {
    focus: 'In Focus',
    maintain: 'Maintain',
    not_started: 'Not Started',
    parked: 'Parked'
  };

  const pillarsHtml = pillarConfigs.map(cfg => {
    const items = Array.isArray(cv.pillars[cfg.key]) ? cv.pillars[cfg.key] : [];
    const groupsHtml = statusOrder.map(stKey => {
      const grouped = items.filter(it => (it.status || 'not_started') === stKey);
      if (grouped.length === 0) return '';
      const pillsHtml = grouped.map(it => {
        if (stKey === 'focus') {
          return `<button type="button" class="cv2-pill is-focus" onclick="openCompassPillModal('${cfg.key}', '${it.id}')">${escapeHtml(it.title)}</button>`;
        }
        if (stKey === 'maintain') {
          return `<button type="button" class="cv2-pill is-maintain" onclick="openCompassPillModal('${cfg.key}', '${it.id}')"><span class="cv2-pill-dot"></span><span>${escapeHtml(it.title)}</span></button>`;
        }
        return `<button type="button" class="cv2-pill is-dashed" onclick="openCompassPillModal('${cfg.key}', '${it.id}')">${escapeHtml(it.title)}</button>`;
      }).join('');

      return `
        <div class="cv2-status-group">
          <div class="cv2-section-label">${statusLabels[stKey]}</div>
          <div class="cv2-pills-row">${pillsHtml}</div>
        </div>
      `;
    }).join('');

    return `
      <section class="cv2-pillar-card pillar-${cfg.key}" aria-label="${cfg.name}">
        <div class="cv2-pillar-head">
          <div class="cv2-pillar-title-group">
            <i data-lucide="${cfg.icon}" class="cv2-pillar-icon"></i>
            <h2 class="cv2-pillar-name">${cfg.name}</h2>
          </div>
          <button type="button" class="cv2-pillar-add" onclick="promptAddCompassPill('${cfg.key}')">+ Add</button>
        </div>
        ${groupsHtml || `<div style="font-size:12.5px;color:var(--cv2-muted);">No items yet — tap + Add.</div>`}
      </section>
    `;
  }).join('');

  container.innerHTML = `
    <div class="cv2-wrap">

      <!-- Top Header + Prominent Rallying Headline -->
      <header class="cv2-header">
        <div class="cv2-header-top">
          <img src="${avatarImgSrc}" alt="Compass Avatar" class="cv2-mini-avatar" onclick="openCompassAvatarModal()" title="Switch avatar" />
          <span class="cv2-kicker">Compass</span>
        </div>
        <h1 class="cv2-headline" onclick="promptEditCompassHeadline()" title="Tap to edit headline">
          ${escapeHtml(cv.headline || 'I want to look Freaking Amazing!')}
        </h1>
      </header>

      <!-- Main 2-Column Desktop Grid (Single-Column Ordered Stack on Mobile) -->
      <div class="cv2-desktop-grid">
        <div class="cv2-col-left">
          <!-- 1. This Quarter Card -->
          <section class="cv2-card cv2-m-order-1" aria-label="This Quarter">
        <div class="cv2-quarter-top">
          <div class="cv2-quarter-left">
            <span class="cv2-section-label">${compassActiveQuarterId === currentQuarterId ? 'This Quarter' : 'Quarter Plan'}</span>
            <button type="button" class="cv2-word-btn" onclick="promptEditCompassQuarterField('word')" title="Tap to edit One Word">
              ${escapeHtml(activeQ.word || 'Tap to set…')}
            </button>
            <div class="cv2-quarter-range">${escapeHtml(activeQ.label)}</div>
          </div>
          <button type="button" class="cv2-portrait-btn" onclick="openCompassAvatarModal()" title="Tap to switch cartoon portrait" aria-label="Change cartoon portrait">
            ${getCompassAvatarSvg(avatarPreset, 104, 104)}
          </button>
        </div>

            <div class="cv2-quarter-pills">
              ${quarterOrder.map(qk => {
                const q = cv.quarters[qk];
                const isActive = qk === compassActiveQuarterId;
                return `<button type="button" class="cv2-q-pill ${isActive ? 'is-active' : ''}" onclick="selectCompassQuarter('${qk}')">${escapeHtml(q.label)}</button>`;
              }).join('')}
            </div>
          </section>

          <!-- 3. Mantras Strip -->
          <section class="cv2-card cv2-m-order-3" aria-label="Mantras">
            <div class="cv2-card-head" style="margin-bottom:10px;">
              <span class="cv2-section-label">Mantras</span>
              <span style="font-size:11.5px;color:var(--cv2-muted);font-weight:600;">${cv.mantras.length} anchors</span>
            </div>
            <div class="cv2-mantras-wrap">
              ${cv.mantras.map((m, idx) => `
                <span class="cv2-mantra-chip" onclick="promptEditCompassMantra(${idx})" style="cursor:pointer;" title="Tap to edit mantra">${escapeHtml(m)}</span>
              `).join('')}
            </div>
          </section>

          <!-- 4. Midnight Slate Focus Card + 4-Step Tracker -->
          <section class="cv2-focus-card cv2-m-order-4" aria-label="Quarter Focus">
            <div class="cv2-focus-head">
              <div style="min-width:0;flex:1;">
                <div class="cv2-focus-kicker">Focus</div>
                <button type="button" class="cv2-focus-title-btn" onclick="promptEditCompassQuarterField('focus')" title="Tap to edit Focus">
                  ${escapeHtml(activeQ.focus || 'Tap to set focus…')}
                </button>
                <button type="button" class="cv2-focus-sub-btn" onclick="promptEditCompassQuarterField('focusSub')" title="Tap to edit Focus plan">
                  ${escapeHtml(activeQ.focusSub || 'Tap to add formula or plan')}
                </button>
              </div>
              <span class="cv2-focus-counter">${doneSteps} of ${steps.length}</span>
            </div>

            <div class="cv2-steps-grid">
              ${steps.map((step, idx) => {
                const isDone = Boolean(step && step.done);
                const isCurrent = !isDone && idx === firstUndoneIdx;
                return `
                  <button type="button" class="cv2-step-btn ${isDone ? 'is-done' : (isCurrent ? 'is-current' : '')}" onclick="toggleCompassFocusStep(${idx})" title="Tap to mark complete">
                    <span class="cv2-step-circle">${isDone ? '✓' : (idx + 1)}</span>
                    <span class="cv2-step-label">${escapeHtml((step && step.label) || ('Step ' + (idx + 1)))}</span>
                  </button>
                `;
              }).join('')}
            </div>
            <button type="button" class="cv2-steps-edit-link" onclick="promptEditCompassFocusSteps()">Edit steps</button>
          </section>
        </div>

        <div class="cv2-col-right">
          <!-- 2. Grouped Daily Pulse Workspace Tray: Today · Challenge · One a Day -->
          <section class="cv2-daily-tray ${dailyDoneCount === 3 ? 'is-all-done' : ''} cv2-m-order-2" aria-label="Daily Pulse">
            <div class="cv2-tray-header">
              <div class="cv2-group-title-wrap">
                <span class="cv2-group-dot" aria-hidden="true"></span>
                <span class="cv2-group-title">Daily Pulse</span>
                <span class="cv2-daily-badge ${dailyDoneCount === 3 ? 'is-complete' : ''}" title="Daily check-in progress across Today, Challenge & One a Day">
                  ${dailyDoneCount === 3 ? '✓ 3/3 today' : `${dailyDoneCount}/3 today`}
                </span>
              </div>
              <button type="button" class="cv2-group-graph-btn" onclick="openCompassOneADayGraphModal()" title="View Momentum for Today, Challenge & One a Day">
                <i data-lucide="trending-up" style="width:13px;height:13px;"></i>
                <span>Momentum</span>
              </button>
            </div>
            <div class="cv2-card cv2-daily-group">

        <!-- 2a. Today Widget (1 date + stretch-goal quick picks + bulleted box + side check-off) -->
        <div class="cv2-group-section" aria-label="Today">
          <div class="cv2-card-head" style="margin-bottom:6px;">
            <h3 class="cv2-pulse-heading">Today</h3>
            <span class="cv2-date-pill">${escapeHtml(todayLabels.full)}</span>
          </div>
          <div class="cv2-today-guide">
            <span class="cv2-today-guide-text">Stretch beyond Challenge — pick from:</span>
            <div class="cv2-today-picks" role="group" aria-label="Quick pick stretch goal category">
              ${['Steps', 'Rings', 'Food', 'Exercise', 'Hobbies', '06 // The Upgrade', '02 // Me FGS'].map(cat => `
                <button type="button" class="cv2-today-pick-chip" onclick="insertCompassTodayCategory('${cat}', '${todayIso}')">+ ${cat}</button>
              `).join('')}
            </div>
          </div>
          <div class="cv2-today-row">
            <textarea
              id="cv2-today-textarea"
              class="cv2-today-textarea ${todayCheckStats.todayDone ? 'is-done' : ''}"
              rows="3"
              placeholder="• Stretch goal for today (e.g. 15k steps, close all rings)…"
              onfocus="handleCompassTodayFocus(this)"
              onkeydown="handleCompassTodayKeydown(event)"
              oninput="handleCompassTodayInput(this, '${todayIso}', event)"
              onblur="handleCompassTodayBlur(this, '${todayIso}')"
            >${escapeHtml(todayNoteVal)}</textarea>
            <button type="button"
              class="cv2-today-check-tile ${todayCheckStats.todayDone ? 'is-done' : ''}"
              onclick="toggleCompassTodayChecked('${todayIso}')"
              aria-pressed="${todayCheckStats.todayDone ? 'true' : 'false'}"
              title="${todayCheckStats.todayDone ? 'Completed today — tap to undo' : 'Check off Today'}">
              <span class="cv2-today-check-circle">${todayCheckStats.todayDone ? '✓' : ''}</span>
              <span class="cv2-today-check-lbl">${todayCheckStats.todayDone ? 'Done' : 'Check off'}</span>
            </button>
          </div>
          <div class="cv2-today-foot">
            <span id="cv2-today-status">${todayCheckStats.todayDone ? `✓ Checked off · ${todayCheckStats.totalLogged}d total` : `Auto-dated for ${escapeHtml(todayLabels.short)}${todayCheckStats.totalLogged > 0 ? ` · ${todayCheckStats.totalLogged}d done` : ''}`}</span>
            <button type="button" class="cv2-text-action" onclick="addCompassTodayBullet('${todayIso}')">+ Bullet</button>
          </div>
        </div>

        <div class="cv2-group-divider" role="separator"></div>

        <!-- 2b. Personal Challenges -->
        <div class="cv2-group-section" aria-label="Personal Challenges">
          <div class="cv2-card-head" style="margin-bottom:10px;">
            <h3 class="cv2-pulse-heading">Challenge</h3>
            <button type="button" class="cv2-add-btn" onclick="toggleCompassChallengeForm()">
              ${compassChallengeFormOpen ? 'Close' : '+ Add'}
            </button>
          </div>

          <form id="cv2-ch-form" class="cv2-ch-form ${compassChallengeFormOpen ? '' : 'is-hidden'}" onsubmit="submitCompassChallenge(event)">
            <input id="cv2-ch-title" type="text" class="cv2-input" required placeholder="Challenge (e.g. 12k steps a day)" />
            <div class="cv2-ch-row">
              <span style="font-size:12px;color:var(--cv2-muted);font-weight:600;">Pillar tag</span>
              <div style="display:flex;gap:6px;">
                ${['F', 'G', 'S'].map(t => `
                  <button type="button" class="cv2-tag-btn ${compassChallengeDraftTag === t ? 'is-selected' : ''}" onclick="setCompassChallengeTag('${t}')">${t}</button>
                `).join('')}
              </div>
            </div>
            <div class="cv2-ch-dates">
              <div>
                <label class="cv2-ch-field-label" for="cv2-ch-start">Start</label>
                <input id="cv2-ch-start" type="date" class="cv2-input" value="${todayIso}" required onchange="syncCompassChallengeEndDate()" />
              </div>
              <div>
                <label class="cv2-ch-field-label" for="cv2-ch-end">End</label>
                <input id="cv2-ch-end" type="date" class="cv2-input" value="${formatDateIso(new Date(todayDate.getTime() + (compassChallengeDraftDuration - 1) * 86400000))}" required />
              </div>
            </div>
            <div class="cv2-ch-row">
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button type="button" class="cv2-dur-btn" onclick="applyCompassChallengeDuration(7)">1 week</button>
                <button type="button" class="cv2-dur-btn" onclick="applyCompassChallengeDuration(14)">2 weeks</button>
                <button type="button" class="cv2-dur-btn" onclick="applyCompassChallengeDuration(30)">1 month</button>
              </div>
              <button type="submit" class="cv2-save-btn">Save</button>
            </div>
          </form>

          <div class="cv2-ch-list">
            ${cv.challenges.length > 0
              ? cv.challenges.map(renderChallengeItem).join('')
              : `<div style="font-size:13px;color:var(--cv2-muted);">No active challenges yet — tap + Add to start one.</div>`}
          </div>
        </div>

        <div class="cv2-group-divider" role="separator"></div>

        <!-- 2c. One a Day Widget -->
        <div class="cv2-group-section" aria-label="One a Day">
          <div class="cv2-card-head" style="margin-bottom:6px;">
            <div class="cv2-oad-head-left">
              <h3 class="cv2-pulse-heading">One a Day</h3>
              <span class="cv2-oad-streak-pill">${oneADayStats.currentStreak}d streak</span>
            </div>
            <div class="cv2-oad-head-actions">
              <button type="button" class="cv2-oad-today-btn ${oneADayStats.todayDone ? 'is-done' : ''}" onclick="toggleCompassOneADayDate('${todayIso}')">
                ${oneADayStats.todayDone ? '✓ Done today' : 'Mark today'}
              </button>
            </div>
          </div>
          <div class="cv2-oad-sub">One witty sentence a day</div>
          <div class="cv2-oad-days-grid" role="group" aria-label="One a Day last 14 days">
            ${oneADayButtons.join('')}
          </div>
          <div class="cv2-oad-foot">
            <span>${oneADayDoneSinceStart} of ${oneADayElapsedDays} ${oneADayElapsedDays === 1 ? 'day' : 'days'} logged · ${oneADayRateSinceStart}% since ${monthNamesShort[oneADayStartDate.getMonth()]} ${oneADayStartDate.getDate()}</span>
          </div>
        </div>
            </div>
          </section>
        </div>
      </div>

      <!-- 5. Fuel · Glow · Spark Pillar Cards (3-Up Row on Desktop) -->
      <div class="cv2-pillars-grid">
        ${pillarsHtml}
      </div>

    </div>
  `;

  if (window.lucide) {
    lucide.createIcons();
  }

  const todayTa = document.getElementById('cv2-today-textarea');
  if (todayTa) {
    todayTa.style.height = 'auto';
    todayTa.style.height = Math.max(82, todayTa.scrollHeight) + 'px';
  }
}
window.renderCoverHubPage = renderCoverHubPage;

function resizeCompassTodayTextarea(el) {
  if (!el) return;
  el.style.height = 'auto';
  el.style.height = Math.max(82, el.scrollHeight) + 'px';
}

function saveCompassTodayNoteImmediate(todayIso, rawValue) {
  const cv = storage.getCompassV2();
  if (!cv.todayNotes || typeof cv.todayNotes !== 'object') cv.todayNotes = {};
  const cleaned = (rawValue === '•' || rawValue === '• ') ? '' : rawValue;
  if (cleaned.trim()) {
    cv.todayNotes[todayIso] = cleaned;
  } else {
    delete cv.todayNotes[todayIso];
  }
  storage.saveCompassV2(cv);
  const statusEl = document.getElementById('cv2-today-status');
  if (statusEl) statusEl.textContent = cleaned.trim() ? 'Saved' : `Auto-dated for ${getCompassTodayLabels(parseDateIso(todayIso)).short}`;
}

function handleCompassTodayFocus(el) {
  if (!el) return;
  if (!el.value.trim()) {
    el.value = '• ';
    try { el.setSelectionRange(el.value.length, el.value.length); } catch (e) {}
  }
  resizeCompassTodayTextarea(el);
}
window.handleCompassTodayFocus = handleCompassTodayFocus;

function handleCompassTodayKeydown(event) {
  compassTodayShiftEnter = Boolean(event && event.key === 'Enter' && event.shiftKey);
}
window.handleCompassTodayKeydown = handleCompassTodayKeydown;

function handleCompassTodayInput(el, todayIso, event) {
  if (el && event && event.inputType === 'insertLineBreak' && !compassTodayShiftEnter) {
    const pos = el.selectionStart;
    const val = el.value;
    if (pos > 0 && val[pos - 1] === '\n') {
      const prevLineStart = val.lastIndexOf('\n', pos - 2) + 1;
      const prevLine = val.slice(prevLineStart, pos - 1);
      if (prevLine.trim() === '•') {
        // User pressed Enter on an empty bullet — remove the empty bullet and newline
        el.value = val.slice(0, prevLineStart) + val.slice(pos);
        try { el.setSelectionRange(prevLineStart, prevLineStart); } catch (e) {}
      } else {
        // Insert a bullet right after the newline the browser just added
        const bullet = '• ';
        el.value = val.slice(0, pos) + bullet + val.slice(pos);
        const nextPos = pos + bullet.length;
        try { el.setSelectionRange(nextPos, nextPos); } catch (e) {}
      }
    }
  }
  compassTodayShiftEnter = false;
  resizeCompassTodayTextarea(el);
  const statusEl = document.getElementById('cv2-today-status');
  if (statusEl) statusEl.textContent = 'Saving…';
  clearTimeout(compassTodaySaveTimer);
  const val = el.value;
  compassTodaySaveTimer = setTimeout(() => {
    saveCompassTodayNoteImmediate(todayIso, val);
  }, 260);
}
window.handleCompassTodayInput = handleCompassTodayInput;

function handleCompassTodayBlur(el, todayIso) {
  clearTimeout(compassTodaySaveTimer);
  if (!el) return;
  if (el.value === '•' || el.value === '• ') {
    el.value = '';
  }
  saveCompassTodayNoteImmediate(todayIso, el.value);
  resizeCompassTodayTextarea(el);
}
window.handleCompassTodayBlur = handleCompassTodayBlur;

function insertCompassTodayCategory(category, todayIso) {
  const el = document.getElementById('cv2-today-textarea');
  if (!el) return;
  const val = el.value;
  const prefix = `• ${category}: `;
  if (!val.trim() || val.trim() === '•') {
    el.value = prefix;
  } else if (val.endsWith('• ')) {
    el.value = val + `${category}: `;
  } else if (val.endsWith('\n')) {
    el.value = val + prefix;
  } else {
    el.value = val + '\n' + prefix;
  }
  el.focus();
  try { el.setSelectionRange(el.value.length, el.value.length); } catch (e) {}
  handleCompassTodayInput(el, todayIso);
}
window.insertCompassTodayCategory = insertCompassTodayCategory;

function addCompassTodayBullet(todayIso) {
  const el = document.getElementById('cv2-today-textarea');
  if (!el) return;
  const val = el.value;
  if (!val.trim()) {
    el.value = '• ';
  } else if (val.endsWith('\n')) {
    el.value = val + '• ';
  } else if (!val.endsWith('• ')) {
    el.value = val + '\n• ';
  }
  el.focus();
  try { el.setSelectionRange(el.value.length, el.value.length); } catch (e) {}
  handleCompassTodayInput(el, todayIso);
}
window.addCompassTodayBullet = addCompassTodayBullet;

function toggleCompassTodayChecked(dateIso) {
  const cv = storage.getCompassV2();
  if (!Array.isArray(cv.todayCheckedDates)) cv.todayCheckedDates = [];
  const idx = cv.todayCheckedDates.indexOf(dateIso);
  if (idx !== -1) {
    cv.todayCheckedDates.splice(idx, 1);
  } else {
    cv.todayCheckedDates.push(dateIso);
    cv.todayCheckedDates.sort();
  }
  storage.saveCompassV2(cv);
  renderCoverHubPage();
  const graphModal = document.getElementById('modal-compass-oneaday-graph');
  if (graphModal && graphModal.classList.contains('active')) {
    openCompassOneADayGraphModal(compassOneADayGraphRange);
  }
}
window.toggleCompassTodayChecked = toggleCompassTodayChecked;

function toggleCompassOneADayDate(dateIso) {
  const cv = storage.getCompassV2();
  if (!cv.oneADay || typeof cv.oneADay !== 'object') cv.oneADay = { checkedDates: [] };
  if (!Array.isArray(cv.oneADay.checkedDates)) cv.oneADay.checkedDates = [];
  const idx = cv.oneADay.checkedDates.indexOf(dateIso);
  if (idx !== -1) {
    cv.oneADay.checkedDates.splice(idx, 1);
  } else {
    cv.oneADay.checkedDates.push(dateIso);
    cv.oneADay.checkedDates.sort();
  }
  storage.saveCompassV2(cv);
  renderCoverHubPage();
  const graphModal = document.getElementById('modal-compass-oneaday-graph');
  if (graphModal && graphModal.classList.contains('active')) {
    openCompassOneADayGraphModal(compassOneADayGraphRange);
  }
}
window.toggleCompassOneADayDate = toggleCompassOneADayDate;

function setCompassOneADayGraphRange(range) {
  compassOneADayGraphRange = range;
  openCompassOneADayGraphModal(range);
}
window.setCompassOneADayGraphRange = setCompassOneADayGraphRange;

function getCompassMomentumPeriods(todayDate) {
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const y = todayDate.getFullYear();
  const m = todayDate.getMonth();

  // This Week (Sunday through Saturday label, elapsed Sunday through today)
  const weekStart = new Date(todayDate.getTime() - todayDate.getDay() * 86400000);
  weekStart.setHours(12, 0, 0, 0);
  const weekEnd = new Date(weekStart.getTime() + 6 * 86400000);
  const weekRef = weekStart.getMonth() === weekEnd.getMonth()
    ? `${monthNames[weekStart.getMonth()]} ${weekStart.getDate()}–${weekEnd.getDate()}`
    : `${monthNames[weekStart.getMonth()]} ${weekStart.getDate()}–${monthNames[weekEnd.getMonth()]} ${weekEnd.getDate()}`;

  // This Month (1st of month through today)
  const monthStart = new Date(y, m, 1, 12, 0, 0, 0);
  const monthRef = `${monthNames[m]} ${y}`;

  // This Quarter (matches Compass quarters: Q1 Feb-Apr, Q2 May-Jul, Q3 Aug-Oct, Q4 Nov-Jan)
  let qStart;
  let qRef;
  if (m >= 1 && m <= 3) {
    qStart = new Date(y, 1, 1, 12, 0, 0, 0);
    qRef = 'Feb – Apr';
  } else if (m >= 4 && m <= 6) {
    qStart = new Date(y, 4, 1, 12, 0, 0, 0);
    qRef = 'May – Jul';
  } else if (m >= 7 && m <= 9) {
    qStart = new Date(y, 7, 1, 12, 0, 0, 0);
    qRef = 'Aug – Oct';
  } else if (m >= 10) {
    qStart = new Date(y, 10, 1, 12, 0, 0, 0);
    qRef = 'Nov – Jan';
  } else {
    qStart = new Date(y - 1, 10, 1, 12, 0, 0, 0); // Jan belongs to Nov-Jan Q4
    qRef = 'Nov – Jan';
  }

  // YTD (Jan 1 through today)
  const ytdStart = new Date(y, 0, 1, 12, 0, 0, 0);
  const ytdRef = `Jan – ${monthNames[m]} ${y}`;

  return [
    { key: 'week', label: 'Week', ref: weekRef, start: weekStart },
    { key: 'month', label: 'Month', ref: monthRef, start: monthStart },
    { key: 'quarter', label: 'Quarter', ref: qRef, start: qStart },
    { key: 'ytd', label: 'YTD', ref: ytdRef, start: ytdStart }
  ];
}

function buildCompassMomentumBarChart({ title, subtitle, checkedDates, todayDate, badgeClass, clockStartIso }) {
  const stats = computeCompassOneADayStats(checkedDates, todayDate);
  const todayIso = formatDateIso(todayDate);
  const periods = getCompassMomentumPeriods(todayDate);
  let clockStartDate = null;
  if (clockStartIso) {
    clockStartDate = parseDateIso(clockStartIso);
    clockStartDate.setHours(12, 0, 0, 0);
  }

  const barsHtml = periods.map(p => {
    const effStart = (clockStartDate && clockStartDate > p.start) ? clockStartDate : p.start;
    const startIso = formatDateIso(effStart);
    const totalDays = Math.max(1, Math.round((todayDate.getTime() - effStart.getTime()) / 86400000) + 1);
    let doneDays = 0;
    stats.validSorted.forEach(iso => {
      if (iso >= startIso && iso <= todayIso) doneDays++;
    });
    const pct = Math.min(100, Math.round((doneDays / totalDays) * 100));
    const fillHeight = doneDays > 0 ? Math.max(6, pct) : 0;

    return `
      <div class="cv2-mom-bar-col" title="${p.label} (${p.ref}): ${doneDays} of ${totalDays} days (${pct}%)">
        <span class="cv2-mom-bar-pct ${badgeClass}">${pct}%</span>
        <div class="cv2-mom-bar-track">
          <div class="cv2-mom-bar-fill ${badgeClass}" style="height:${fillHeight}%;"></div>
        </div>
        <span class="cv2-mom-bar-lbl">${p.label}</span>
        <span class="cv2-mom-bar-ref">${escapeHtml(p.ref)}</span>
        <span class="cv2-mom-bar-frac">${doneDays}/${totalDays}</span>
      </div>
    `;
  }).join('');

  return `
    <div class="cv2-perf-block">
      <div class="cv2-perf-block-head">
        <div class="cv2-perf-block-title-row">
          <span class="cv2-perf-dot ${badgeClass}" aria-hidden="true"></span>
          <span class="cv2-perf-block-title">${escapeHtml(title)}</span>
          ${subtitle ? `<span class="cv2-perf-block-sub">${escapeHtml(subtitle)}</span>` : ''}
        </div>
        <div class="cv2-perf-mini-stats">
          <span><strong>${stats.totalLogged}d</strong> total</span>
          <span>·</span>
          <span class="cv2-perf-rate ${badgeClass}">${stats.currentStreak}d streak</span>
        </div>
      </div>
      <div class="cv2-mom-chart-card">
        <div class="cv2-mom-bars-grid">
          ${barsHtml}
        </div>
      </div>
    </div>
  `;
}

function openCompassOneADayGraphModal() {
  const cv = storage.getCompassV2();
  const todayChecked = Array.isArray(cv.todayCheckedDates) ? cv.todayCheckedDates : [];
  const oneADayChecked = (cv.oneADay && Array.isArray(cv.oneADay.checkedDates)) ? cv.oneADay.checkedDates : [];
  const challengeCheckedSet = new Set();
  (Array.isArray(cv.challenges) ? cv.challenges : []).forEach(ch => {
    if (ch && Array.isArray(ch.checkedDates)) {
      ch.checkedDates.forEach(d => challengeCheckedSet.add(d));
    }
  });
  const challengeChecked = Array.from(challengeCheckedSet).sort();
  const activeChallengeCount = Array.isArray(cv.challenges) ? cv.challenges.length : 0;

  const todayDate = new Date();
  todayDate.setHours(12, 0, 0, 0);

  let modal = document.getElementById('modal-compass-oneaday-graph');
  if (!modal) {
    modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.id = 'modal-compass-oneaday-graph';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Daily Pulse Momentum');
    modal.setAttribute('onclick', 'if(event.target === this) closeAllModals()');
    document.body.appendChild(modal);
  }

  const todayChartHtml = buildCompassMomentumBarChart({
    title: 'Today',
    subtitle: 'Daily check-off',
    checkedDates: todayChecked,
    todayDate,
    badgeClass: 'is-violet'
  });

  const oneADayStartIso = (cv.oneADay && typeof cv.oneADay.startDate === 'string') ? cv.oneADay.startDate : '2026-12-27';
  const oneADayChartHtml = buildCompassMomentumBarChart({
    title: 'One a Day',
    subtitle: 'One witty sentence a day',
    checkedDates: oneADayChecked,
    todayDate,
    badgeClass: 'is-teal',
    clockStartIso: oneADayStartIso
  });

  const challengeChartHtml = buildCompassMomentumBarChart({
    title: 'Challenge',
    subtitle: activeChallengeCount === 1 ? (cv.challenges[0].title || '1 active') : `${activeChallengeCount} active`,
    checkedDates: challengeChecked,
    todayDate,
    badgeClass: 'is-indigo'
  });

  modal.innerHTML = `
    <div class="modal-card cv2-graph-modal">
      <div class="modal-header">
        <div>
          <h3 style="margin:0;">Daily Pulse · Momentum</h3>
          <div style="font-size:12px;color:var(--cv2-muted);margin-top:2px;">Done days across Week · Month · Quarter · YTD</div>
        </div>
        <button class="icon-btn" onclick="closeAllModals()" aria-label="Close"><i data-lucide="x"></i></button>
      </div>

      <div class="cv2-perf-stack">
        ${todayChartHtml}
        ${challengeChartHtml}
        ${oneADayChartHtml}
      </div>
    </div>
  `;

  if (window.lucide) lucide.createIcons();
  if (typeof openModal === 'function') openModal('modal-compass-oneaday-graph');
  else modal.classList.add('active');
}
window.openCompassOneADayGraphModal = openCompassOneADayGraphModal;

function selectCompassQuarter(qId) {
  compassActiveQuarterId = qId;
  renderCoverHubPage();
}
window.selectCompassQuarter = selectCompassQuarter;

function promptEditCompassHeadline() {
  const cv = storage.getCompassV2();
  const next = prompt('Edit Compass headline:', cv.headline || '');
  if (next !== null && next.trim()) {
    cv.headline = next.trim();
    storage.saveCompassV2(cv);
    renderCoverHubPage();
  }
}
window.promptEditCompassHeadline = promptEditCompassHeadline;

function promptEditCompassQuarterField(field) {
  const cv = storage.getCompassV2();
  const q = cv.quarters[compassActiveQuarterId];
  if (!q) return;
  const labels = { word: 'One Word', focus: 'One Focus', focusSub: 'Focus Subtitle / Plan' };
  const next = prompt(`Edit ${labels[field] || field} (${q.label}):`, q[field] || '');
  if (next !== null) {
    q[field] = next.trim();
    storage.saveCompassV2(cv);
    renderCoverHubPage();
  }
}
window.promptEditCompassQuarterField = promptEditCompassQuarterField;

function toggleCompassFocusStep(idx) {
  const cv = storage.getCompassV2();
  const q = cv.quarters[compassActiveQuarterId];
  if (!q || !Array.isArray(q.steps) || !q.steps[idx]) return;
  q.steps[idx].done = !q.steps[idx].done;
  storage.saveCompassV2(cv);
  renderCoverHubPage();
}
window.toggleCompassFocusStep = toggleCompassFocusStep;

function promptEditCompassFocusSteps() {
  const cv = storage.getCompassV2();
  const q = cv.quarters[compassActiveQuarterId];
  if (!q) return;
  const current = (q.steps || []).map(s => s.label).join(', ');
  const next = prompt(`Edit the 4 steps for ${q.label} (comma-separated):`, current);
  if (next !== null && next.trim()) {
    const parts = next.split(',').map(s => s.trim()).filter(Boolean).slice(0, 4);
    while (parts.length < 4) parts.push(`Step ${parts.length + 1}`);
    q.steps = parts.map((label, i) => ({
      label,
      done: Boolean(q.steps && q.steps[i] && q.steps[i].done)
    }));
    storage.saveCompassV2(cv);
    renderCoverHubPage();
  }
}
window.promptEditCompassFocusSteps = promptEditCompassFocusSteps;

function promptEditCompassMantra(idx) {
  const cv = storage.getCompassV2();
  if (!cv.mantras || cv.mantras[idx] === undefined) return;
  const next = prompt('Edit mantra:', cv.mantras[idx]);
  if (next !== null && next.trim()) {
    cv.mantras[idx] = next.trim();
    storage.saveCompassV2(cv);
    renderCoverHubPage();
  }
}
window.promptEditCompassMantra = promptEditCompassMantra;

function toggleCompassChallengeForm() {
  compassChallengeFormOpen = !compassChallengeFormOpen;
  renderCoverHubPage();
}
window.toggleCompassChallengeForm = toggleCompassChallengeForm;

function setCompassChallengeTag(tag) {
  compassChallengeDraftTag = tag;
  document.querySelectorAll('#cv2-ch-form .cv2-tag-btn').forEach(btn => {
    btn.classList.toggle('is-selected', btn.textContent.trim() === tag);
  });
}
window.setCompassChallengeTag = setCompassChallengeTag;

function applyCompassChallengeDuration(days) {
  compassChallengeDraftDuration = days;
  const startEl = document.getElementById('cv2-ch-start');
  const endEl = document.getElementById('cv2-ch-end');
  if (!startEl || !endEl) return;
  const base = startEl.value ? parseDateIso(startEl.value) : new Date();
  const end = new Date(base.getTime());
  end.setDate(end.getDate() + days - 1);
  endEl.value = formatDateIso(end);
}
window.applyCompassChallengeDuration = applyCompassChallengeDuration;

function syncCompassChallengeEndDate() {
  if (compassChallengeDraftDuration) {
    applyCompassChallengeDuration(compassChallengeDraftDuration);
  }
}
window.syncCompassChallengeEndDate = syncCompassChallengeEndDate;

function submitCompassChallenge(event) {
  event.preventDefault();
  const titleEl = document.getElementById('cv2-ch-title');
  const startEl = document.getElementById('cv2-ch-start');
  const endEl = document.getElementById('cv2-ch-end');
  const title = titleEl ? titleEl.value.trim() : '';
  const start = startEl ? startEl.value : '';
  const end = endEl ? endEl.value : '';
  if (!title || !start || !end) return;

  const cv = storage.getCompassV2();
  cv.challenges.unshift({
    id: 'ch-' + Date.now(),
    title,
    tag: compassChallengeDraftTag,
    start,
    end,
    checkedDates: []
  });
  storage.saveCompassV2(cv);
  compassChallengeFormOpen = false;
  renderCoverHubPage();
  if (typeof showToast === 'function') showToast('✓ Challenge added');
}
window.submitCompassChallenge = submitCompassChallenge;

function toggleCompassChallengeDate(chId, dateIso) {
  const cv = storage.getCompassV2();
  const ch = (cv.challenges || []).find(c => c.id === chId);
  if (!ch) return;
  if (!Array.isArray(ch.checkedDates)) ch.checkedDates = [];
  const idx = ch.checkedDates.indexOf(dateIso);
  if (idx !== -1) {
    ch.checkedDates.splice(idx, 1);
  } else {
    ch.checkedDates.push(dateIso);
    ch.checkedDates.sort();
  }
  storage.saveCompassV2(cv);
  renderCoverHubPage();
}
window.toggleCompassChallengeDate = toggleCompassChallengeDate;

function deleteCompassChallenge(chId) {
  const cv = storage.getCompassV2();
  cv.challenges = cv.challenges.filter(c => c.id !== chId);
  if (!Array.isArray(cv.deletedChallengeIds)) cv.deletedChallengeIds = [];
  if (!cv.deletedChallengeIds.includes(chId)) cv.deletedChallengeIds.push(chId);
  storage.saveCompassV2(cv);
  renderCoverHubPage();
}
window.deleteCompassChallenge = deleteCompassChallenge;

function promptAddCompassPill(pillarKey) {
  const names = { fuel: 'Fuel', glow: 'Glow', spark: 'Spark' };
  const title = prompt(`Add item to ${names[pillarKey] || pillarKey}:`);
  if (!title || !title.trim()) return;
  const cv = storage.getCompassV2();
  if (!Array.isArray(cv.pillars[pillarKey])) cv.pillars[pillarKey] = [];
  cv.pillars[pillarKey].push({
    id: 'p-' + Date.now(),
    title: title.trim(),
    status: 'not_started'
  });
  storage.saveCompassV2(cv);
  renderCoverHubPage();
}
window.promptAddCompassPill = promptAddCompassPill;

function openCompassPillModal(pillarKey, itemId) {
  const cv = storage.getCompassV2();
  const list = cv.pillars[pillarKey] || [];
  const item = list.find(i => i.id === itemId);
  if (!item) return;

  let modal = document.getElementById('modal-compass-pill');
  if (!modal) {
    modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.id = 'modal-compass-pill';
    modal.setAttribute('onclick', 'if(event.target === this) closeAllModals()');
    document.body.appendChild(modal);
  }

  const statuses = [
    { key: 'focus', label: 'In Focus' },
    { key: 'maintain', label: 'Maintain' },
    { key: 'not_started', label: 'Not Started' },
    { key: 'parked', label: 'Parked' }
  ];

  modal.innerHTML = `
    <div class="modal-card" style="max-width:420px;">
      <div class="modal-header">
        <h3>${escapeHtml(item.title)}</h3>
        <button class="icon-btn" onclick="closeAllModals()" aria-label="Close"><i data-lucide="x"></i></button>
      </div>
      <div style="display:flex;flex-direction:column;gap:14px;">
        <div>
          <label class="form-label">Status</label>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px;">
            ${statuses.map(st => `
              <button type="button"
                onclick="updateCompassPillStatus('${pillarKey}', '${itemId}', '${st.key}')"
                class="btn ${item.status === st.key ? 'btn-primary' : 'btn-secondary'}"
                style="justify-content:center;">
                ${st.label}
              </button>
            `).join('')}
          </div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;padding-top:8px;border-top:1px solid var(--border-light);">
          <button type="button" class="btn btn-secondary" style="color:var(--danger);" onclick="deleteCompassPill('${pillarKey}', '${itemId}')">Delete</button>
          <button type="button" class="btn btn-secondary" onclick="renameCompassPill('${pillarKey}', '${itemId}')">Rename</button>
        </div>
      </div>
    </div>
  `;

  if (window.lucide) lucide.createIcons();
  if (typeof openModal === 'function') openModal('modal-compass-pill');
  else modal.classList.add('active');
}
window.openCompassPillModal = openCompassPillModal;

function updateCompassPillStatus(pillarKey, itemId, nextStatus) {
  const cv = storage.getCompassV2();
  const item = (cv.pillars[pillarKey] || []).find(i => i.id === itemId);
  if (item) {
    item.status = nextStatus;
    storage.saveCompassV2(cv);
  }
  if (typeof closeAllModals === 'function') closeAllModals();
  renderCoverHubPage();
}
window.updateCompassPillStatus = updateCompassPillStatus;

function renameCompassPill(pillarKey, itemId) {
  const cv = storage.getCompassV2();
  const item = (cv.pillars[pillarKey] || []).find(i => i.id === itemId);
  if (!item) return;
  const next = prompt('Rename item:', item.title);
  if (next !== null && next.trim()) {
    item.title = next.trim();
    storage.saveCompassV2(cv);
  }
  if (typeof closeAllModals === 'function') closeAllModals();
  renderCoverHubPage();
}
window.renameCompassPill = renameCompassPill;

function deleteCompassPill(pillarKey, itemId) {
  const cv = storage.getCompassV2();
  cv.pillars[pillarKey] = (cv.pillars[pillarKey] || []).filter(i => i.id !== itemId);
  storage.saveCompassV2(cv);
  if (typeof closeAllModals === 'function') closeAllModals();
  renderCoverHubPage();
}
window.deleteCompassPill = deleteCompassPill;

function promptEditSeasonFocus() {
  const current = (typeof localStorage !== 'undefined' && localStorage.getItem('BOL_COVER_SEASON_FOCUS')) || '';
  const cleanCurrent = (current === 'Calm Mastery, Health Baseline & Vitality') ? '' : current;
  const updated = prompt('Edit Focus Theme (leave blank to remove):', cleanCurrent);
  if (updated !== null) {
    try {
      if (updated.trim()) {
        localStorage.setItem('BOL_COVER_SEASON_FOCUS', updated.trim());
      } else {
        localStorage.removeItem('BOL_COVER_SEASON_FOCUS');
      }
    } catch (e) {}
    renderCoverHubPage();
  }
}
window.promptEditSeasonFocus = promptEditSeasonFocus;

function openCompassAvatarModal() {
  let modal = document.getElementById('modal-compass-avatar');
  if (!modal) {
    modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.id = 'modal-compass-avatar';
    modal.setAttribute('onclick', 'if(event.target === this) closeAllModals()');
    document.body.appendChild(modal);
  }

  const currentPreset = getActiveCompassAvatarPreset();
  const options = [
    {
      id: 'img-renewed',
      title: 'Renewed (Custom Portrait)',
      badge: 'Active · Quarter Focus Word',
      desc: 'Hand-drawn watercolor portrait in a structured lavender blazer with misty eucalyptus morning light.'
    },
    {
      id: 'ghibli-anime',
      title: 'Studio Ghibli / Lofi Anime',
      badge: 'Active Choice · Medium Skin & Dark Eyes',
      desc: 'Warm golden-honey skin tone, deep dark obsidian anime eyes with sparkle catchlights, soft bob & lilac studio headphones.'
    },
    {
      id: 'img-ghibli',
      title: 'Studio Ghibli (Full Art Edition)',
      badge: 'Illustrated Watercolor Art',
      desc: 'Serene watercolor hand-drawn anime portrait with cozy ambient indoor lighting, lush plants & lilac headphones.'
    },
    {
      id: 'headphones-shades',
      title: 'Headphones + Cat-Eye Shades',
      badge: 'Chic Sass · Zero Awkward Eyes',
      desc: 'Lilac studio headphones, sleek dark bob, high-fashion cat-eye sunglasses with purple lens reflection & berry smile.'
    },
    {
      id: 'faceless-nordic',
      title: 'Minimalist Faceless Nordic',
      badge: 'Notion / Editorial · Cleanest',
      desc: 'Contemporary Scandinavian lifestyle silhouette with arched brows, rosy blush, sleek bob & headphones. No uncanny eyes.'
    },
    {
      id: 'headphones-bob-zen',
      title: 'Lofi Peace (Closed Smiling Lashes)',
      badge: 'Serene Focus · Zen Vibe',
      desc: 'Eyes peacefully closed in listening bliss with delicate downward curved smiling lashes. Completely calm & sweet.'
    },
    {
      id: 'chic-wire-glasses',
      title: 'Chic Wireframe Glasses',
      badge: 'Smart & Poised · Intellectual',
      desc: 'Rose-lilac wireframe glasses, soft natural gaze, cute blush, dark bob with fringe & studio headphones.'
    },
    {
      id: 'nordic-compass-astral',
      title: 'Nordic Astral Compass',
      badge: 'Celestial Prism · Pure Serenity',
      desc: 'Luminous royal violet and teal compass rose emblem with radiant prism jewel. Abstract & timeless mascot.'
    },
    {
      id: 'headphones-bob',
      title: 'Headphones with Bob (Radiant Eyes)',
      badge: 'Almond Eyes · Open Gaze',
      desc: 'Lilac studio headphones, sleek dark bob with fringe, almond eyes with white sclera & sparkle catchlights.'
    },
    {
      id: 'aviator',
      title: 'The Glam Aviators',
      badge: 'Classic · Statement Cool',
      desc: 'Oversized glossy lavender-tinted dark shades, curtain bangs, relaxed waves & violet knit.'
    },
    {
      id: 'bob',
      title: 'The Parisian Bob',
      badge: 'Chic · Silk Headband',
      desc: 'Sleek chin-length bob, royal violet silk padded headband with highlight, silver hoop earring & radiant eyes.'
    }
  ];

  modal.innerHTML = `
    <div class="modal-card modal-card-wide" style="max-width: 680px;">
      <div class="modal-header">
        <div style="display:flex;align-items:center;gap:8px;">
          <span style="font-size:1.2rem;">✨</span>
          <h3>Choose Compass Cartoon Avatar</h3>
        </div>
        <button class="icon-btn" onclick="closeAllModals()" aria-label="Close"><i data-lucide="x"></i></button>
      </div>
      <p style="font-size:13px;color:var(--text-muted,#6B6785);margin:4px 0 14px;">Select your preferred cartoon personality and aesthetic for the Compass header.</p>
      <div class="avatar-options-grid">
        ${options.map(opt => `
          <div class="avatar-option-card ${opt.id === currentPreset ? 'is-active' : ''}" onclick="selectCompassAvatar('${opt.id}')">
            <div class="avatar-preview-box">
              ${getCompassAvatarSvg(opt.id, 64, 70)}
            </div>
            <span class="badge" style="font-size:10px;font-weight:700;color:#7C3AED;background:#EDE9FE;padding:2px 8px;border-radius:999px;">${opt.badge}</span>
            <div class="avatar-option-title">${opt.title}</div>
            <div class="avatar-option-desc">${opt.desc}</div>
            <button class="avatar-option-btn">${opt.id === currentPreset ? '✓ Selected' : 'Choose'}</button>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  if (typeof lucide !== 'undefined' && lucide.createIcons) {
    lucide.createIcons();
  }
  if (typeof openModal === 'function') {
    openModal('modal-compass-avatar');
  } else {
    modal.classList.add('active');
  }
}

function selectCompassAvatar(presetId) {
  try {
    localStorage.setItem('BOL_COMPASS_AVATAR_PRESET', presetId);
  } catch (e) {}
  if (typeof closeAllModals === 'function') {
    closeAllModals();
  } else {
    const m = document.getElementById('modal-compass-avatar');
    if (m) m.classList.remove('active');
  }
  renderCoverHubPage();
  if (typeof showToast === 'function') {
    showToast('✓ Compass Avatar updated!');
  }
}
window.openCompassAvatarModal = openCompassAvatarModal;
window.selectCompassAvatar = selectCompassAvatar;

/* --------------------------------------------------------------------------
   Unified Life Architecture Card Renderer & Handlers
   -------------------------------------------------------------------------- */
function getDomainThemeClass(camp) {
  const meta = getCampaignCategoryMeta(camp);
  return meta.theme;
}
window.getDomainThemeClass = getDomainThemeClass;

function getCampaignCategoryMeta(camp) {
  const t = (camp.title || camp.id || '').toLowerCase();
  if (t.includes('school') || t.includes('iep') || t.includes('ood') || t.includes('windsor')) {
    return {
      tag: 'ED',
      name: 'School & IEP',
      theme: 'ED',
      dotColor: '#8B7FD6',
      summerTheme: 'theme-lavender',
      accentColor: '#6C2E7B',
      icon: 'graduation-cap',
      badgeClass: 'budget-badge-violet'
    };
  }
  if (t.includes('surgery') || t.includes('health') || t.includes('doctor') || t.includes('clinic')) {
    return {
      tag: 'HEALTH',
      name: 'Health & Surgery',
      theme: 'HEALTH',
      dotColor: '#7DB8FF',
      summerTheme: 'theme-sky',
      accentColor: '#0D3B66',
      icon: 'heart-pulse',
      badgeClass: 'budget-badge-sky'
    };
  }
  if (t.includes('oon') || t.includes('reimb') || t.includes('claim') || t.includes('superbill') || t.includes('finan') || t.includes('money') || t.includes('tax') || t.includes('budget')) {
    return {
      tag: 'FIN',
      name: 'Finance & Claims',
      theme: 'FIN',
      dotColor: '#E75480',
      summerTheme: 'theme-rose',
      accentColor: '#E75480',
      icon: 'receipt',
      badgeClass: 'budget-badge-rose'
    };
  }
  if (t.includes('home') || t.includes('declutter') || t.includes('room') || t.includes('closet')) {
    return {
      tag: 'HOME',
      name: 'Home Declutter',
      theme: 'HOME',
      dotColor: '#FF8A5B',
      summerTheme: 'theme-coral',
      accentColor: '#FF8A5B',
      icon: 'home',
      badgeClass: 'budget-badge-coral'
    };
  }
  if (t.includes('food') || t.includes('nutri') || t.includes('meal') || t.includes('diet') || t.includes('cook') || t.includes('grow')) {
    return {
      tag: 'GROW',
      name: 'Growth & Nutrition',
      theme: 'GROW',
      dotColor: '#FF8A5B',
      summerTheme: 'theme-coral',
      accentColor: '#FF8A5B',
      icon: 'sprout',
      badgeClass: 'budget-badge-coral'
    };
  }
  if (camp.cat && ['ED', 'HEALTH', 'FIN', 'HOME', 'CARE', 'GROW'].includes(camp.cat)) {
    const catMap = {
      ED: { name: 'Education & IEP', summerTheme: 'theme-lavender', accentColor: '#6C2E7B', icon: 'graduation-cap', badgeClass: 'budget-badge-violet', dotColor: '#8B7FD6' },
      HEALTH: { name: 'Health & Wellness', summerTheme: 'theme-sky', accentColor: '#0D3B66', icon: 'heart-pulse', badgeClass: 'budget-badge-sky', dotColor: '#7DB8FF' },
      FIN: { name: 'Finance & Claims', summerTheme: 'theme-rose', accentColor: '#E75480', icon: 'receipt', badgeClass: 'budget-badge-rose', dotColor: '#E75480' },
      HOME: { name: 'Home & Space', summerTheme: 'theme-coral', accentColor: '#FF8A5B', icon: 'home', badgeClass: 'budget-badge-coral', dotColor: '#FF8A5B' },
      GROW: { name: 'Growth & Learning', summerTheme: 'theme-coral', accentColor: '#FF8A5B', icon: 'sprout', badgeClass: 'budget-badge-coral', dotColor: '#FF8A5B' },
      CARE: { name: 'Self Care & Routine', summerTheme: 'theme-rose', accentColor: '#E75480', icon: 'sparkles', badgeClass: 'budget-badge-rose', dotColor: '#E75480' }
    };
    const m = catMap[camp.cat] || catMap.CARE;
    return { tag: camp.cat, theme: camp.cat, ...m };
  }
  return {
    tag: 'CARE',
    name: 'Self Care & Routine',
    theme: 'CARE',
    dotColor: '#E75480',
    summerTheme: 'theme-rose',
    accentColor: '#E75480',
    icon: 'sparkles',
    badgeClass: 'budget-badge-rose'
  };
}
window.getCampaignCategoryMeta = getCampaignCategoryMeta;

function resolveCampaignTools(camp) {
  const tools = camp.tools || {};
  const isArr = Array.isArray(tools);
  const findInArr = (fn) => isArr ? tools.find(fn) : null;
  const campTitle = camp.title || '';

  let margoAction = 'margo';
  let margoLabel = campTitle;
  if (!isArr && tools.margo) {
    margoAction = tools.margo.action || 'margo';
    margoLabel = tools.margo.label || campTitle;
  } else if (isArr) {
    const m = findInArr(t => t.action || t.isRoadmap || String(t.label || t).toLowerCase().includes('margo') || String(t.label || t).toLowerCase().includes('checkpoint'));
    if (m) {
      margoAction = m.action || (m.isRoadmap ? 'school-plan' : 'margo');
      margoLabel = m.label || campTitle;
    }
  }

  let noteQuery = `# ${campTitle.toUpperCase().replace(/[^A-Z0-9_ ]/g, '')}`;
  if (!isArr && tools.apple && tools.apple.noteQuery) {
    noteQuery = tools.apple.noteQuery;
  } else if (isArr) {
    const a = findInArr(t => t.noteQuery || String(t.label || t).toLowerCase().includes('note'));
    if (a && a.noteQuery) noteQuery = a.noteQuery;
  }

  let driveFolder = campTitle;
  if (!isArr && tools.google && tools.google.folder) {
    driveFolder = tools.google.folder;
  } else if (isArr) {
    const g = findInArr(t => t.folder || String(t.label || t).toLowerCase().includes('drive'));
    if (g && g.folder) driveFolder = g.folder;
  }

  let thingsQuery = campTitle;
  if (!isArr && tools.things && tools.things.query) {
    thingsQuery = tools.things.query;
  } else if (isArr) {
    const t = findInArr(t => t.query || String(t.label || t).toLowerCase().includes('things'));
    if (t && t.query) thingsQuery = t.query;
  }

  let emailQuery = campTitle;
  if (!isArr && tools.email && tools.email.emailQuery) {
    emailQuery = tools.email.emailQuery;
  } else if (isArr) {
    const e = findInArr(t => t.emailQuery || String(t.label || t).toLowerCase().includes('gmail') || String(t.label || t).toLowerCase().includes('email'));
    if (e && e.emailQuery) emailQuery = e.emailQuery;
  }

  return {
    margoAction,
    margoLabel,
    noteQuery,
    driveFolder,
    thingsQuery,
    emailQuery
  };
}
window.resolveCampaignTools = resolveCampaignTools;

function renderUnifiedCampaignCard(camp, tier) {
  const isNow = tier === 'now';
  const isHaircare = (camp.id === 'camp-haircare' || (camp.title || '').toLowerCase().trim() === 'haircare');
  const isSurgery = (camp.id === 'camp-surgery' || (camp.title || '').toLowerCase().trim() === 'surgery');
  const isOon = (camp.id === 'camp-oon' || (camp.title || '').toLowerCase().includes('oon') || (camp.title || '').toLowerCase().includes('reimburse'));
  const catMeta = getCampaignCategoryMeta(camp);

  // Normalize display title for Z school & oon to match Compass design cleanly while preserving custom titles
  let displayTitle = camp.title || '';
  if (camp.id === 'camp-school' && displayTitle.toLowerCase().includes('z school')) {
    displayTitle = 'Z school & IEP';
  } else if (camp.id === 'camp-oon' || displayTitle.toLowerCase().includes('reimb') || displayTitle.toLowerCase() === 'oon reimbrsement') {
    displayTitle = 'oon';
  }

  // Normalize status: IP, Maintain, NS
  let statusKey = String(camp.status || (isHaircare ? 'Maintain' : (isNow ? 'IP' : 'NS'))).trim();
  if (isHaircare && (!camp.status || camp.status === 'IP')) statusKey = 'Maintain';
  else if (statusKey === 'strike' || statusKey.toLowerCase() === 'ip' || statusKey === 'active') statusKey = 'IP';
  else if (statusKey === 'ondeck' || statusKey === 'waiting' || statusKey.toLowerCase() === 'ns') statusKey = 'NS';
  else if (statusKey === 'review' || statusKey.toLowerCase() === 'maintain') statusKey = 'Maintain';
  else if (!['IP', 'NS', 'Maintain'].includes(statusKey)) statusKey = isNow ? 'IP' : 'NS';

  const statusNames = { IP: 'In progress', Maintain: 'Maintain', NS: 'Not started' };
  const statusLabel = statusKey === 'Maintain' ? 'Maintain' : statusKey;
  const statusBtnHtml = `
    <button type="button"
            class="mc-status ${statusKey}"
            aria-label="Status: ${statusNames[statusKey] || statusKey}. Tap to change"
            onclick="cycleCampaignStatus('${camp.id}', event)">
      <i></i>${statusLabel}
    </button>
  `;

  const escapedTitleForJs = escapeHtml((camp.title || '').replace(/'/g, "\\'"));
  const xBtnHtml = `
    <button type="button"
            class="mc-x"
            aria-label="Remove ${escapeHtml(displayTitle)}"
            onclick="deleteCampaignAction('${camp.id}', '${tier}')">×</button>
  `;

  if (!isNow) {
    return `
      <div class="mc-lr ${catMeta.tag} ${statusKey === 'Maintain' ? 'is-maintain' : ''}">
        <span class="mc-dot" aria-hidden="true" style="background: ${catMeta.dotColor || '#E75480'}"></span>
        <span class="mc-nm" onclick="promptEditCampaignTitle('${camp.id}', '${escapedTitleForJs}')" title="Tap to edit title" style="cursor:pointer">${escapeHtml(displayTitle)}</span>
        <button type="button" class="mc-mv" aria-label="Move ${escapeHtml(displayTitle)} to now" onclick="moveCampaignAction('${camp.id}', 'later', 'now')">+ Now</button>
        ${xBtnHtml}
      </div>
    `;
  }

  return `
    <article class="mc-fc ${catMeta.tag} ${catMeta.summerTheme} ${statusKey === 'Maintain' ? 'is-maintain' : ''}">
      <div class="mc-fc-top">
        <div class="mc-fc-head-left">
          <span class="budget-badge ${catMeta.badgeClass}">${catMeta.tag}</span>
          <h3 class="mc-fc-title" onclick="promptEditCampaignTitle('${camp.id}', '${escapedTitleForJs}')" title="Tap to edit title" style="cursor:pointer">${escapeHtml(displayTitle)}</h3>
        </div>
        <div class="mc-top-actions">
          ${statusBtnHtml}
          <span class="mc-sep" aria-hidden="true"></span>
          <button type="button" class="mc-mv" aria-label="Move ${escapeHtml(displayTitle)} to later" onclick="moveCampaignAction('${camp.id}', 'now', 'later')">Later →</button>
        </div>
      </div>
    </article>
  `;
}
window.renderUnifiedCampaignCard = renderUnifiedCampaignCard;

function cycleCampaignStatus(campId, event) {
  if (event) event.stopPropagation();
  if (typeof storage === 'undefined') return;
  const campaigns = storage.getCoverCampaigns();
  let camp = campaigns.now.find(x => x.id === campId) || campaigns.later.find(x => x.id === campId);
  if (!camp) return;

  const statusNext = { IP: 'Maintain', Maintain: 'NS', NS: 'IP' };
  let currentKey = camp.status || 'IP';
  if (currentKey === 'strike' || currentKey === 'active') currentKey = 'IP';
  else if (currentKey === 'ondeck' || currentKey === 'waiting') currentKey = 'NS';
  else if (currentKey === 'review') currentKey = 'Maintain';

  const nextStatus = statusNext[currentKey] || 'IP';
  storage.updateCoverCampaignStatus(campId, nextStatus);
  renderCoverHubPage();
}
window.cycleCampaignStatus = cycleCampaignStatus;

function moveCampaignAction(campId, fromTier, toTier) {
  if (typeof storage !== 'undefined') {
    storage.moveCoverCampaign(campId, fromTier, toTier);
    renderCoverHubPage();
  }
}
window.moveCampaignAction = moveCampaignAction;

function deleteCampaignAction(campId, tier) {
  if (typeof storage !== 'undefined') {
    const campaigns = storage.getCoverCampaigns();
    const arr = campaigns[tier] || [];
    const idx = arr.findIndex(x => x.id === campId);
    if (idx !== -1) {
      const removedItem = JSON.parse(JSON.stringify(arr[idx]));
      storage.deleteCoverCampaign(campId, tier);
      let displayTitle = removedItem.title || '';
      if (removedItem.id === 'camp-school' && displayTitle.toLowerCase().includes('z school')) displayTitle = 'Z school & IEP';
      else if (removedItem.id === 'camp-oon' || displayTitle.toLowerCase().includes('reimb') || displayTitle.toLowerCase() === 'oon reimbrsement') displayTitle = 'oon';

      compassUndoState = {
        tier,
        index: idx,
        item: removedItem,
        message: `Removed "${displayTitle}"`
      };
      clearTimeout(compassToastTimer);
      compassToastTimer = setTimeout(() => {
        compassUndoState = null;
        const toastEl = document.getElementById('mc-toast');
        if (toastEl) toastEl.style.display = 'none';
      }, 6000);
      renderCoverHubPage();
    }
  }
}
window.deleteCampaignAction = deleteCampaignAction;

function undoCompassRemove() {
  if (!compassUndoState || typeof storage === 'undefined') return;
  const { tier, index, item } = compassUndoState;
  const campaigns = storage.getCoverCampaigns();
  if (!campaigns[tier]) campaigns[tier] = [];
  campaigns[tier].splice(Math.min(index, campaigns[tier].length), 0, item);
  storage.data.coverUpdatedAt = Date.now();
  storage.saveData();
  compassUndoState = null;
  clearTimeout(compassToastTimer);
  renderCoverHubPage();
}
window.undoCompassRemove = undoCompassRemove;

function promptAddCampaignItem(tier) {
  const title = prompt(tier === 'now' ? 'New focus' : 'Add to later');
  if (title && title.trim().length > 0 && typeof storage !== 'undefined') {
    storage.addCoverCampaign(tier, {
      title: title.trim(),
      cat: 'GROW',
      status: tier === 'now' ? 'IP' : 'NS',
      visibleTools: [],
      tools: {}
    });
    renderCoverHubPage();
  }
}
window.promptAddCampaignItem = promptAddCampaignItem;

function promptEditCampaignTitle(campId, currentTitle) {
  const newTitle = prompt('Edit focus title:', currentTitle);
  if (newTitle && newTitle.trim().length > 0 && typeof storage !== 'undefined') {
    const campaigns = storage.getCoverCampaigns();
    let camp = campaigns.now.find(x => x.id === campId) || campaigns.later.find(x => x.id === campId);
    if (camp) {
      camp.title = newTitle.trim();
      storage.data.coverUpdatedAt = Date.now();
      storage.saveData();
      renderCoverHubPage();
    }
  }
}
window.promptEditCampaignTitle = promptEditCampaignTitle;

/* --------------------------------------------------------------------------
   Where Info Lives Event Handlers & Modal
   -------------------------------------------------------------------------- */
function openTopicAuditModal(editId = null) {
  editingTopicAuditId = editId;
  let audit = null;
  if (editId && typeof storage !== 'undefined') {
    const list = storage.getCoverTopicAudits();
    audit = list.find(x => x.id === editId);
  }

  let modal = document.getElementById('modal-topic-audit');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'modal-topic-audit';
    modal.className = 'modal-overlay';
    modal.onclick = (e) => { if (e.target === modal) closeTopicAuditModal(); };
    document.body.appendChild(modal);
  }

  const topicVal = audit ? audit.topic : '';
  const toolsVal = audit && Array.isArray(audit.tools) ? audit.tools.join(', ') : '';
  const statusVal = audit ? audit.status : 'in_progress';

  modal.innerHTML = `
    <div class="modal-card" style="max-width: 480px;">
      <div class="modal-header">
        <h3>${audit ? '✏️ Edit Topic' : '🌿 Add Topic'}</h3>
        <button class="icon-btn" onclick="closeTopicAuditModal()"><i data-lucide="x"></i></button>
      </div>

      <form onsubmit="submitTopicAuditModal(event)">
        <div class="form-group">
          <label class="form-label">Topic / Life Area</label>
          <input type="text" class="form-input" id="audit-form-topic" placeholder="e.g. Skincare, Kids Health, Wardrobe, Home Logistics..." value="${escapeHtml(topicVal)}" required>
        </div>

        <div class="form-group">
          <label class="form-label">Where It Lives Currently</label>
          <div style="margin-bottom: 8px;">
            <span style="font-size: 0.72rem; color: var(--text-muted); display: block; margin-bottom: 6px;">
              Potential Sources (tap to toggle):
            </span>
            <div class="source-picker-pills" id="source-picker-pills">
              ${(typeof POTENTIAL_INFO_SOURCES !== 'undefined' ? POTENTIAL_INFO_SOURCES : [
                { id: 'margo', label: 'margo' },
                { id: 'icloud', label: 'iCloud' },
                { id: 'drive', label: 'Google Drive' },
                { id: 'things', label: 'Things 3' },
                { id: 'email', label: 'emails' },
                { id: 'notes', label: 'Apple notes' }
              ]).map(src => {
                const currentArr = audit && Array.isArray(audit.tools) ? audit.tools : [];
                const isSelected = currentArr.some(t => t.toLowerCase() === src.label.toLowerCase());
                return `
                  <button type="button" 
                          class="source-toggle-pill ${isSelected ? 'selected' : ''}" 
                          onclick="toggleSourcePickerPill('${escapeHtml(src.label)}', this)">
                    ${isSelected ? '✓ ' : '+ '}${escapeHtml(src.label)}
                  </button>
                `;
              }).join('')}
            </div>
          </div>
          <input type="text" class="form-input" id="audit-form-tools" placeholder="e.g. margo, Apple notes, Google Drive..." value="${escapeHtml(toolsVal)}" required>
          <span style="font-size: 0.72rem; color: var(--text-muted); margin-top: 4px; display: block;">
            Tap chips above or type custom comma-separated sources
          </span>
        </div>

        <div class="form-group">
          <label class="form-label">Status</label>
          <select class="form-select" id="audit-form-status">
            <option value="in_progress" ${statusVal === 'in_progress' ? 'selected' : ''}>🔄 In Progress (Untangling &amp; organizing)</option>
            <option value="streamlined" ${statusVal === 'streamlined' ? 'selected' : ''}>✅ Organized (Clear &amp; simplified)</option>
            <option value="disorganized" ${statusVal === 'disorganized' ? 'selected' : ''}>⚠️ Cluttered (Needs cleanup)</option>
          </select>
        </div>

        <div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 18px;">
          <button type="button" class="btn btn-secondary" onclick="closeTopicAuditModal()">Cancel</button>
          <button type="submit" class="btn btn-primary" style="background: #6C2E7B; border-color: #6C2E7B; color: #FFFFFF;">${audit ? 'Save Changes' : 'Add Topic'}</button>
        </div>
      </form>
    </div>
  `;

  modal.classList.add('active');
  if (window.lucide) lucide.createIcons();
}
window.openTopicAuditModal = openTopicAuditModal;

function toggleSourcePickerPill(sourceName, btn) {
  const input = document.getElementById('audit-form-tools');
  if (!input) return;
  let currentList = input.value.split(',').map(s => s.trim()).filter(Boolean);
  const idx = currentList.findIndex(s => s.toLowerCase() === sourceName.toLowerCase());
  if (idx !== -1) {
    currentList.splice(idx, 1);
    if (btn) {
      btn.classList.remove('selected');
      btn.textContent = '+ ' + sourceName;
    }
  } else {
    currentList.push(sourceName);
    if (btn) {
      btn.classList.add('selected');
      btn.textContent = '✓ ' + sourceName;
    }
  }
  input.value = currentList.join(', ');
}
window.toggleSourcePickerPill = toggleSourcePickerPill;

function closeTopicAuditModal() {
  const modal = document.getElementById('modal-topic-audit');
  if (modal) modal.classList.remove('active');
  editingTopicAuditId = null;
}
window.closeTopicAuditModal = closeTopicAuditModal;

function submitTopicAuditModal(event) {
  event.preventDefault();
  const topic = document.getElementById('audit-form-topic').value.trim();
  const tools = document.getElementById('audit-form-tools').value.split(',').map(s => s.trim()).filter(Boolean);
  const status = document.getElementById('audit-form-status').value;

  if (typeof storage !== 'undefined') {
    if (editingTopicAuditId) {
      storage.updateCoverTopicAudit(editingTopicAuditId, { topic, tools, status });
      if (typeof showToast === 'function') showToast(`Updated "${topic}"`);
    } else {
      storage.addCoverTopicAudit({ topic, tools, status });
      if (typeof showToast === 'function') showToast(`Added "${topic}"`);
    }
  }

  closeTopicAuditModal();
  renderCoverHubPage();
}
window.submitTopicAuditModal = submitTopicAuditModal;

function editTopicAuditAction(id) {
  openTopicAuditModal(id);
}
window.editTopicAuditAction = editTopicAuditAction;

function deleteTopicAuditAction(id) {
  if (confirm('Delete this topic from Where Info Lives?')) {
    if (typeof storage !== 'undefined') {
      storage.deleteCoverTopicAudit(id);
      renderCoverHubPage();
      if (typeof showToast === 'function') showToast('Topic removed');
    }
  }
}
window.deleteTopicAuditAction = deleteTopicAuditAction;

function addHabitFromPresetCover(presetIndex) {
  const preset = RECOMMENDED_HABIT_PRESETS[presetIndex];
  if (!preset || typeof storage === 'undefined') return;

  const pName = preset.name.toLowerCase().trim();
  if (pName === 'stand ring' || pName === 'stand') {
    try {
      const currentOff = localStorage.getItem('BOL_COMPASS_STAND_PRESET_OFF') === 'true';
      localStorage.setItem('BOL_COMPASS_STAND_PRESET_OFF', String(!currentOff));
    } catch (e) {}
    renderCoverHubPage();
    return;
  }

  const existing = storage.getHabits().find(h => h && h.name.toLowerCase().trim() === pName);
  if (existing && existing.id !== 'h-move' && existing.id !== 'h-stand') {
    storage.deleteHabit(existing.id);
  } else if (!existing) {
    storage.addHabit(preset);
  }
  renderCoverHubPage();
}
window.addHabitFromPresetCover = addHabitFromPresetCover;

/* --------------------------------------------------------------------------
   Active Campaigns & Life Architecture Interactive Helpers
   -------------------------------------------------------------------------- */
function copyAppleNoteLauncher(noteTitle) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(noteTitle).then(() => {
      if (typeof showToast === 'function') {
        showToast(`📋 Copied "${noteTitle}" — paste or search in Apple Notes`);
      }
    }).catch(() => {
      if (typeof showToast === 'function') showToast(`Apple Note: ${noteTitle}`);
    });
  } else if (typeof showToast === 'function') {
    showToast(`Apple Note: ${noteTitle}`);
  }
}
window.copyAppleNoteLauncher = copyAppleNoteLauncher;

function copyThingsStrike(strikeText) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(strikeText).then(() => {
      if (typeof showToast === 'function') {
        showToast(`⚡ Copied strike to clipboard: "${strikeText}"`);
      }
    }).catch(() => {
      if (typeof showToast === 'function') showToast(`Strike: ${strikeText}`);
    });
  } else if (typeof showToast === 'function') {
    showToast(`Strike: ${strikeText}`);
  }
}
window.copyThingsStrike = copyThingsStrike;

function openDriveFolder(folderName) {
  const url = 'https://drive.google.com/drive/search?q=' + encodeURIComponent(folderName);
  window.open(url, '_blank', 'noopener,noreferrer');
  if (typeof showToast === 'function') {
    showToast(`📁 Opening Google Drive search for "${folderName}"`);
  }
}
window.openDriveFolder = openDriveFolder;

function openGmailLabel(labelName) {
  const url = 'https://mail.google.com/mail/u/0/#search/label%3A' + encodeURIComponent(labelName);
  window.open(url, '_blank', 'noopener,noreferrer');
  if (typeof showToast === 'function') {
    showToast(`✉️ Opening Gmail for label "${labelName}"`);
  }
}
window.openGmailLabel = openGmailLabel;

function jumpToHaircareCheckpoint() {
  if (typeof switchAppView === 'function') {
    switchAppView('sanctuary');
  }
  setTimeout(() => {
    const el = document.getElementById('checkpoint-haircare') || 
               document.querySelector('[data-checkpoint="haircare"]') || 
               document.getElementById('section-haircare') ||
               document.getElementById('hair');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else if (typeof showToast === 'function') {
      showToast('🗓️ Jumped to Sanctuary for Haircare Checkpoint');
    }
  }, 120);
}
window.jumpToHaircareCheckpoint = jumpToHaircareCheckpoint;

function jumpToSkinCareCheckpoint() {
  if (typeof switchAppView === 'function') {
    switchAppView('sanctuary');
  }
  setTimeout(() => {
    const el = document.getElementById('checkpoint-skincare') || 
               document.querySelector('[data-checkpoint="skincare"]') || 
               document.getElementById('section-skincare') ||
               document.getElementById('skincareTile');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    if (typeof openSkinCareLogModal === 'function') {
      openSkinCareLogModal();
    }
  }, 120);
}
window.jumpToSkinCareCheckpoint = jumpToSkinCareCheckpoint;

function jumpToSanctuaryCheckpoint(checkpointKey) {
  if (typeof switchAppView === 'function') {
    switchAppView('sanctuary');
  }
  setTimeout(() => {
    const el = document.getElementById(`checkpoint-${checkpointKey}`) ||
               document.querySelector(`[data-checkpoint="${checkpointKey}"]`) ||
               document.getElementById(`section-${checkpointKey}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, 120);
}
window.jumpToSanctuaryCheckpoint = jumpToSanctuaryCheckpoint;

function handleMargoToolClick(campId, action, title) {
  const lower = (title || '').toLowerCase();
  if (action === 'school-plan' || lower.includes('school') || lower.includes('iep') || lower.includes('ood')) {
    openSchoolBattlePlanModal();
  } else if (action === 'haircare' || lower.includes('hair')) {
    jumpToHaircareCheckpoint();
  } else if (action === 'skincare' || lower.includes('skin')) {
    jumpToSkinCareCheckpoint();
  } else if (action === 'vitality' || lower.includes('surg')) {
    jumpToSanctuaryCheckpoint('vitality');
  } else if (action === 'claims' || lower.includes('reimb') || lower.includes('claim')) {
    if (typeof switchDomain === 'function') switchDomain('finance');
    if (typeof activeFinanceSubTab !== 'undefined') activeFinanceSubTab = 'claims';
  } else if (action === 'finance' || lower.includes('finan') || lower.includes('money')) {
    if (typeof switchDomain === 'function') switchDomain('finance');
  } else if (action === 'choices' || lower.includes('food')) {
    jumpToSanctuaryCheckpoint('choices');
  } else {
    if (typeof showToast === 'function') {
      showToast(`🌿 margo: Focused on ${title}`);
    }
  }
}
window.handleMargoToolClick = handleMargoToolClick;

function openThings3Query(query) {
  const clean = encodeURIComponent(query || '');
  const url = `things:///show?query=${clean}`;
  try {
    window.location.href = url;
  } catch (e) {}
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(query);
  }
  if (typeof showToast === 'function') {
    showToast(`⚡ Things 3: Opened & copied "${query}"`);
  }
}
window.openThings3Query = openThings3Query;

/* --------------------------------------------------------------------------
   School Admissions & OOD Placement Battle Plan Modal & Setup Helpers
   -------------------------------------------------------------------------- */
function jumpToZHubDailyLogs() {
  closeAllModals();
  if (typeof switchDomain === 'function') {
    switchDomain('zhub');
  }
  if (typeof showToast === 'function') {
    showToast('🌱 Opened Z Hub: Behavior Logs & PDF Attachments');
  }
}
window.jumpToZHubDailyLogs = jumpToZHubDailyLogs;

function copySchoolBattlePlanTemplate() {
  const template = `# 🏛️ Z: SCHOOL ADMISSIONS & OOD PLACEMENT
*Battle Plan & Operating System*

## 📌 CURRENT STATUS
- Phase: Phase 2 (School Selection & Admissions Tours)
- Target: Secure admissions seat and finalize transfer
- Parallel: Hold district accountable for IEP non-compliance & police incident

## ⏳ WAITING ON RADAR
- [ ] Windsor admissions tour date confirmation (Ping Oct 8)
- [ ] District records transmittal packet (Ping Oct 10)

## ⚡ NEXT STRIKES IN THINGS 3
- [ ] 📞 Call Windsor admissions re: tour
- [ ] 📄 Request copy of police incident report from precinct

## 🗺️ PHASE ROADMAP
### Phase 1: District OOD Agreement [COMPLETE ✅]
- [x] Secured formal district consensus for out-of-district specialized placement

### Phase 2: School Selection & Admissions [ACTIVE 📌]
- [x] Compile candidate school list (Windsor School, etc.)
- [ ] Tour candidate schools & intake interviews
- [ ] Submit application packet & neuropsych evaluations
- [ ] Receive acceptance letter & seat confirmation

### Phase 3: Transfer & IEP Transition [UP NEXT ⏳]
- [ ] District-funded transportation coordination
- [ ] Transfer IEP accommodations & therapist hours (OT/Speech)
- [ ] First day orientation & student transition

### Phase 4: District Accountability & Police Incident [PARALLEL ⚖️]
- [ ] Obtain police incident report from precinct
- [ ] Document non-compliance timeline vs PWN records
- [ ] Formal district follow-through

## 📁 EVIDENCE & RECORDS (Google Drive)
- Folder: Z Records / IEP Docs
- Files: Neuropsych eval, Signed IEPs, Prior Written Notices (PWNs), Incident records`;

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(template).then(() => {
      if (typeof showToast === 'function') {
        showToast('📋 Copied Battle Plan Template to clipboard!');
      }
    }).catch(() => {
      if (typeof showToast === 'function') showToast('Template copied');
    });
  } else if (typeof showToast === 'function') {
    showToast('Template copied');
  }
}
window.copySchoolBattlePlanTemplate = copySchoolBattlePlanTemplate;

function openSchoolBattlePlanModal() {
  let modal = document.getElementById('modal-school-battleplan');
  if (!modal) {
    modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.id = 'modal-school-battleplan';
    modal.onclick = function(e) {
      if (e.target === this) closeAllModals();
    };
    modal.innerHTML = `
      <div class="modal-card modal-school-card">
        <div class="school-modal-header">
          <div>
            <div style="display: flex; align-items: center; gap: 8px;">
              <span style="font-size: 1.25rem;">🏛️</span>
              <h3 class="school-modal-title">Z: School Admissions &amp; OOD Placement</h3>
            </div>
            <span class="school-modal-sub">Multi-Phase Roadmap &bull; Tool-by-Tool Operating Blueprint</span>
          </div>
          <button class="icon-btn" onclick="closeAllModals()" title="Close"><i data-lucide="x"></i></button>
        </div>

        <div class="school-modal-body">
          <!-- Current Phase Status Banner -->
          <div class="school-phase-banner">
            <div>
              <span class="banner-phase-label">Current Phase: Phase 2 of 4</span>
              <div class="banner-phase-focus">School Selection &amp; Admissions Tours</div>
            </div>
            <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 4px;">
              <span style="font-size: 0.72rem; font-weight: 700; color: #0D3B66; background: rgba(13, 59, 102, 0.1); padding: 2px 8px; border-radius: 9999px;">Radar: Windsor Oct 8</span>
              <span style="font-size: 0.68rem; color: #64748B;">Parallel: District PWN &amp; Police incident</span>
            </div>
          </div>

          <!-- Step-by-Step Sequence -->
          <div class="school-steps-block">
            <div class="school-block-heading">
              <span>📋 Ordered Milestones (Only 1–2 Active Strikes in Things 3)</span>
            </div>

            <!-- Phase 1 -->
            <div class="school-step-card is-done">
              <span class="step-card-status-badge status-badge-done">Phase 1 &bull; Done</span>
              <div class="step-card-content">
                <h5 class="step-card-title">Out-of-District (OOD) Placement Agreement</h5>
                <p class="step-card-desc">Formal consensus secured with school district that an out-of-district specialized placement is necessary and funded.</p>
              </div>
            </div>

            <!-- Phase 2 (Active) -->
            <div class="school-step-card is-active">
              <span class="step-card-status-badge status-badge-active">Phase 2 &bull; Active</span>
              <div class="step-card-content">
                <h5 class="step-card-title">School Selection &amp; Admissions Tours (Current Focus)</h5>
                <p class="step-card-desc">Tour approved candidate schools (e.g. Windsor School), conduct intake interviews, and secure placement seat.</p>
                <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-top: 6px;">
                  <span class="step-things-strike" onclick="copyThingsStrike('📞 Call Windsor admissions re: tour')" title="Copy to Things 3">
                    ⚡ Things 3: 📞 Call Windsor admissions re: tour
                  </span>
                  <span class="step-things-strike" onclick="copyThingsStrike('📅 Confirm tour date with admissions team')" title="Copy to Things 3">
                    ⚡ Things 3: 📅 Confirm tour date
                  </span>
                </div>
              </div>
            </div>

            <!-- Phase 3 -->
            <div class="school-step-card">
              <span class="step-card-status-badge status-badge-next">Phase 3 &bull; Up Next</span>
              <div class="step-card-content">
                <h5 class="step-card-title">Transfer Execution &amp; IEP Accommodation Transition</h5>
                <p class="step-card-desc">Coordinate district transportation routes, transfer specialist service hours (OT/Speech), and schedule student transition day.</p>
              </div>
            </div>

            <!-- Phase 4 (Parallel Track) -->
            <div class="school-step-card is-active" style="border-left: 3px solid #E75480;">
              <span class="step-card-status-badge status-badge-active" style="background: #0D3B66;">Phase 4 &bull; Parallel</span>
              <div class="step-card-content">
                <h5 class="step-card-title">District Accountability &amp; Police Incident Documentation</h5>
                <p class="step-card-desc">Hold district accountable for non-compliance timeline and document the police incident with precision.</p>
                <div style="margin-top: 6px;">
                  <span class="step-things-strike" onclick="copyThingsStrike('📄 Request copy of police incident report from precinct')" title="Copy to Things 3">
                    ⚡ Things 3: 📄 Request police incident report from precinct
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- Where Everything Lives (Tool-by-Tool Guide) -->
          <div class="school-steps-block">
            <div class="school-block-heading">
              <span>🗂️ What Lives Where (Zero Duplicate Clutter)</span>
            </div>
            <div class="school-tools-map-grid">
              <div class="tool-map-box">
                <div class="tool-map-box-title" style="display: flex; align-items: center; gap: 6px;">
                  <span class="tool-symbol symbol-m" style="font-family:'Newsreader',Georgia,serif; font-style:italic; font-weight:700; color:#6C2E7B; font-size:0.95rem; line-height:1;">m</span>
                  <span>margo</span>
                </div>
                <div class="tool-map-box-desc">Cover Page Radar (10,000-ft phase horizon) + Z Hub Behavior Log (Daily PDF report attachments).</div>
              </div>
              <div class="tool-map-box">
                <div class="tool-map-box-title" style="display: flex; align-items: center; gap: 6px;">
                  <svg viewBox="0 0 24 24" fill="none" stroke="#E75480" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="tool-apple-svg" style="width:13px; height:13px;"><path d="M12 20.94c1.5 0 2.75 1.06 4 1.06 3 0 6-8 6-12.22A4.91 4.91 0 0 0 17 5c-2.22 0-4 1.44-5 2-1-.56-2.78-2-5-2a4.9 4.9 0 0 0-5 4.78C2 14 5 22 8 22c1.25 0 2.5-1.06 4-1.06Z"/><path d="M10 2c1 .5 2 2 2 5"/></svg>
                  <span>Apple Notes</span>
                </div>
                <div class="tool-map-box-desc"><strong># SCHOOL 01_BATTLE PLAN</strong>: School profiles, live impressions, tour observations, incident notes.</div>
              </div>
              <div class="tool-map-box">
                <div class="tool-map-box-title" style="display: flex; align-items: center; gap: 6px;">
                  <span class="tool-symbol symbol-google" style="font-weight:800; color:#0D3B66; font-size:0.76rem; line-height:1;">G</span>
                  <span>Google Drive</span>
                </div>
                <div class="tool-map-box-desc"><strong>📁 Z Records</strong>: Static evidence, signed IEP PDFs, neuropsych evaluations, police report PDFs, PWNs.</div>
              </div>
              <div class="tool-map-box">
                <div class="tool-map-box-title" style="display: flex; align-items: center; gap: 6px;">
                  <span class="tool-symbol symbol-things" style="font-weight:800; color:#0D3B66; font-size:0.68rem; letter-spacing:-0.04em; line-height:1;">T3</span>
                  <span>Things 3 &amp;</span>
                  <i data-lucide="mail" style="width:12px; height:12px; color:#E75480;"></i>
                  <span>Gmail</span>
                </div>
                <div class="tool-map-box-desc"><strong>Things 3</strong>: Next 1–2 physical strikes only.<br><strong>Gmail</strong>: Label <code>OOD-Placement</code> for all school correspondence.</div>
              </div>
            </div>
          </div>
        </div>

        <div class="school-modal-footer">
          <button type="button" class="btn btn-secondary btn-sm" onclick="copySchoolBattlePlanTemplate()" title="Copy Markdown template for Apple Notes">
            📋 Copy Apple Notes Battle Plan Template
          </button>
          <div style="display: flex; gap: 8px;">
            <button type="button" class="btn btn-secondary btn-sm" onclick="jumpToZHubDailyLogs()">🌱 Z Hub Logs</button>
            <button type="button" class="btn btn-primary btn-sm" onclick="closeAllModals()">Done</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  }
  openModal('modal-school-battleplan');
  if (window.lucide) lucide.createIcons();
}
window.openSchoolBattlePlanModal = openSchoolBattlePlanModal;

function openCompassDiagramModal() {
  let modal = document.getElementById('modal-compass-diagram');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'modal-compass-diagram';
    modal.className = 'modal-overlay';
    modal.onclick = (e) => { if (e.target === modal) closeAllModals(); };
    document.body.appendChild(modal);
  }
  modal.innerHTML = `
    <div class="modal-card modal-card-wide" style="max-width: 820px; padding: 18px 20px;">
      <div class="modal-header" style="margin-bottom: 12px;">
        <div style="display: flex; align-items: center; gap: 8px;">
          <span style="font-size: 1.2rem;">🧭</span>
          <h3>System Compass Architecture</h3>
        </div>
        <button class="icon-btn" onclick="closeAllModals()" aria-label="Close"><i data-lucide="x"></i></button>
      </div>
      <div style="border-radius: 18px; overflow: hidden; border: 1px solid var(--line); background: #FFFFFF; box-shadow: 0 4px 16px rgba(0,0,0,0.06); margin-bottom: 14px;">
        <img src="assets/system-compass-architecture.svg?v=9.0.8" alt="System Compass Architecture Graphic" style="width: 100%; height: auto; display: block;">
      </div>
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <a href="system-compass-graphic.html" target="_blank" class="btn btn-secondary btn-sm" style="text-decoration: none;">↗ Open Full Viewer</a>
        <button type="button" class="btn btn-primary btn-sm" onclick="closeAllModals()">Done</button>
      </div>
    </div>
  `;
  if (typeof openModal === 'function') {
    openModal('modal-compass-diagram');
  } else {
    modal.classList.add('active');
  }
  if (window.lucide) lucide.createIcons();
}
window.openCompassDiagramModal = openCompassDiagramModal;

function toggleWorkflowPanelWidth(e) {
  if (e) e.stopPropagation();
  let currentWide = false;
  try {
    currentWide = localStorage.getItem('BOL_COMPASS_WF_WIDE') === 'true';
  } catch (err) {}
  const nextWide = !currentWide;
  try {
    localStorage.setItem('BOL_COMPASS_WF_WIDE', String(nextWide));
  } catch (err) {}
  const panel = document.getElementById('section-architecture-blueprint');
  if (panel) {
    panel.classList.toggle('is-wide', nextWide);
    const label = document.getElementById('wf-expand-text');
    if (label) label.textContent = nextWide ? '⇤ Sidebar' : '⤢ Wide';
  }
}
window.toggleWorkflowPanelWidth = toggleWorkflowPanelWidth;





function setCompassFocusLayout(layout) {
  try {
    localStorage.setItem('BOL_COMPASS_FOCUS_LAYOUT', layout);
  } catch (e) {}
  renderCoverHubPage();
}
window.setCompassFocusLayout = setCompassFocusLayout;

function getCampaignDomainName(camp) {
  if (!camp) return 'Focus';
  const t = ((camp.title || camp.id || '') + ' ' + (camp.cat || camp.theme || '')).toLowerCase();
  if (t.includes('school') || t.includes('iep') || t.includes('ood') || t.includes('windsor') || t.includes('education')) return 'Education';
  if (t.includes('move') || t.includes('walk') || t.includes('step') || t.includes('stand') || t.includes('vitality') || t.includes('fitness')) return 'Vitality';
  if (t.includes('surg') || t.includes('health') || t.includes('doctor') || t.includes('med')) return 'Health';
  if (t.includes('oon') || t.includes('finance') || t.includes('money') || t.includes('budget') || t.includes('tax') || t.includes('invest') || t.includes('claim')) return 'Finance';
  if (t.includes('home') || t.includes('house') || t.includes('declutter') || t.includes('clean')) return 'Home';
  if (t.includes('outfit') || t.includes('shoe') || t.includes('cloth') || t.includes('wardrobe') || t.includes('jewelry') || t.includes('style')) return 'Style';
  if (t.includes('food') || t.includes('meal') || t.includes('cook') || t.includes('kitchen') || t.includes('nutrition') || t.includes('recipe')) return 'Nutrition';
  if (t.includes('hair') || t.includes('skin') || t.includes('bag') || t.includes('face') || t.includes('makeup') || t.includes('care')) return 'Care';
  if (t.includes('volunteer') || t.includes('community')) return 'Community';
  return 'Focus';
}
window.getCampaignDomainName = getCampaignDomainName;
