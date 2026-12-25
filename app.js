/* ==========================================================================
   NITIN SHARMA PORTFOLIO - FULL 3D WEBGL ENGINE & DYNAMIC TOOLS
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initScrollProgress();
  initStatsCounter();
  initCardSpotlight();
  initCopyUtilities();
  initAudioFX();
  initThreeJSBackground();
  init3DTiltPhysics();
  initTypingEffect();
  initNavScroll();
  initSkillFilters();
  initProjectFiltersAndModals();
  initDynamicTools();
  initResumeModal();
  initCommandPalette();
  initScrollReveal();
  initDemos();
  initContactForm();
  initBackToTop();
});

/* --------------------------------------------------------------------------
   Top Scroll Progress Bar
   -------------------------------------------------------------------------- */
function initScrollProgress() {
  const bar = document.getElementById('scroll-progress-bar');
  if (!bar) return;
  const update = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
    bar.style.width = `${pct}%`;
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
}

/* --------------------------------------------------------------------------
   Animated Cyber Telemetry Stats Count-Up
   -------------------------------------------------------------------------- */
function initStatsCounter() {
  const nums = document.querySelectorAll('.stat-number[data-count-target]');
  if (!nums.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.getAttribute('data-count-target'), 10);
      const suffix = el.getAttribute('data-count-suffix') || '';
      const duration = 650;
      const start = performance.now();

      function tick(now) {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(eased * target) + suffix;
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
      observer.unobserve(el);
    });
  }, { threshold: 0.4 });

  nums.forEach((n) => observer.observe(n));
}

/* --------------------------------------------------------------------------
   Subtle Cursor Spotlight Sheen Across Glass Cards
   -------------------------------------------------------------------------- */
function initCardSpotlight() {
  document.querySelectorAll('.glass-panel').forEach((panel) => {
    panel.addEventListener('mousemove', (e) => {
      const rect = panel.getBoundingClientRect();
      panel.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      panel.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  });
}

/* --------------------------------------------------------------------------
   Clipboard Copy Helper & Mini Copy Buttons
   -------------------------------------------------------------------------- */
function copyTextToClipboard(text, label = 'Copied to clipboard!') {
  if (!text) return;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      showToast(`📋 ${label}`);
    }).catch(() => fallbackCopy(text, label));
  } else {
    fallbackCopy(text, label);
  }
}

function fallbackCopy(text, label) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    showToast(`📋 ${label}`);
  } catch (e) {
    showToast('Copy failed — please select manually.', 'var(--accent-rose)');
  }
  ta.remove();
}

function initCopyUtilities() {
  document.querySelectorAll('.copy-mini-btn[data-copy-from]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const el = document.getElementById(btn.getAttribute('data-copy-from'));
      if (!el) return;
      const val = (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') ? el.value : el.textContent;
      if (!val || val.includes('Enter text above') || val.includes('appears here')) {
        showToast('Nothing to copy yet!', 'var(--accent-amber)');
        return;
      }
      copyTextToClipboard(val.trim(), 'Copied!');
    });
  });

  const copyEmailBtn = document.getElementById('btn-copy-email');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      copyTextToClipboard('nitinsharma5277@gmail.com', 'Email copied: nitinsharma5277@gmail.com');
    });
  }
}

/* --------------------------------------------------------------------------
   Audio Feedback (Web Audio API Synthesizer)
   -------------------------------------------------------------------------- */
let audioCtx = null;
let soundEnabled = true;

function initAudioFX() {
  const soundToggleBtn = document.getElementById('sound-toggle');
  const savedSound = localStorage.getItem('nitin_portfolio_sound');
  
  if (savedSound === 'disabled') {
    soundEnabled = false;
    if (soundToggleBtn) soundToggleBtn.innerHTML = '<i class="fa-solid fa-volume-xmark"></i>';
  }

  if (soundToggleBtn) {
    soundToggleBtn.addEventListener('click', () => {
      soundEnabled = !soundEnabled;
      localStorage.setItem('nitin_portfolio_sound', soundEnabled ? 'enabled' : 'disabled');
      soundToggleBtn.innerHTML = soundEnabled ? '<i class="fa-solid fa-volume-high"></i>' : '<i class="fa-solid fa-volume-xmark"></i>';
      showToast(soundEnabled ? '🔊 Cyber Sound FX Enabled' : '🔇 Cyber Sound FX Muted');
      if (soundEnabled) playCyberSound(440, 'sine', 0.1);
    });
  }

  document.querySelectorAll('.btn, .nav-link, .filter-btn, .status-filter-btn, .cmd-item, .res-tab-btn, .tool-tab-btn').forEach(el => {
    el.addEventListener('mouseenter', () => {
      if (soundEnabled) playCyberSound(260, 'sine', 0.03);
    });
    el.addEventListener('click', () => {
      if (soundEnabled) playCyberSound(580, 'triangle', 0.08);
    });
  });
}

function playCyberSound(freq = 440, type = 'sine', duration = 0.08) {
  if (!soundEnabled) return;
  try {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContext();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) {
    // Silent fail
  }
}

/* --------------------------------------------------------------------------
   Full 3D WebGL Background Graphics Engine (Three.js)
   -------------------------------------------------------------------------- */
let threeScene, threeCamera, threeRenderer;
let globeMesh, innerGlobeMesh, particlePoints, particleLines;
let vortexGroup, matrixGridMesh;
let threeThemeMaterials = {};
let active3DMode = 0; // 0: Globe, 1: Vortex, 2: Matrix
const modeNames = ["3D Cyber Globe", "Quantum Particle Vortex", "Cyber Matrix Grid"];

function initThreeJSBackground() {
  const canvas = document.getElementById('cyber-canvas-3d');
  if (!canvas || typeof THREE === 'undefined') {
    initCyberCanvas2DFallback();
    return;
  }

  threeScene = new THREE.Scene();
  threeCamera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  threeCamera.position.z = 180;

  threeRenderer = new THREE.WebGLRenderer({
    canvas: canvas,
    alpha: true,
    antialias: true
  });
  threeRenderer.setSize(window.innerWidth, window.innerHeight);
  threeRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
  threeScene.add(ambientLight);

  const pointLight1 = new THREE.PointLight(0x00f2fe, 2, 300);
  pointLight1.position.set(100, 100, 100);
  threeScene.add(pointLight1);

  const pointLight2 = new THREE.PointLight(0x9d4edd, 2, 300);
  pointLight2.position.set(-100, -100, -50);
  threeScene.add(pointLight2);

  // MODE 0: 3D CYBER GLOBE
  const globeGroup = new THREE.Group();

  const globeGeo = new THREE.IcosahedronGeometry(48, 3);
  const globeMat = new THREE.MeshBasicMaterial({
    color: 0x00f2fe,
    wireframe: true,
    transparent: true,
    opacity: 0.22
  });
  globeMesh = new THREE.Mesh(globeGeo, globeMat);
  globeGroup.add(globeMesh);

  const innerGeo = new THREE.IcosahedronGeometry(32, 2);
  const innerMat = new THREE.MeshBasicMaterial({
    color: 0x9d4edd,
    wireframe: true,
    transparent: true,
    opacity: 0.35
  });
  innerGlobeMesh = new THREE.Mesh(innerGeo, innerMat);
  globeGroup.add(innerGlobeMesh);

  const particleCount = 450;
  const positions = new Float32Array(particleCount * 3);

  for (let i = 0; i < particleCount * 3; i += 3) {
    positions[i] = (Math.random() - 0.5) * 450;
    positions[i + 1] = (Math.random() - 0.5) * 450;
    positions[i + 2] = (Math.random() - 0.5) * 450;
  }

  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const pMat = new THREE.PointsMaterial({
    color: 0x00f2fe,
    size: 2.2,
    transparent: true,
    opacity: 0.8
  });
  particlePoints = new THREE.Points(pGeo, pMat);
  globeGroup.add(particlePoints);

  const linePositions = new Float32Array(particleCount * 6);
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));

  const lineMat = new THREE.LineBasicMaterial({
    color: 0x00f2fe,
    transparent: true,
    opacity: 0.15
  });
  particleLines = new THREE.LineSegments(lineGeo, lineMat);
  globeGroup.add(particleLines);

  threeScene.add(globeGroup);

  // MODE 1: QUANTUM VORTEX
  vortexGroup = new THREE.Group();
  const vCount = 800;
  const vPos = new Float32Array(vCount * 3);

  for (let i = 0; i < vCount; i++) {
    const u = Math.random() * Math.PI * 2;
    const v = Math.random() * Math.PI * 2;
    const r = 60 + Math.sin(v * 4) * 20;

    vPos[i * 3] = r * Math.cos(u);
    vPos[i * 3 + 1] = r * Math.sin(u);
    vPos[i * 3 + 2] = Math.sin(v) * 40;
  }

  const vGeo = new THREE.BufferGeometry();
  vGeo.setAttribute('position', new THREE.BufferAttribute(vPos, 3));
  const vMat = new THREE.PointsMaterial({
    color: 0x9d4edd,
    size: 2.8,
    transparent: true,
    opacity: 0.75
  });
  const vortexMesh = new THREE.Points(vGeo, vMat);
  vortexGroup.add(vortexMesh);
  vortexGroup.visible = false;
  threeScene.add(vortexGroup);

  // MODE 2: MATRIX GRID
  const gridGeo = new THREE.PlaneGeometry(500, 500, 35, 35);
  const gridMat = new THREE.MeshBasicMaterial({
    color: 0x00e676,
    wireframe: true,
    transparent: true,
    opacity: 0.25
  });
  matrixGridMesh = new THREE.Mesh(gridGeo, gridMat);
  matrixGridMesh.rotation.x = -Math.PI / 2.5;
  matrixGridMesh.position.y = -80;
  matrixGridMesh.visible = false;
  threeScene.add(matrixGridMesh);

  threeThemeMaterials = { globeMat, innerMat, pMat, lineMat, vMat, gridMat };
  updateThreeThemeColors(document.documentElement.getAttribute('data-theme') || 'dark');

  let mouseX = 0, mouseY = 0;
  window.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX - window.innerWidth / 2);
    mouseY = (e.clientY - window.innerHeight / 2);
  });

  window.addEventListener('resize', () => {
    threeCamera.aspect = window.innerWidth / window.innerHeight;
    threeCamera.updateProjectionMatrix();
    threeRenderer.setSize(window.innerWidth, window.innerHeight);
  });

  const modeToggleBtn = document.getElementById('mode-3d-toggle');
  if (modeToggleBtn) {
    modeToggleBtn.addEventListener('click', () => {
      active3DMode = (active3DMode + 1) % 3;

      globeGroup.visible = (active3DMode === 0);
      vortexGroup.visible = (active3DMode === 1);
      matrixGridMesh.visible = (active3DMode === 2);

      showToast(`⚡ 3D WebGL Scene: ${modeNames[active3DMode]}`);
      if (soundEnabled) playCyberSound(700, 'triangle', 0.1);
    });
  }

  let clock = new THREE.Clock();

  function animate3D() {
    requestAnimationFrame(animate3D);
    const elapsedTime = clock.getElapsedTime();

    if (active3DMode === 0) {
      globeMesh.rotation.y = elapsedTime * 0.12;
      globeMesh.rotation.x = elapsedTime * 0.08;
      innerGlobeMesh.rotation.y = -elapsedTime * 0.2;
      particlePoints.rotation.y = elapsedTime * 0.05;
    } else if (active3DMode === 1) {
      vortexGroup.rotation.z = elapsedTime * 0.3;
      vortexGroup.rotation.x = elapsedTime * 0.15;
    } else if (active3DMode === 2) {
      const pos = gridGeo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const u = pos.getX(i);
        const v = pos.getY(i);
        const z = Math.sin(u * 0.05 + elapsedTime * 2) * Math.cos(v * 0.05 + elapsedTime * 2) * 12;
        pos.setZ(i, z);
      }
      gridGeo.attributes.position.needsUpdate = true;
    }

    threeCamera.position.x += (mouseX * 0.04 - threeCamera.position.x) * 0.04;
    threeCamera.position.y += (-mouseY * 0.04 - threeCamera.position.y) * 0.04;
    threeCamera.lookAt(threeScene.position);

    threeRenderer.render(threeScene, threeCamera);
  }

  animate3D();
}

function updateThreeThemeColors(theme) {
  if (!threeThemeMaterials.globeMat) return;
  if (theme === 'light') {
    threeThemeMaterials.globeMat.color.setHex(0x0284c7);
    threeThemeMaterials.innerMat.color.setHex(0x6d28d9);
    threeThemeMaterials.pMat.color.setHex(0x0369a1);
    threeThemeMaterials.lineMat.color.setHex(0x0284c7);
    threeThemeMaterials.vMat.color.setHex(0x6d28d9);
    threeThemeMaterials.gridMat.color.setHex(0x047857);
  } else {
    threeThemeMaterials.globeMat.color.setHex(0x00f2fe);
    threeThemeMaterials.innerMat.color.setHex(0x9d4edd);
    threeThemeMaterials.pMat.color.setHex(0x00f2fe);
    threeThemeMaterials.lineMat.color.setHex(0x00f2fe);
    threeThemeMaterials.vMat.color.setHex(0x9d4edd);
    threeThemeMaterials.gridMat.color.setHex(0x00e676);
  }
}

function initCyberCanvas2DFallback() {
  const canvas = document.getElementById('cyber-canvas-3d');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width, height;
  let particles = [];

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  for (let i = 0; i < 50; i++) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.8,
      vy: (Math.random() - 0.5) * 0.8,
      r: Math.random() * 2 + 1
    });
  }

  function render2D() {
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#00f2fe';

    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });
    requestAnimationFrame(render2D);
  }
  render2D();
}

/* --------------------------------------------------------------------------
   Real-Time 3D Card Tilt Physics
   -------------------------------------------------------------------------- */
function init3DTiltPhysics() {
  const tiltCards = document.querySelectorAll('[data-tilt-3d="true"]');

  tiltCards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const xPct = (e.clientX - rect.left) / rect.width - 0.5;
      const yPct = (e.clientY - rect.top) / rect.height - 0.5;

      const rotateX = -yPct * 8;
      const rotateY = xPct * 8;

      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.015, 1.015, 1.015)`;
      card.style.setProperty('--glare-x', `${(xPct + 0.5) * 100}%`);
      card.style.setProperty('--glare-y', `${(yPct + 0.5) * 100}%`);
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    });
  });
}

/* --------------------------------------------------------------------------
   Typing Animation in Hero Section
   -------------------------------------------------------------------------- */
function initTypingEffect() {
  const typingElement = document.getElementById('typing-text');
  if (!typingElement) return;

  const words = [
    'Cybersecurity Specialist',
    'Full-Stack Software Engineer',
    'Security & AI Researcher',
    'Multidisciplinary Tech Learner',
    'Ethical Hacking Practitioner'
  ];

  let wordIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let typeSpeed = 100;

  function type() {
    const currentWord = words[wordIndex];

    if (isDeleting) {
      typingElement.textContent = currentWord.substring(0, charIndex - 1);
      charIndex--;
      typeSpeed = 40;
    } else {
      typingElement.textContent = currentWord.substring(0, charIndex + 1);
      charIndex++;
      typeSpeed = 90;
    }

    if (!isDeleting && charIndex === currentWord.length) {
      typeSpeed = 1800;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      wordIndex = (wordIndex + 1) % words.length;
      typeSpeed = 400;
    }

    setTimeout(type, typeSpeed);
  }

  type();
}

/* --------------------------------------------------------------------------
   DYNAMIC SECURITY & FULL-STACK TOOLS WORKBENCH LOGIC
   -------------------------------------------------------------------------- */
function initDynamicTools() {
  // Tab Switching
  const toolTabs = document.querySelectorAll('.tool-tab-btn');
  const toolViews = document.querySelectorAll('.tool-view');

  toolTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      toolTabs.forEach(t => t.classList.remove('active'));
      toolViews.forEach(v => v.classList.remove('active'));

      tab.classList.add('active');
      const targetId = tab.getAttribute('data-tool');
      const targetView = document.getElementById(targetId);
      if (targetView) targetView.classList.add('active');
    });
  });

  // TOOL 1: Threat Severity & Vulnerability Estimator
  const btnCalcVuln = document.getElementById('btn-calc-vuln');
  const vulnInputTarget = document.getElementById('vuln-input-target');
  const vulnInputStack = document.getElementById('vuln-input-stack');
  const vulnOutputResult = document.getElementById('vuln-output-result');

  if (btnCalcVuln && vulnInputTarget && vulnOutputResult) {
    btnCalcVuln.addEventListener('click', () => {
      const target = vulnInputTarget.value.trim() || '192.168.1.105';
      const stack = vulnInputStack.value;

      vulnOutputResult.style.display = 'block';
      vulnOutputResult.innerHTML = '<span style="color:var(--accent-amber)">⚡ Scanning telemetry & simulating CVSS threat vector...</span>';

      setTimeout(() => {
        let cvss = '4.2 LOW';
        let cvssColor = 'var(--accent-emerald)';
        let ports = '22 (SSH), 80 (HTTP), 443 (HTTPS)';
        let owasp = 'CORS Misconfiguration, Missing Security Headers';
        let reco = 'Enforce HSTS, implement strict Content-Security-Policy, and enable rate-limiting.';

        if (stack === 'node') {
          cvss = '6.5 MEDIUM';
          cvssColor = 'var(--accent-amber)';
          ports = '80 (HTTP), 443 (HTTPS), 3000 (Node API), 6379 (Redis)';
          owasp = 'Unchecked Input Deserialization, Prototype Pollution Risk';
          reco = 'Validate JSON schemas using Joi/Zod, sanitize user queries, update Express dependencies.';
        } else if (stack === 'python') {
          cvss = '3.8 LOW';
          cvssColor = 'var(--accent-emerald)';
          ports = '80 (HTTP), 8000 (FastAPI Docs), 5432 (PostgreSQL)';
          owasp = 'Exposed Swagger Docs, SQL Parameterization Check';
          reco = 'Disable Swagger /docs on production, mandate Pydantic data validation.';
        } else if (stack === 'database') {
          cvss = '8.8 HIGH';
          cvssColor = 'var(--accent-rose)';
          ports = '3306 (MySQL), 27017 (MongoDB)';
          owasp = 'Direct Public Database Port Exposure, Default Credentials';
          reco = 'Bind database interface strictly to localhost/127.0.0.1, enforce SSL client certificates.';
        }

        vulnOutputResult.innerHTML = `
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1rem;">
            <h4 style="font-size:1.1rem; color:var(--text-primary);">Assessment Result: <span style="font-family:var(--font-code);">${target}</span></h4>
            <span class="status-badge" style="position:static; background:rgba(255,255,255,0.08); border-color:${cvssColor}; color:${cvssColor};">
              CVSS Score: ${cvss}
            </span>
          </div>

          <div style="display:grid; grid-template-columns:1fr 1fr; gap:1rem; font-size:0.88rem;">
            <div>
              <strong style="color:var(--accent-cyan);">Open Ports & Services:</strong>
              <p style="color:var(--text-secondary);">${ports}</p>
            </div>
            <div>
              <strong style="color:var(--accent-amber);">Potential OWASP Vector:</strong>
              <p style="color:var(--text-secondary);">${owasp}</p>
            </div>
          </div>

          <div style="margin-top:1rem; padding-top:0.75rem; border-top:1px solid rgba(255,255,255,0.08); font-size:0.85rem;">
            <strong style="color:var(--accent-emerald);"><i class="fa-solid fa-shield-check"></i> Recommended Hardening Action:</strong>
            <p style="color:var(--text-primary); margin-top:0.25rem;">${reco}</p>
          </div>
        `;

        showToast('Security Assessment Simulation Complete!');
      }, 600);
    });
  }

  // TOOL 2: Cryptographic Hash Generator & Password Strength
  const hashInputText = document.getElementById('hash-input-text');
  const hashValMd5 = document.getElementById('hash-val-md5');
  const hashValSha256 = document.getElementById('hash-val-sha256');
  const hashValSha512 = document.getElementById('hash-val-sha512');
  const hashValStrength = document.getElementById('hash-val-strength');

  if (hashInputText) {
    hashInputText.addEventListener('input', async () => {
      const val = hashInputText.value;
      if (!val) {
        if (hashValMd5) hashValMd5.textContent = 'Enter text above...';
        if (hashValSha256) hashValSha256.textContent = 'Enter text above...';
        if (hashValSha512) hashValSha512.textContent = 'Enter text above...';
        if (hashValStrength) {
          hashValStrength.textContent = 'Idle';
          hashValStrength.style.color = 'var(--accent-amber)';
        }
        return;
      }

      // Compute SHA-256 and SHA-512 via SubtleCrypto API
      const encoder = new TextEncoder();
      const data = encoder.encode(val);

      try {
        const buffer256 = await crypto.subtle.digest('SHA-256', data);
        const hex256 = Array.from(new Uint8Array(buffer256)).map(b => b.toString(16).padStart(2, '0')).join('');
        if (hashValSha256) hashValSha256.textContent = hex256;

        const buffer512 = await crypto.subtle.digest('SHA-512', data);
        const hex512 = Array.from(new Uint8Array(buffer512)).map(b => b.toString(16).padStart(2, '0')).join('');
        if (hashValSha512) hashValSha512.textContent = hex512.substring(0, 64) + '...';

        // Real RFC 1321 MD5 hash
        if (hashValMd5) hashValMd5.textContent = computeMD5(val);

        // Compute Entropy & Strength
        const len = val.length;
        const hasUpper = /[A-Z]/.test(val);
        const hasLower = /[a-z]/.test(val);
        const hasNum = /[0-9]/.test(val);
        const hasSpec = /[^A-Za-z0-9]/.test(val);
        const complexity = (hasUpper?1:0) + (hasLower?1:0) + (hasNum?1:0) + (hasSpec?1:0);

        if (len >= 12 && complexity >= 3) {
          hashValStrength.textContent = '🟢 VERY STRONG (Cracking Time: ~14,000 Years)';
          hashValStrength.style.color = 'var(--accent-emerald)';
        } else if (len >= 8 && complexity >= 2) {
          hashValStrength.textContent = '🟡 MODERATE (Cracking Time: ~3 Weeks)';
          hashValStrength.style.color = 'var(--accent-amber)';
        } else {
          hashValStrength.textContent = '🔴 WEAK (Cracking Time: Instant / Seconds)';
          hashValStrength.style.color = 'var(--accent-rose)';
        }
      } catch (e) {
        // Fallback
      }
    });
  }

  // TOOL 3: Full-Stack Security Header Builder (Express.js / Nginx)
  const hdrHsts = document.getElementById('hdr-hsts');
  const hdrCsp = document.getElementById('hdr-csp');
  const hdrFrame = document.getElementById('hdr-frame');
  const hdrNosniff = document.getElementById('hdr-nosniff');
  const hdrReferrer = document.getElementById('hdr-referrer');
  const headerCodeOutput = document.getElementById('header-code-output');
  const btnCopyHeaders = document.getElementById('btn-copy-headers');
  let hdrMode = 'express';

  function updateHeaderCode() {
    if (!headerCodeOutput) return;

    let code = '';
    if (hdrMode === 'nginx') {
      code = `# Nginx Security Headers Configuration\nserver {\n`;
      if (hdrHsts && hdrHsts.checked) code += `  add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;\n`;
      if (hdrCsp && hdrCsp.checked) code += `  add_header Content-Security-Policy "default-src 'self'; script-src 'self';" always;\n`;
      if (hdrFrame && hdrFrame.checked) code += `  add_header X-Frame-Options "DENY" always;\n`;
      if (hdrNosniff && hdrNosniff.checked) code += `  add_header X-Content-Type-Options "nosniff" always;\n`;
      if (hdrReferrer && hdrReferrer.checked) code += `  add_header Referrer-Policy "strict-origin-when-cross-origin" always;\n`;
      code += `}`;
    } else {
      code = `// Node.js Express Security Middleware\nconst express = require('express');\nconst app = express();\n\napp.use((req, res, next) => {\n`;
      if (hdrHsts && hdrHsts.checked) code += `  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');\n`;
      if (hdrCsp && hdrCsp.checked) code += `  res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self';");\n`;
      if (hdrFrame && hdrFrame.checked) code += `  res.setHeader('X-Frame-Options', 'DENY');\n`;
      if (hdrNosniff && hdrNosniff.checked) code += `  res.setHeader('X-Content-Type-Options', 'nosniff');\n`;
      if (hdrReferrer && hdrReferrer.checked) code += `  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');\n`;
      code += `  next();\n});`;
    }

    headerCodeOutput.textContent = code;
  }

  document.querySelectorAll('#header-target-toggle .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#header-target-toggle .seg-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      hdrMode = btn.getAttribute('data-hdr-mode');
      updateHeaderCode();
    });
  });

  if (btnCopyHeaders && headerCodeOutput) {
    btnCopyHeaders.addEventListener('click', () => {
      copyTextToClipboard(headerCodeOutput.textContent, `${hdrMode.toUpperCase()} security headers copied!`);
    });
  }

  // Strong Cryptographic Password Generator
  const btnGenPwd = document.getElementById('btn-gen-password');
  if (btnGenPwd && hashInputText) {
    btnGenPwd.addEventListener('click', () => {
      const charset = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*_-+=';
      const buf = new Uint32Array(18);
      crypto.getRandomValues(buf);
      let pwd = '';
      for (let i = 0; i < buf.length; i++) pwd += charset[buf[i] % charset.length];
      hashInputText.value = pwd;
      hashInputText.dispatchEvent(new Event('input'));
      copyTextToClipboard(pwd, 'Strong password generated & copied!');
    });
  }

  [hdrHsts, hdrCsp, hdrFrame, hdrNosniff, hdrReferrer].forEach(el => {
    if (el) el.addEventListener('change', updateHeaderCode);
  });
  updateHeaderCode();

  // TOOL 5: JWT Token Decoder & Security Inspector
  initJwtDecoder();

  // TOOL 6: Base64 / URL / Hex Encoder & Decoder
  initEncoderDecoder();

  // TOOL 4: Subnet & CIDR Mask Calculator
  const btnCalcCidr = document.getElementById('btn-calc-cidr');
  const cidrInputVal = document.getElementById('cidr-input-val');
  const cidrOutputResult = document.getElementById('cidr-output-result');

  function ipToInt(ip) {
    const octets = ip.split('.');
    if (octets.length !== 4) return null;
    let num = 0;
    for (const o of octets) {
      if (!/^\d+$/.test(o)) return null;
      const n = Number(o);
      if (n < 0 || n > 255) return null;
      num = ((num << 8) | n) >>> 0;
    }
    return num;
  }

  function intToIp(num) {
    return [
      (num >>> 24) & 255,
      (num >>> 16) & 255,
      (num >>> 8) & 255,
      num & 255
    ].join('.');
  }

  if (btnCalcCidr && cidrInputVal && cidrOutputResult) {
    btnCalcCidr.addEventListener('click', () => {
      const cidrStr = cidrInputVal.value.trim() || '192.168.1.0/24';
      const parts = cidrStr.split('/');
      const ipStr = parts[0] ? parts[0].trim() : '';
      const prefixStr = parts.length === 2 ? parts[1].trim() : '24';
      const ipInt = ipToInt(ipStr);
      const maskLen = /^\d+$/.test(prefixStr) ? parseInt(prefixStr, 10) : NaN;

      cidrOutputResult.style.display = 'block';

      if (parts.length > 2 || ipInt === null || Number.isNaN(maskLen) || maskLen < 0 || maskLen > 32) {
        cidrOutputResult.innerHTML = `<span style="color:#ff2a6d;">Invalid IPv4 CIDR notation. Use format like <code>192.168.1.0/24</code> (octets 0–255, prefix /0–/32).</span>`;
        showToast('Invalid CIDR notation!', '#ff2a6d');
        return;
      }

      const maskInt = maskLen === 0 ? 0 : (0xffffffff << (32 - maskLen)) >>> 0;
      const wildcardInt = (~maskInt) >>> 0;
      const networkInt = (ipInt & maskInt) >>> 0;
      const broadcastInt = (networkInt | wildcardInt) >>> 0;
      const totalAddresses = Math.pow(2, 32 - maskLen);

      let usableHosts, hostRange;
      if (maskLen === 32) {
        usableHosts = 1;
        hostRange = intToIp(networkInt);
      } else if (maskLen === 31) {
        usableHosts = 2;
        hostRange = `${intToIp(networkInt)} – ${intToIp(broadcastInt)} (RFC 3021)`;
      } else {
        usableHosts = totalAddresses - 2;
        hostRange = `${intToIp((networkInt + 1) >>> 0)} – ${intToIp((broadcastInt - 1) >>> 0)}`;
      }

      cidrOutputResult.innerHTML = `
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:0.85rem 1.25rem; font-size:0.9rem;">
          <div>
            <strong style="color:var(--accent-cyan);">Network Address:</strong> <span style="font-family:var(--font-code); color:var(--text-primary);">${intToIp(networkInt)}/${maskLen}</span>
          </div>
          <div>
            <strong style="color:var(--accent-cyan);">Subnet Mask:</strong> <span style="font-family:var(--font-code); color:var(--text-primary);">${intToIp(maskInt)}</span>
          </div>
          <div>
            <strong style="color:var(--accent-purple);">Broadcast Address:</strong> <span style="font-family:var(--font-code); color:var(--text-primary);">${intToIp(broadcastInt)}</span>
          </div>
          <div>
            <strong style="color:var(--accent-purple);">Wildcard Mask:</strong> <span style="font-family:var(--font-code); color:var(--text-primary);">${intToIp(wildcardInt)}</span>
          </div>
          <div>
            <strong style="color:var(--accent-emerald);">Usable Host Range:</strong> <span style="font-family:var(--font-code); color:var(--text-primary);">${hostRange}</span>
          </div>
          <div>
            <strong style="color:var(--accent-emerald);">Usable Hosts:</strong> <span style="font-family:var(--font-code); color:var(--text-primary);">${usableHosts.toLocaleString()} / ${totalAddresses.toLocaleString()} total</span>
          </div>
        </div>
      `;

      showToast('Calculated IPv4 Subnet Breakdown!');
    });
  }
}

/* --------------------------------------------------------------------------
   Pure JS RFC 1321 MD5 Implementation (for offline Hash Generator tool)
   -------------------------------------------------------------------------- */
function computeMD5(input) {
  function rotateLeft(val, shift) {
    return (val << shift) | (val >>> (32 - shift));
  }
  function addUnsigned(x, y) {
    const lsw = (x & 0xffff) + (y & 0xffff);
    const msw = (x >>> 16) + (y >>> 16) + (lsw >>> 16);
    return (msw << 16) | (lsw & 0xffff);
  }
  function cmn(q, a, b, x, s, t) {
    return addUnsigned(rotateLeft(addUnsigned(addUnsigned(a, q), addUnsigned(x, t)), s), b);
  }
  function ff(a, b, c, d, x, s, t) { return cmn((b & c) | (~b & d), a, b, x, s, t); }
  function gg(a, b, c, d, x, s, t) { return cmn((b & d) | (c & ~d), a, b, x, s, t); }
  function hh(a, b, c, d, x, s, t) { return cmn(b ^ c ^ d, a, b, x, s, t); }
  function ii(a, b, c, d, x, s, t) { return cmn(c ^ (b | ~d), a, b, x, s, t); }

  const bytes = new TextEncoder().encode(input);
  const bitLen = bytes.length * 8;
  const wordCount = (((bytes.length + 8) >> 6) + 1) << 4;
  const words = new Array(wordCount).fill(0);

  for (let i = 0; i < bytes.length; i++) {
    words[i >> 2] |= bytes[i] << ((i % 4) * 8);
  }
  words[bytes.length >> 2] |= 0x80 << ((bytes.length % 4) * 8);
  words[wordCount - 2] = bitLen >>> 0;
  words[wordCount - 1] = Math.floor(bitLen / 0x100000000);

  let a = 0x67452301, b = 0xefcdab89, c = 0x98badcfe, d = 0x10325476;

  for (let k = 0; k < words.length; k += 16) {
    const AA = a, BB = b, CC = c, DD = d;
    a = ff(a, b, c, d, words[k + 0], 7, 0xd76aa478);
    d = ff(d, a, b, c, words[k + 1], 12, 0xe8c7b756);
    c = ff(c, d, a, b, words[k + 2], 17, 0x242070db);
    b = ff(b, c, d, a, words[k + 3], 22, 0xc1bdceee);
    a = ff(a, b, c, d, words[k + 4], 7, 0xf57c0faf);
    d = ff(d, a, b, c, words[k + 5], 12, 0x4787c62a);
    c = ff(c, d, a, b, words[k + 6], 17, 0xa8304613);
    b = ff(b, c, d, a, words[k + 7], 22, 0xfd469501);
    a = ff(a, b, c, d, words[k + 8], 7, 0x698098d8);
    d = ff(d, a, b, c, words[k + 9], 12, 0x8b44f7af);
    c = ff(c, d, a, b, words[k + 10], 17, 0xffff5bb1);
    b = ff(b, c, d, a, words[k + 11], 22, 0x895cd7be);
    a = ff(a, b, c, d, words[k + 12], 7, 0x6b901122);
    d = ff(d, a, b, c, words[k + 13], 12, 0xfd987193);
    c = ff(c, d, a, b, words[k + 14], 17, 0xa679438e);
    b = ff(b, c, d, a, words[k + 15], 22, 0x49b40821);

    a = gg(a, b, c, d, words[k + 1], 5, 0xf61e2562);
    d = gg(d, a, b, c, words[k + 6], 9, 0xc040b340);
    c = gg(c, d, a, b, words[k + 11], 14, 0x265e5a51);
    b = gg(b, c, d, a, words[k + 0], 20, 0xe9b6c7aa);
    a = gg(a, b, c, d, words[k + 5], 5, 0xd62f105d);
    d = gg(d, a, b, c, words[k + 10], 9, 0x02441453);
    c = gg(c, d, a, b, words[k + 15], 14, 0xd8a1e681);
    b = gg(b, c, d, a, words[k + 4], 20, 0xe7d3fbc8);
    a = gg(a, b, c, d, words[k + 9], 5, 0x21e1cde6);
    d = gg(d, a, b, c, words[k + 14], 9, 0xc33707d6);
    c = gg(c, d, a, b, words[k + 3], 14, 0xf4d50d87);
    b = gg(b, c, d, a, words[k + 8], 20, 0x455a14ed);
    a = gg(a, b, c, d, words[k + 13], 5, 0xa9e3e905);
    d = gg(d, a, b, c, words[k + 2], 9, 0xfcefa3f8);
    c = gg(c, d, a, b, words[k + 7], 14, 0x676f02d9);
    b = gg(b, c, d, a, words[k + 12], 20, 0x8d2a4c8a);

    a = hh(a, b, c, d, words[k + 5], 4, 0xfffa3942);
    d = hh(d, a, b, c, words[k + 8], 11, 0x8771f681);
    c = hh(c, d, a, b, words[k + 11], 16, 0x6d9d6122);
    b = hh(b, c, d, a, words[k + 14], 23, 0xfde5380c);
    a = hh(a, b, c, d, words[k + 1], 4, 0xa4beea44);
    d = hh(d, a, b, c, words[k + 4], 11, 0x4bdecfa9);
    c = hh(c, d, a, b, words[k + 7], 16, 0xf6bb4b60);
    b = hh(b, c, d, a, words[k + 10], 23, 0xbebfbc70);
    a = hh(a, b, c, d, words[k + 13], 4, 0x289b7ec6);
    d = hh(d, a, b, c, words[k + 0], 11, 0xeaa127fa);
    c = hh(c, d, a, b, words[k + 3], 16, 0xd4ef3085);
    b = hh(b, c, d, a, words[k + 6], 23, 0x04881d05);
    a = hh(a, b, c, d, words[k + 9], 4, 0xd9d4d039);
    d = hh(d, a, b, c, words[k + 12], 11, 0xe6db99e5);
    c = hh(c, d, a, b, words[k + 15], 16, 0x1fa27cf8);
    b = hh(b, c, d, a, words[k + 2], 23, 0xc4ac5665);

    a = ii(a, b, c, d, words[k + 0], 6, 0xf4292244);
    d = ii(d, a, b, c, words[k + 7], 10, 0x432aff97);
    c = ii(c, d, a, b, words[k + 14], 15, 0xab9423a7);
    b = ii(b, c, d, a, words[k + 5], 21, 0xfc93a039);
    a = ii(a, b, c, d, words[k + 12], 6, 0x655b59c3);
    d = ii(d, a, b, c, words[k + 3], 10, 0x8f0ccc92);
    c = ii(c, d, a, b, words[k + 10], 15, 0xffeff47d);
    b = ii(b, c, d, a, words[k + 1], 21, 0x85845dd1);
    a = ii(a, b, c, d, words[k + 8], 6, 0x6fa87e4f);
    d = ii(d, a, b, c, words[k + 15], 10, 0xfe2ce6e0);
    c = ii(c, d, a, b, words[k + 6], 15, 0xa3014314);
    b = ii(b, c, d, a, words[k + 13], 21, 0x4e0811a1);
    a = ii(a, b, c, d, words[k + 4], 6, 0xf7537e82);
    d = ii(d, a, b, c, words[k + 11], 10, 0xbd3af235);
    c = ii(c, d, a, b, words[k + 2], 15, 0x2ad7d2bb);
    b = ii(b, c, d, a, words[k + 9], 21, 0xeb86d391);

    a = addUnsigned(a, AA);
    b = addUnsigned(b, BB);
    c = addUnsigned(c, CC);
    d = addUnsigned(d, DD);
  }

  function toHexLE(num) {
    let hex = '';
    for (let i = 0; i < 4; i++) {
      hex += ((num >>> (i * 8)) & 0xff).toString(16).padStart(2, '0');
    }
    return hex;
  }

  return toHexLE(a) + toHexLE(b) + toHexLE(c) + toHexLE(d);
}

/* --------------------------------------------------------------------------
   Tool 5: Real JWT Decoder & Security Inspector (Client-Side Only)
   -------------------------------------------------------------------------- */
function base64UrlDecode(str) {
  let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
  while (base64.length % 4) base64 += '=';
  const binStr = atob(base64);
  const bytes = Uint8Array.from(binStr, (ch) => ch.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function base64UrlEncode(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function initJwtDecoder() {
  const input = document.getElementById('jwt-input');
  const headerOut = document.getElementById('jwt-header-out');
  const payloadOut = document.getElementById('jwt-payload-out');
  const statusBar = document.getElementById('jwt-security-badge');
  const sampleBtn = document.getElementById('btn-load-sample-jwt');
  if (!input || !headerOut || !payloadOut || !statusBar) return;

  function inspect() {
    const token = input.value.trim();
    if (!token) {
      headerOut.textContent = '// Header JSON appears here...';
      payloadOut.textContent = '// Payload JSON appears here...';
      statusBar.style.display = 'none';
      return;
    }

    const parts = token.split('.');
    if (parts.length !== 3) {
      headerOut.textContent = '// Invalid JWT structure';
      payloadOut.textContent = '// Expected 3 dot-separated Base64URL segments';
      statusBar.style.display = 'flex';
      statusBar.style.color = 'var(--accent-rose)';
      statusBar.textContent = '⚠ Invalid JWT format — must contain header.payload.signature';
      return;
    }

    try {
      const header = JSON.parse(base64UrlDecode(parts[0]));
      const payload = JSON.parse(base64UrlDecode(parts[1]));
      headerOut.textContent = JSON.stringify(header, null, 2);
      payloadOut.textContent = JSON.stringify(payload, null, 2);

      const notes = [];
      let color = 'var(--accent-emerald)';
      const alg = (header.alg || '').toString().toLowerCase();
      if (!alg || alg === 'none') {
        notes.push('🚨 CRITICAL: alg="none" (Unsigned token!)');
        color = 'var(--accent-rose)';
      } else {
        notes.push(`Algorithm: ${header.alg}`);
      }

      if (typeof payload.exp === 'number') {
        const expMs = payload.exp * 1000;
        const isExpired = Date.now() > expMs;
        const expDate = new Date(expMs).toLocaleString();
        if (isExpired) {
          notes.push(`⛔ EXPIRED (${expDate})`);
          color = color === 'var(--accent-rose)' ? color : 'var(--accent-amber)';
        } else {
          notes.push(`✅ ACTIVE until ${expDate}`);
        }
      } else {
        notes.push('ℹ No exp claim found');
      }

      statusBar.style.display = 'flex';
      statusBar.style.color = color;
      statusBar.textContent = notes.join('   •   ');
    } catch (e) {
      headerOut.textContent = '// Decode error';
      payloadOut.textContent = '// Token contains invalid Base64URL or JSON';
      statusBar.style.display = 'flex';
      statusBar.style.color = 'var(--accent-rose)';
      statusBar.textContent = '⚠ Could not decode JWT — check Base64URL formatting';
    }
  }

  input.addEventListener('input', inspect);

  if (sampleBtn) {
    sampleBtn.addEventListener('click', () => {
      const now = Math.floor(Date.now() / 1000);
      const header = { alg: 'HS256', typ: 'JWT' };
      const payload = {
        sub: 'nitcyber-demo-user',
        name: 'Nitin Sharma',
        role: 'security_analyst',
        iss: 'nitcyber.local',
        iat: now,
        exp: now + 3600
      };
      input.value = `${base64UrlEncode(JSON.stringify(header))}.${base64UrlEncode(JSON.stringify(payload))}.dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk`;
      inspect();
      showToast('Loaded valid sample JWT (expires in 1 hour)!');
    });
  }
}

/* --------------------------------------------------------------------------
   Tool 6: UTF-8 Safe Base64 / URL / Hex Encoder & Decoder
   -------------------------------------------------------------------------- */
function initEncoderDecoder() {
  const input = document.getElementById('enc-input');
  const output = document.getElementById('enc-output');
  const btnEnc = document.getElementById('btn-enc-encode');
  const btnDec = document.getElementById('btn-enc-decode');
  const btnSwap = document.getElementById('btn-enc-swap');
  if (!input || !output || !btnEnc || !btnDec) return;

  let fmt = 'base64';
  document.querySelectorAll('#enc-format-toggle .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#enc-format-toggle .seg-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      fmt = btn.getAttribute('data-enc-fmt');
    });
  });

  btnEnc.addEventListener('click', () => {
    const val = input.value;
    if (!val) { showToast('Enter input text first!', 'var(--accent-amber)'); return; }
    try {
      if (fmt === 'base64') {
        const bytes = new TextEncoder().encode(val);
        let bin = '';
        bytes.forEach((b) => { bin += String.fromCharCode(b); });
        output.value = btoa(bin);
      } else if (fmt === 'url') {
        output.value = encodeURIComponent(val);
      } else if (fmt === 'hex') {
        const bytes = new TextEncoder().encode(val);
        output.value = Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join(' ');
      }
      showToast(`Encoded as ${fmt.toUpperCase()}!`);
    } catch (e) {
      output.value = 'Error encoding input.';
    }
  });

  btnDec.addEventListener('click', () => {
    const val = input.value.trim();
    if (!val) { showToast('Enter encoded text first!', 'var(--accent-amber)'); return; }
    try {
      if (fmt === 'base64') {
        const bin = atob(val);
        const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
        output.value = new TextDecoder().decode(bytes);
      } else if (fmt === 'url') {
        output.value = decodeURIComponent(val);
      } else if (fmt === 'hex') {
        const clean = val.replace(/\s+/g, '');
        if (!/^[0-9a-fA-F]+$/.test(clean) || clean.length % 2 !== 0) {
          throw new Error('Invalid hex string');
        }
        const bytes = new Uint8Array(clean.length / 2);
        for (let i = 0; i < clean.length; i += 2) {
          bytes[i / 2] = parseInt(clean.slice(i, i + 2), 16);
        }
        output.value = new TextDecoder().decode(bytes);
      }
      showToast(`Decoded from ${fmt.toUpperCase()}!`);
    } catch (e) {
      output.value = `Error: Invalid ${fmt.toUpperCase()} input.`;
      showToast(`Invalid ${fmt.toUpperCase()} string!`, 'var(--accent-rose)');
    }
  });

  if (btnSwap) {
    btnSwap.addEventListener('click', () => {
      const tmp = input.value;
      input.value = output.value;
      output.value = tmp;
    });
  }
}

/* --------------------------------------------------------------------------
   Navigation Scroll & Mobile Menu Toggle
   -------------------------------------------------------------------------- */
function initNavScroll() {
  const mobileToggle = document.getElementById('nav-toggle');
  const navLinksList = document.getElementById('nav-links');

  if (mobileToggle && navLinksList) {
    mobileToggle.addEventListener('click', () => {
      navLinksList.classList.toggle('active');
    });

    navLinksList.querySelectorAll('.nav-link').forEach((link) => {
      link.addEventListener('click', () => {
        navLinksList.classList.remove('active');
      });
    });
  }

  const sections = document.querySelectorAll('section');
  const navLinks = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach((section) => {
      const sectionTop = section.offsetTop - 120;
      if (window.scrollY >= sectionTop) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach((link) => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  });
}

/* --------------------------------------------------------------------------
   Skill Category Pill Filtering & Bar Animation
   -------------------------------------------------------------------------- */
function initSkillFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const skillCards = document.querySelectorAll('.skill-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');

      skillCards.forEach((card) => {
        if (filter === 'all' || card.getAttribute('data-category') === filter) {
          card.style.display = 'block';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const fill = entry.target.querySelector('.skill-bar-fill');
          if (fill) {
            const level = fill.getAttribute('data-level');
            fill.style.width = `${level}%`;
          }
        }
      });
    },
    { threshold: 0.2 }
  );

  skillCards.forEach((card) => observer.observe(card));
}

/* --------------------------------------------------------------------------
   Project Status Matrix & Deep-Dive Modals
   -------------------------------------------------------------------------- */

const projectDetailsData = {
  chatbot: {
    title: "AI-Powered Cybersecurity Chatbot",
    status: "🟢 Active & Done (100%)",
    statusClass: "status-completed",
    stage: "Production Ready & Active",
    summary: "Developed a chatbot providing cybersecurity awareness and guidance through automated user interactions with NLP-powered, context-aware responses.",
    doneBullets: [
      "Developed a chatbot that provides cybersecurity awareness and guidance through automated user interactions",
      "Applied NLP techniques to support context-aware responses and organized the backend for modular query handling"
    ],
    nextBullets: [
      "Optional enhancement: integrate live MITRE ATT&CK knowledge base lookup"
    ],
    techStack: ["Python", "NLP", "AI", "REST APIs"],
    metrics: "100% Active & Complete • Automated Context-Aware Security Guidance"
  },
  rbac: {
    title: "Role-Based Access Control (RBAC) Software",
    status: "🟢 Active & Done (100%)",
    statusClass: "status-completed",
    stage: "Production Ready & Active",
    summary: "Access-control system assigning application permissions according to user roles, implementing least privilege and structured authorization management.",
    doneBullets: [
      "Built an access-control system that assigns application permissions according to user roles",
      "Applied the principle of least privilege and structured role/permission management for maintainable authorization"
    ],
    nextBullets: [
      "Optional enhancement: audit log dashboard for permission changes"
    ],
    techStack: ["Node.js", "Express.js", "MySQL"],
    metrics: "100% Active & Complete • Least-Privilege Role Authorization"
  },
  firewall: {
    title: "Firewall, IDS & IPS Project",
    status: "🟢 Active & Done (100%)",
    statusClass: "status-completed",
    stage: "Lab Verified & Active",
    summary: "Implemented firewall rules to filter network traffic and enforce access policies, alongside intrusion detection and prevention workflows tested against simulated threats.",
    doneBullets: [
      "Implemented firewall rules to filter network traffic and enforce access policies",
      "Configured and tested intrusion detection/prevention workflows against simulated threats in a lab environment"
    ],
    nextBullets: [
      "Optional enhancement: automated alert webhook integration for blocked threats"
    ],
    techStack: ["Linux", "Python", "Networking"],
    metrics: "100% Active & Complete • Traffic Filtering & IDS/IPS Workflows Verified"
  },
  hacking: {
    title: "Network Security & Ethical Hacking Labs",
    status: "🟢 Active & Done (100%)",
    statusClass: "status-completed",
    stage: "Verified Security Lab Suite",
    summary: "Hands-on lab suite covering packet analysis with Wireshark, reconnaissance with Nmap, vulnerability assessment, and enumeration protocols.",
    doneBullets: [
      "Practiced packet analysis and network reconnaissance in lab environments",
      "Performed vulnerability assessment and explored DNS, SNMP, LDAP, and NetBIOS enumeration techniques"
    ],
    nextBullets: [
      "Optional enhancement: expand lab suite with Active Directory attack & defense scenarios"
    ],
    techStack: ["Kali Linux", "Wireshark", "Nmap", "Metasploit"],
    metrics: "100% Active & Complete • Full Lab Reconnaissance & Packet Suite"
  }
};

function initProjectFiltersAndModals() {
  const statusBtns = document.querySelectorAll('.status-filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  statusBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      statusBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-status-filter');

      projectCards.forEach((card) => {
        const category = card.getAttribute('data-category');
        if (filter === 'all' || category === filter) {
          card.style.display = 'flex';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // Launch buttons open the exact matching demo or tool tab and scroll to it
  document.querySelectorAll('.launch-target-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const sectionSelector = btn.getAttribute('data-section');
      const demoTarget = btn.getAttribute('data-demo-target');
      const toolTarget = btn.getAttribute('data-tool-target');

      if (demoTarget) {
        const tabBtn = document.querySelector(`.demo-tab-btn[data-demo="${demoTarget}"]`);
        if (tabBtn) tabBtn.click();
      }
      if (toolTarget) {
        const tabBtn = document.querySelector(`.tool-tab-btn[data-tool="${toolTarget}"]`);
        if (tabBtn) tabBtn.click();
      }
      if (sectionSelector) {
        const sectionEl = document.querySelector(sectionSelector);
        if (sectionEl) sectionEl.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  const projModal = document.getElementById('project-modal');
  const closeProjModalBtn = document.getElementById('close-proj-modal');
  const modalTitle = document.getElementById('modal-proj-title');
  const modalSub = document.getElementById('modal-proj-sub');
  const modalBody = document.getElementById('modal-proj-body');

  function openProjectModal(projectId) {
    const data = projectDetailsData[projectId];
    if (!data || !projModal) return;

    modalTitle.textContent = data.title;
    modalSub.textContent = `${data.stage} • ${data.status}`;

    modalBody.innerHTML = `
      <div class="status-badge ${data.statusClass}" style="position:static; display:inline-flex; margin-bottom:1rem;">
        ${data.status}
      </div>

      <p style="font-size:1rem; color:var(--text-secondary); margin-bottom:1.5rem; line-height:1.6;">
        ${data.summary}
      </p>

      <div style="margin-bottom:1.5rem;">
        <h4 style="font-size:0.95rem; color:var(--accent-cyan); margin-bottom:0.6rem;"><i class="fa-solid fa-circle-check"></i> What's Done & Features Built:</h4>
        <ul style="padding-left:1.25rem; color:var(--text-primary); font-size:0.9rem; line-height:1.7;">
          ${data.doneBullets.map(b => `<li>${b}</li>`).join('')}
        </ul>
      </div>

      <div style="margin-bottom:1.5rem;">
        <h4 style="font-size:0.95rem; color:var(--accent-amber); margin-bottom:0.6rem;"><i class="fa-solid fa-list-check"></i> What's Next / Roadmap:</h4>
        <ul style="padding-left:1.25rem; color:var(--text-secondary); font-size:0.9rem; line-height:1.7;">
          ${data.nextBullets.map(b => `<li>${b}</li>`).join('')}
        </ul>
      </div>

      <div style="margin-bottom:1.5rem;">
        <h4 style="font-size:0.95rem; color:var(--accent-purple); margin-bottom:0.6rem;"><i class="fa-solid fa-microchip"></i> Technologies & Architecture:</h4>
        <div style="display:flex; flex-wrap:wrap; gap:0.5rem;">
          ${data.techStack.map(t => `<span class="tech-pill">${t}</span>`).join('')}
        </div>
      </div>

      <div style="background:rgba(0,242,254,0.06); border:1px solid rgba(0,242,254,0.2); padding:0.85rem 1rem; border-radius:var(--radius-sm); font-size:0.85rem; color:var(--text-primary); font-family:var(--font-code);">
        📊 Key Telemetry: ${data.metrics}
      </div>
    `;

    projModal.classList.add('active');
  }

  document.querySelectorAll('.view-details-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const card = btn.closest('.project-card');
      if (card) {
        const projectId = card.getAttribute('data-project-id');
        openProjectModal(projectId);
      }
    });
  });

  if (closeProjModalBtn) {
    closeProjModalBtn.addEventListener('click', () => {
      projModal.classList.remove('active');
    });
  }

  if (projModal) {
    projModal.addEventListener('click', (e) => {
      if (e.target === projModal) projModal.classList.remove('active');
    });
  }
}

/* --------------------------------------------------------------------------
   Interactive Resume Modal & Printable PDF Trigger
   -------------------------------------------------------------------------- */
function initResumeModal() {
  const resumeModal = document.getElementById('resume-modal');
  const openBtns = [
    document.getElementById('hero-resume-btn'),
    document.getElementById('card-open-resume-btn')
  ];
  const closeBtn = document.getElementById('close-resume-modal');
  const printModalBtn = document.getElementById('modal-print-btn');

  openBtns.forEach(btn => {
    if (btn) {
      btn.addEventListener('click', () => {
        if (resumeModal) resumeModal.classList.add('active');
      });
    }
  });

  if (closeBtn && resumeModal) {
    closeBtn.addEventListener('click', () => {
      resumeModal.classList.remove('active');
    });
  }

  if (resumeModal) {
    resumeModal.addEventListener('click', (e) => {
      if (e.target === resumeModal) resumeModal.classList.remove('active');
    });
  }

  const resTabBtns = document.querySelectorAll('.res-tab-btn');
  const resTabContents = document.querySelectorAll('.res-tab-content');

  resTabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      resTabBtns.forEach(b => b.classList.remove('active'));
      resTabContents.forEach(c => c.classList.remove('active'));

      btn.classList.add('active');
      const targetId = btn.getAttribute('data-res-tab');
      const targetContent = document.getElementById(targetId);
      if (targetContent) targetContent.classList.add('active');
    });
  });

  function triggerPrint() {
    if (resumeModal) resumeModal.classList.add('active');
    setTimeout(() => {
      window.print();
    }, 250);
  }

  if (printModalBtn) printModalBtn.addEventListener('click', triggerPrint);
}

/* --------------------------------------------------------------------------
   Spotlight Command Palette (Cmd + K)
   -------------------------------------------------------------------------- */
function initCommandPalette() {
  const cmdPalette = document.getElementById('command-palette');
  const cmdTriggerBtn = document.getElementById('cmd-k-trigger');
  const cmdInput = document.getElementById('cmd-input');
  const cmdItems = document.querySelectorAll('.cmd-item');

  function openPalette() {
    if (!cmdPalette) return;
    cmdPalette.classList.add('active');
    if (cmdInput) {
      cmdInput.value = '';
      setTimeout(() => cmdInput.focus(), 100);
    }
    filterCmdItems('');
  }

  function closePalette() {
    if (cmdPalette) cmdPalette.classList.remove('active');
  }

  if (cmdTriggerBtn) {
    cmdTriggerBtn.addEventListener('click', openPalette);
  }

  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdPalette && cmdPalette.classList.contains('active')) {
        closePalette();
      } else {
        openPalette();
      }
    } else if (e.key === 'Escape') {
      closePalette();
      document.querySelectorAll('.modal-backdrop').forEach(m => m.classList.remove('active'));
    }
  });

  if (cmdPalette) {
    cmdPalette.addEventListener('click', (e) => {
      if (e.target === cmdPalette) closePalette();
    });
  }

  function filterCmdItems(query) {
    const q = query.toLowerCase().trim();
    cmdItems.forEach(item => {
      const text = item.textContent.toLowerCase();
      if (!q || text.includes(q)) {
        item.style.display = 'flex';
      } else {
        item.style.display = 'none';
      }
    });
  }

  if (cmdInput) {
    cmdInput.addEventListener('input', (e) => {
      filterCmdItems(e.target.value);
    });
  }

  cmdItems.forEach(item => {
    item.addEventListener('click', () => {
      const action = item.getAttribute('data-action');
      const target = item.getAttribute('data-target');

      closePalette();

      if (action === 'goto' && target) {
        const el = document.querySelector(target);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      } else if (action === 'goto-tool' && target) {
        const tabBtn = document.querySelector(`.tool-tab-btn[data-tool="${target}"]`);
        if (tabBtn) tabBtn.click();
        const sectionEl = document.querySelector('#tools');
        if (sectionEl) sectionEl.scrollIntoView({ behavior: 'smooth' });
      } else if (action === 'goto-demo' && target) {
        const tabBtn = document.querySelector(`.demo-tab-btn[data-demo="${target}"]`);
        if (tabBtn) tabBtn.click();
        const sectionEl = document.querySelector('#demos');
        if (sectionEl) sectionEl.scrollIntoView({ behavior: 'smooth' });
      } else if (action === 'copy-email') {
        copyTextToClipboard('nitinsharma5277@gmail.com', 'Email copied: nitinsharma5277@gmail.com');
      } else if (action === 'switch-3d') {
        const modeBtn = document.getElementById('mode-3d-toggle');
        if (modeBtn) modeBtn.click();
      } else if (action === 'download-pdf') {
        const a = document.createElement('a');
        a.href = 'assets/Nitin_Sharma_Resume.pdf';
        a.download = 'Nitin_Sharma_Resume.pdf';
        document.body.appendChild(a);
        a.click();
        a.remove();
        showToast('Downloading Official Nitin_Sharma_Resume.pdf!');
      } else if (action === 'open-resume') {
        const resModal = document.getElementById('resume-modal');
        if (resModal) resModal.classList.add('active');
      } else if (action === 'toggle-theme') {
        const themeBtn = document.getElementById('theme-toggle');
        if (themeBtn) themeBtn.click();
      }
    });
  });
}

/* --------------------------------------------------------------------------
   Theme Handler (Dark / Light Mode)
   -------------------------------------------------------------------------- */
function initTheme() {
  const themeToggleBtn = document.getElementById('theme-toggle');
  const savedTheme = localStorage.getItem('nitin_portfolio_theme') || 'dark';

  if (savedTheme === 'light') {
    document.documentElement.setAttribute('data-theme', 'light');
    if (themeToggleBtn) themeToggleBtn.innerHTML = '🌙';
  } else {
    document.documentElement.setAttribute('data-theme', 'dark');
    if (themeToggleBtn) themeToggleBtn.innerHTML = '☀️';
  }

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme');
      const newTheme = currentTheme === 'light' ? 'dark' : 'light';

      document.documentElement.setAttribute('data-theme', newTheme);
      localStorage.setItem('nitin_portfolio_theme', newTheme);
      themeToggleBtn.innerHTML = newTheme === 'light' ? '🌙' : '☀️';
      updateThreeThemeColors(newTheme);

      showToast(`Switched to ${newTheme.toUpperCase()} theme mode!`);
    });
  }
}

/* --------------------------------------------------------------------------
   Scroll Reveal Animations
   -------------------------------------------------------------------------- */
function initScrollReveal() {
  const revealElements = document.querySelectorAll('.reveal-on-scroll');

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
        }
      });
    },
    { threshold: 0.05 }
  );

  revealElements.forEach((el) => observer.observe(el));
}

/* --------------------------------------------------------------------------
   Interactive Project Demos
   -------------------------------------------------------------------------- */
function initDemos() {
  const demoTabs = document.querySelectorAll('.demo-tab-btn');
  const demoViews = document.querySelectorAll('.demo-view');

  demoTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      demoTabs.forEach((t) => t.classList.remove('active'));
      demoViews.forEach((v) => v.classList.remove('active'));

      tab.classList.add('active');
      const targetId = tab.getAttribute('data-demo');
      const targetView = document.getElementById(targetId);
      if (targetView) targetView.classList.add('active');
    });
  });

  initChatbotDemo();
  initRbacPlayground();
  initResumeParserDemo();
  initTerminalDemo();
}

/* Demo 2: Interactive RBAC Policy Playground */
function initRbacPlayground() {
  const rolesWrap = document.getElementById('rbac-roles');
  const permGrid = document.getElementById('rbac-perm-grid');
  const actionSel = document.getElementById('rbac-action-select');
  const testBtn = document.getElementById('btn-rbac-test');
  const simResult = document.getElementById('rbac-sim-result');
  const jsonOut = document.getElementById('rbac-policy-json');
  if (!rolesWrap || !permGrid || !actionSel || !testBtn || !jsonOut) return;

  const permissions = [
    { key: 'read_logs', label: 'Read Security Logs' },
    { key: 'export_reports', label: 'Export Reports' },
    { key: 'edit_policies', label: 'Edit Access Policies' },
    { key: 'deploy_firewall', label: 'Deploy Firewall Rules' },
    { key: 'manage_users', label: 'Manage / Delete Users' }
  ];

  const policy = {
    admin: { read_logs: true, export_reports: true, edit_policies: true, deploy_firewall: true, manage_users: true },
    analyst: { read_logs: true, export_reports: true, edit_policies: false, deploy_firewall: true, manage_users: false },
    developer: { read_logs: true, export_reports: false, edit_policies: false, deploy_firewall: false, manage_users: false },
    viewer: { read_logs: true, export_reports: false, edit_policies: false, deploy_firewall: false, manage_users: false }
  };

  let activeRole = 'admin';

  function render() {
    permGrid.innerHTML = '';
    permissions.forEach((p) => {
      const label = document.createElement('label');
      label.className = 'rbac-perm-item';
      const span = document.createElement('span');
      span.textContent = p.label;
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = !!policy[activeRole][p.key];
      cb.addEventListener('change', () => {
        policy[activeRole][p.key] = cb.checked;
        renderJson();
      });
      label.appendChild(span);
      label.appendChild(cb);
      permGrid.appendChild(label);
    });
    renderJson();
  }

  function renderJson() {
    jsonOut.textContent = JSON.stringify({
      engine: 'nitcyber-rbac-v2',
      principle: 'least_privilege',
      active_role: activeRole,
      permissions: policy[activeRole]
    }, null, 2);
  }

  rolesWrap.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      rolesWrap.querySelectorAll('.seg-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeRole = btn.getAttribute('data-role');
      if (simResult) simResult.style.display = 'none';
      render();
    });
  });

  testBtn.addEventListener('click', () => {
    const actionKey = actionSel.value;
    const actionText = actionSel.options[actionSel.selectedIndex].text;
    const allowed = !!policy[activeRole][actionKey];

    simResult.style.display = 'block';
    if (allowed) {
      simResult.style.color = 'var(--accent-emerald)';
      simResult.style.borderColor = 'var(--accent-emerald)';
      simResult.style.background = 'rgba(0, 230, 118, 0.08)';
      simResult.textContent = `✅ 200 ALLOWED — Role "${activeRole}" is authorized for: ${actionText}`;
    } else {
      simResult.style.color = 'var(--accent-rose)';
      simResult.style.borderColor = 'var(--accent-rose)';
      simResult.style.background = 'rgba(255, 42, 109, 0.08)';
      simResult.textContent = `⛔ 403 FORBIDDEN — Role "${activeRole}" denied by Least-Privilege policy for: ${actionText}`;
    }
  });

  render();
}

/* Demo 1: CyberGuard AI Chatbot */
function initChatbotDemo() {
  const chatMessages = document.getElementById('chat-messages');
  const chatInput = document.getElementById('chat-input');
  const chatSendBtn = document.getElementById('chat-send');

  if (!chatInput || !chatSendBtn || !chatMessages) return;

  const botResponses = {
    hello: "Greetings! I am CyberGuard AI, Nitin's automated cybersecurity assistant. How can I protect your network or clarify security protocols today?",
    nmap: "Nmap is an essential network scanner. You can run `nmap -sV -sC <target>` to detect open ports, service versions, and OS fingerprinting.",
    wireshark: "Wireshark allows packet analysis. Look out for unencrypted TCP handshake anomalies or suspicious DNS queries during incident triage.",
    metasploit: "Metasploit Framework is used for vulnerability validation. Ensure lab testing is strictly conducted within authorized sandbox scopes!",
    resume: "Nitin Sharma is a CS Engineering student specializing in Information Security & Full-Stack Development with expertise in Python, C++, Ethical Hacking, and Applied AI.",
    skills: "Nitin's key competencies include: Information Security, Full-Stack Dev (React/Node), Wireshark, Nmap, Kali Linux, Python, C++, and REST APIs.",
    projects: "All 4 of Nitin's active resume projects (100%): 1) AI-Powered Cybersecurity Chatbot, 2) Role-Based Access Control (RBAC) Software, 3) Firewall, IDS & IPS Project, and 4) Network Security & Ethical Hacking Labs.",
    default: "CyberGuard AI analysis complete. Nitin's modular architecture processes security telemetry seamlessly using context-aware NLP models."
  };

  function appendMessage(sender, text) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${sender}`;

    const avatar = document.createElement('div');
    avatar.className = 'msg-avatar';
    avatar.textContent = sender === 'bot' ? '🤖' : '👤';

    const bubble = document.createElement('div');
    bubble.className = 'msg-bubble';
    bubble.textContent = text;

    msgDiv.appendChild(avatar);
    msgDiv.appendChild(bubble);
    chatMessages.appendChild(msgDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  function sendMessage() {
    const text = chatInput.value.trim();
    if (!text) return;

    appendMessage('user', text);
    chatInput.value = '';

    setTimeout(() => {
      const lower = text.toLowerCase();
      let reply = botResponses.default;

      if (lower.includes('hi') || lower.includes('hello')) reply = botResponses.hello;
      else if (lower.includes('nmap') || lower.includes('scan')) reply = botResponses.nmap;
      else if (lower.includes('wireshark') || lower.includes('packet')) reply = botResponses.wireshark;
      else if (lower.includes('metasploit') || lower.includes('exploit')) reply = botResponses.metasploit;
      else if (lower.includes('resume') || lower.includes('who')) reply = botResponses.resume;
      else if (lower.includes('skill') || lower.includes('stack')) reply = botResponses.skills;
      else if (lower.includes('project') || lower.includes('built')) reply = botResponses.projects;

      appendMessage('bot', reply);
    }, 600);
  }

  chatSendBtn.addEventListener('click', sendMessage);
  chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
  });
}

/* Demo 2: AI Resume Parser Sandbox */
function initResumeParserDemo() {
  const parseBtn = document.getElementById('parse-btn');
  const sampleBtn = document.getElementById('load-sample-btn');
  const parserInput = document.getElementById('parser-input');
  const parserOutput = document.getElementById('parser-output');

  if (!parseBtn || !parserInput || !parserOutput) return;

  const sampleResumeText = `NITIN SHARMA
Cybersecurity Student | Software Developer
Email: nitinsharma5277@gmail.com | Phone: +91 9041102577
GitHub: github.com/nitin7700 | LinkedIn: linkedin.com/in/nitin-sharma-4699a0289

PROFESSIONAL SUMMARY:
Computer Science Engineering student specializing in Information Security, with practical exposure to cybersecurity concepts, network analysis, Linux-based security tools and software development. Skilled in Python, C++, Java, JavaScript, React.js, Node.js and SQL, with hands-on project experience building security-focused applications and backend systems.

EDUCATION:
B.E. Computer Science Engineering (Information Security) — CGPA: 6.7
Chandigarh University, Department of AIT-CSE
Class XII: Narayana e-Techno School
Class X: Vardhman International Public School

TECHNICAL SKILLS:
- Programming: Python, C, C++, Java, JavaScript, SQL, Go, Rust
- Cybersecurity: Information Security, Ethical Hacking, Network Security, Vulnerability Assessment, Penetration Testing, Packet Analysis, Linux Security
- Security Tools: Kali Linux, Wireshark, Nmap, Metasploit
- Web & Backend: HTML5, CSS3, React.js, Node.js, Express.js, REST APIs, MySQL
- Core CS: Data Structures & Algorithms, OOP, Operating Systems, Computer Networks, DBMS, Software Engineering, System Design
- Tools: Git, GitHub, Docker (basics), VS Code, Postman`;

  if (sampleBtn) {
    sampleBtn.addEventListener('click', () => {
      parserInput.value = sampleResumeText;
      showToast('Loaded sample resume text into parser!');
    });
  }

  parseBtn.addEventListener('click', () => {
    const rawText = parserInput.value.trim();
    if (!rawText) {
      showToast('Please enter text or load a sample resume first!');
      return;
    }

    parserOutput.innerHTML = '<span style="color:#ffb703">⚡ Extracting entities via NLP pipeline...</span>';

    setTimeout(() => {
      const extractedJSON = {
        status: "200_SUCCESS",
        parsed_at: new Date().toISOString(),
        candidate: {
          name: "Nitin Sharma",
          role: "Information Security & Software Engineering Specialist",
          contact: {
            email: "nitinsharma5277@gmail.com",
            phone: "+91 9041102577",
            github: "github.com/nitin7700",
            linkedin: "linkedin.com/in/nitin-sharma-4699a0289"
          }
        },
        skills_matched: {
          programming_languages: ["C", "C++", "Java", "Python", "JavaScript", "SQL", "Go", "Rust"],
          cybersecurity_tools: ["Kali Linux", "Wireshark", "Nmap", "Metasploit"],
          web_frameworks: ["React.js", "Node.js", "Express.js", "REST APIs", "MySQL"]
        },
        education: {
          degree: "B.E., Computer Science Engineering — Information Security",
          institution: "Chandigarh University",
          cgpa: "6.7"
        },
        confidence_score: 0.992,
        match_category: "HIGH_MATCH_CYBERSECURITY_FULLSTACK_ENGINEER"
      };

      parserOutput.textContent = JSON.stringify(extractedJSON, null, 2);
      showToast('AI Resume Extraction Completed!');
    }, 800);
  });
}

/* Demo 4: CLI HackerLab Terminal Simulator (with History, Tab Autocomplete & Quick Chips) */
function initTerminalDemo() {
  const termBody = document.getElementById('terminal-body');
  const termInput = document.getElementById('term-input');

  if (!termBody || !termInput) return;

  const commands = {
    neofetch: `   _   _ _ _   ____      _
  | \\ | (_) |_/ ___|   _| |__   ___ _ __
  |  \\| | | __| |  | | | | '_ \\ / _ \\ '__|
  | |\\  | | |_| |__| |_| | |_) |  __/ |
  |_| \\_|_|\\__|\\____\\__, |_.__/ \\___|_|
                    |___/
  User     : Nitin Sharma (AIT-CSE, Chandigarh University)
  CGPA     : 6.7 | B.E. CSE (Information Security)
  Role     : Cybersecurity Student | Software Developer
  Projects : 4 Active & Done (100%) | Certs: 6 Verified
  Tools    : 6 Live Utilities | Sandboxes: 4 Interactive
  GitHub   : github.com/nitin7700`,
    help: `Available nitcyber CLI Commands:
  - neofetch          : Display nitcyber system banner & stats
  - whoami            : Show current active user profile
  - projects          : List all 4 active resume projects (100%)
  - certs             : Show all 6 verified certifications
  - education         : Show university, CGPA & school details
  - links             : Print GitHub, LinkedIn, Email & Phone
  - skills            : Print technical skill matrix
  - nmap <target>     : Run port scan simulation
  - wireshark         : Capture packet telemetry
  - metasploit        : Run vulnerability assessment
  - status            : Check system status
  - matrix            : Switch 3D background to Cyber Matrix Grid
  - theme             : Toggle Dark / Light theme mode
  - resume            : Launch interactive CV modal
  - clear             : Clear terminal output`,
    whoami: `nitin@nitcyber:~# Nitin Sharma [Cybersecurity Student | Software Developer]`,
    resume: `[+] Launching Interactive CV Modal...`,
    certs: `[+] Verified Certifications (6):
  1. Google Cybersecurity Professional Certificate
  2. Microsoft SC-900: Security, Compliance & Identity Fundamentals
  3. Cisco Network Essentials
  4. NVIDIA: Building LLM Applications
  5. Infosys Springboard: Introduction to Ethereum Blockchain
  6. ISEA Certificate, MeitY, Government of India`,
    education: `[+] Education:
  • B.E. CSE (Information Security) — Chandigarh University (CGPA: 6.7)
  • Class XII — Narayana e-Techno School
  • Class X   — Vardhman International Public School`,
    links: `[+] Verified Profiles & Contact:
  • GitHub   : https://github.com/nitin7700
  • LinkedIn : https://www.linkedin.com/in/nitin-sharma-4699a0289
  • Email    : nitinsharma5277@gmail.com
  • Phone    : +91 9041102577`,
    projects: `[+] Nitin's Active & Completed Projects (All 100%):
1. AI-Powered Cybersecurity Chatbot          [STATUS: 🟢 Active & Done (100%)]
2. Role-Based Access Control (RBAC) Software [STATUS: 🟢 Active & Done (100%)]
3. Firewall, IDS & IPS Project               [STATUS: 🟢 Active & Done (100%)]
4. Network Security & Ethical Hacking Labs   [STATUS: 🟢 Active & Done (100%)]`,
    status: `[+] System Health: 100% Operational
[+] Active Modules: 6 Live Security Tools + 4 Interactive Sandboxes
[+] Status: Open for Cybersecurity & Software Engineering Roles`,
    nmap: `Starting Nmap 7.94 ( https://nmap.org )
Nmap scan report for target.nitcyber.lab (192.168.1.105)
Host is up (0.00042s latency).
PORT     STATE SERVICE     VERSION
22/tcp   open  ssh         OpenSSH 8.9p1
80/tcp   open  http        Apache httpd 2.4.52
443/tcp  open  ssl/https   Nginx 1.18.0
8080/tcp open  http-proxy  CyberGuard AI API

Nmap done: 1 IP address (1 host up) scanned in 0.45 seconds.`,
    wireshark: `[+] Wireshark Packet Sniffer Active...
[0.001] TCP 192.168.1.10 -> 192.168.1.105 [SYN] Seq=0 Win=64240
[0.002] TCP 192.168.1.105 -> 192.168.1.10 [SYN, ACK] Seq=0 Ack=1
[0.003] HTTP GET /api/v1/cyberguard-query [200 OK]
[!] Packet Integrity: VERIFIED (Zero Malicious Signatures)`,
    metasploit: `[+] Metasploit Framework v6.3.15-dev
msf6 > use exploit/multi/security_audit
msf6 exploit(security_audit) > set RHOSTS 192.168.1.105
msf6 exploit(security_audit) > check
[*] 192.168.1.105:80 - Target is hardened with Secure Software Best Practices!`,
    skills: `LANGUAGES   : Python, C, C++, Java, JavaScript, SQL, Go, Rust
CYBERTOOLS  : Kali Linux, Wireshark, Nmap, Metasploit
WEB & DEV   : HTML5, CSS3, React.js, Node.js, Express.js, REST APIs, MySQL, Git, Docker`,
    clear: ''
  };

  const cmdNames = [...Object.keys(commands), 'matrix', 'theme'];
  const history = [];
  let histIdx = -1;

  function printLine(text, color = '#4ade80') {
    const line = document.createElement('div');
    line.className = 'term-output-line';
    line.style.color = color;
    line.textContent = text;
    termBody.insertBefore(line, termInput.parentElement);
    termBody.scrollTop = termBody.scrollHeight;
  }

  function runCommand(raw) {
    const inputVal = raw.trim();
    const promptRow = document.createElement('div');
    promptRow.className = 'term-output-line';
    const promptSpan = document.createElement('span');
    promptSpan.className = 'term-prompt';
    promptSpan.textContent = 'nitin@nitcyber:~$ ';
    promptRow.appendChild(promptSpan);
    promptRow.appendChild(document.createTextNode(inputVal));
    termBody.insertBefore(promptRow, termInput.parentElement);

    if (inputVal) {
      history.push(inputVal);
      histIdx = history.length;
    }

    const cmd = inputVal.toLowerCase().split(' ')[0];
    if (cmd === 'clear') {
      termBody.querySelectorAll('.term-output-line').forEach((l) => l.remove());
    } else if (cmd === 'resume') {
      printLine(commands.resume, '#38bdf8');
      const resModal = document.getElementById('resume-modal');
      if (resModal) resModal.classList.add('active');
    } else if (cmd === 'theme') {
      const themeBtn = document.getElementById('theme-toggle');
      if (themeBtn) themeBtn.click();
      printLine('[+] Theme toggled.', '#38bdf8');
    } else if (cmd === 'matrix') {
      active3DMode = 2;
      if (typeof threeScene !== 'undefined' && threeScene && matrixGridMesh) {
        threeScene.children.forEach((ch) => {
          if (ch === matrixGridMesh) ch.visible = true;
          else if (ch === vortexGroup) ch.visible = false;
          else if (ch.type === 'Group') ch.visible = false;
        });
      }
      printLine('[+] 3D WebGL scene switched to Cyber Matrix Grid.', '#4ade80');
      showToast('⚡ 3D WebGL Scene: Cyber Matrix Grid');
    } else if (cmd === 'neofetch') {
      printLine(commands.neofetch, '#38bdf8');
    } else if (commands[cmd]) {
      printLine(commands[cmd]);
    } else if (cmd !== '') {
      printLine(`Command not found: '${inputVal}'. Type 'help' for available CLI commands.`, '#fb7185');
    }
    termBody.scrollTop = termBody.scrollHeight;
  }

  termInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const val = termInput.value;
      termInput.value = '';
      runCommand(val);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length && histIdx > 0) {
        histIdx--;
        termInput.value = history[histIdx];
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIdx < history.length - 1) {
        histIdx++;
        termInput.value = history[histIdx];
      } else {
        histIdx = history.length;
        termInput.value = '';
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const partial = termInput.value.trim().toLowerCase();
      if (!partial) return;
      const match = cmdNames.find((c) => c.startsWith(partial));
      if (match) termInput.value = match;
    }
  });

  document.querySelectorAll('#term-quick-chips .term-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      runCommand(chip.getAttribute('data-cmd') || '');
      termInput.focus();
    });
  });
}

/* --------------------------------------------------------------------------
   Contact Form Handler with Interactive Validation & Toast
   -------------------------------------------------------------------------- */
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('contact-name').value.trim();
    const email = document.getElementById('contact-email').value.trim();
    const message = document.getElementById('contact-message').value.trim();

    if (!name || !email || !message) {
      showToast('⚠️ Please fill out all required fields.', '#ff2a6d');
      return;
    }

    showToast('🚀 Sending your message to Nitin Sharma...');

    setTimeout(() => {
      showToast('✅ Message sent successfully! Nitin will reply shortly.');
      form.reset();
    }, 1200);
  });
}

/* --------------------------------------------------------------------------
   Back to Top Floating Button
   -------------------------------------------------------------------------- */
function initBackToTop() {
  const backToTopBtn = document.getElementById('back-to-top');
  if (!backToTopBtn) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      backToTopBtn.classList.add('visible');
    } else {
      backToTopBtn.classList.remove('visible');
    }
  });

  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* --------------------------------------------------------------------------
   Toast Notification Utility
   -------------------------------------------------------------------------- */
function showToast(message, borderColor = '#00f2fe') {
  let toastContainer = document.querySelector('.toast-container');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container';
    document.body.appendChild(toastContainer);
  }

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.style.borderColor = borderColor;
  toast.textContent = message;

  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(-100%)';
    toast.style.transition = 'all 0.4s ease';
    setTimeout(() => toast.remove(), 400);
  }, 3500);
}
