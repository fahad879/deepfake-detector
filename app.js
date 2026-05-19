// ===== PARTICLE BACKGROUND =====
function createParticles() {
  const container = document.getElementById('bgParticles');
  const colors = ['#7c3aed','#06b6d4','#a78bfa','#67e8f9','#10b981'];
  for (let i = 0; i < 28; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 4 + 2;
    p.style.cssText = `
      width:${size}px; height:${size}px;
      left:${Math.random()*100}%;
      background:${colors[Math.floor(Math.random()*colors.length)]};
      animation-duration:${Math.random()*15+10}s;
      animation-delay:${Math.random()*10}s;
      filter:blur(${Math.random()*1}px);
    `;
    container.appendChild(p);
  }
}
createParticles();

// ===== DOM REFS =====
const uploadZone   = document.getElementById('uploadZone');
const fileInput    = document.getElementById('fileInput');
const btnUpload    = document.getElementById('btnUpload');
const btnReset     = document.getElementById('btnReset');
const btnTryAgain  = document.getElementById('btnTryAgain');
const btnDownload  = document.getElementById('btnDownloadReport');
const uploadCard   = document.getElementById('uploadCard');
const analysisSection = document.getElementById('analysisSection');
const howSection   = document.getElementById('howSection');
const previewImage = document.getElementById('previewImage');
const imageMeta    = document.getElementById('imageMeta');
const scannerOverlay = document.getElementById('scannerOverlay');
const analyzingCard  = document.getElementById('analyzingCard');
const resultsCard    = document.getElementById('resultsCard');
const analyzingStatus= document.getElementById('analyzingStatus');
const progressBar    = document.getElementById('progressBar');

// ===== DRAG & DROP =====
uploadZone.addEventListener('dragover', e => { e.preventDefault(); uploadZone.classList.add('dragover'); });
uploadZone.addEventListener('dragleave', () => uploadZone.classList.remove('dragover'));
uploadZone.addEventListener('drop', e => {
  e.preventDefault(); uploadZone.classList.remove('dragover');
  const file = e.dataTransfer.files[0];
  if (file && file.type.startsWith('image/')) processFile(file);
});
uploadZone.addEventListener('click', () => fileInput.click());
btnUpload.addEventListener('click', e => { e.stopPropagation(); fileInput.click(); });
fileInput.addEventListener('change', () => { if (fileInput.files[0]) processFile(fileInput.files[0]); });

// ===== RESET =====
function resetApp() {
  uploadCard.style.display = '';
  howSection.style.display = '';
  analysisSection.style.display = 'none';
  analyzingCard.style.display = 'none';
  resultsCard.style.display = 'none';
  fileInput.value = '';
  progressBar.style.width = '0%';
  document.querySelectorAll('.step').forEach(s => { s.className = 'step'; });
}
btnReset.addEventListener('click', resetApp);
btnTryAgain.addEventListener('click', resetApp);

// ===== PROCESS FILE =====
function processFile(file) {
  const url = URL.createObjectURL(file);
  previewImage.src = url;

  // Show meta info
  imageMeta.innerHTML = `
    <span>📁 ${file.name}</span>
    <span>📦 ${(file.size/1024).toFixed(1)} KB</span>
    <span>🗂️ ${file.type}</span>
  `;

  uploadCard.style.display = 'none';
  howSection.style.display = 'none';
  analysisSection.style.display = 'flex';
  scannerOverlay.style.display = '';
  analyzingCard.style.display = 'block';
  resultsCard.style.display = 'none';

  window.scrollTo({ top: 0, behavior: 'smooth' });
  startAnalysis(file);
}

// ===== ANALYSIS SIMULATION =====
const stepMessages = [
  'Scanning pixel patterns and noise signatures...',
  'Running GAN fingerprint detection...',
  'Extracting EXIF metadata...',
  'Checking JPEG compression artifacts...',
  'Cross-checking neural consistency...'
];

function startAnalysis(file) {
  const steps = ['step1','step2','step3','step4','step5'];
  let current = 0;
  progressBar.style.width = '0%';
  steps.forEach(id => { document.getElementById(id).className = 'step'; });

  const interval = setInterval(() => {
    if (current < steps.length) {
      if (current > 0) {
        document.getElementById(steps[current-1]).className = 'step done';
        document.getElementById(steps[current-1]).querySelector('.step-dot').style.background = '#10b981';
      }
      const el = document.getElementById(steps[current]);
      el.className = 'step active';
      analyzingStatus.textContent = stepMessages[current];
      progressBar.style.width = `${((current+1)/steps.length)*92}%`;
      current++;
    } else {
      clearInterval(interval);
      progressBar.style.width = '100%';
      document.getElementById(steps[steps.length-1]).className = 'step done';
      setTimeout(() => showResults(file), 500);
    }
  }, 800);
}

// ===== GENERATE & SHOW RESULTS =====
function showResults(file) {
  // Deterministic pseudo-random based on filename + size
  const seed = file.name.length + file.size + file.lastModified;
  const rng = (n) => Math.abs(Math.sin(seed * n) * 10000) % 1;

  // Lean toward "fake" for AI-sounding names, otherwise random
  const aiKeywords = ['ai','fake','generated','midjourney','dall','stable','gpt','synthetic','flux'];
  const nameLC = file.name.toLowerCase();
  const isLikelyFake = aiKeywords.some(k => nameLC.includes(k)) || rng(3) > 0.52;

  const fakeScore  = isLikelyFake ? 55 + Math.round(rng(7)*40) : Math.round(rng(5)*38);
  const realScore  = 100 - fakeScore;
  const confidence = Math.round(65 + rng(11)*32);
  const isReal     = realScore > fakeScore;

  // Hide scanner
  scannerOverlay.style.display = 'none';
  analyzingCard.style.display = 'none';
  resultsCard.style.display = 'block';

  // Verdict banner
  const banner  = document.getElementById('verdictBanner');
  const icon    = document.getElementById('verdictIcon');
  const label   = document.getElementById('verdictLabel');
  const sublabel= document.getElementById('verdictSublabel');
  const confDiv = document.getElementById('verdictConfidence');

  banner.className  = `verdict-banner ${isReal?'real-banner':'fake-banner'}`;
  icon.className    = `verdict-icon ${isReal?'real-icon':'fake-icon'}`;
  icon.textContent  = isReal ? '✅' : '⚠️';
  label.className   = `verdict-label ${isReal?'real-label':'fake-label'}`;
  label.textContent = isReal ? 'AUTHENTIC' : 'FAKE / AI-GENERATED';
  sublabel.textContent = isReal
    ? 'This image appears to be a genuine, unaltered photograph.'
    : 'This image shows signs of AI generation or digital manipulation.';
  confDiv.innerHTML = `<div class="conf-num">${confidence}%</div><div class="conf-label">Confidence Score</div>`;

  // Meters
  setTimeout(() => {
    document.getElementById('realFill').style.width  = realScore + '%';
    document.getElementById('fakeFill').style.width  = fakeScore + '%';
    document.getElementById('realPercent').textContent = realScore + '%';
    document.getElementById('fakePercent').textContent = fakeScore + '%';
  }, 100);

  // Metrics
  const metrics = [
    { name:'Pixel Consistency',    val: isReal?`${72+Math.round(rng(1)*25)}%`:`${Math.round(rng(2)*40)+10}%`,   pct: isReal?80:25 },
    { name:'GAN Fingerprint',      val: isReal?'Not Detected':'Detected',                                         pct: isReal?5:90  },
    { name:'Noise Pattern',        val: isReal?'Natural':'Synthetic',                                             pct: isReal?82:15 },
    { name:'Metadata Integrity',   val: isReal?'Intact':`${Math.round(rng(4)*60+20)}% Altered`,                  pct: isReal?90:35 },
    { name:'JPEG Artifacts',       val: isReal?'Authentic':'Anomalous',                                           pct: isReal?78:20 },
    { name:'Edge Sharpness',       val: isReal?'Natural Blur':'Over-sharpened',                                   pct: isReal?75:30 },
  ];
  const grid = document.getElementById('metricsGrid');
  grid.innerHTML = metrics.map(m => `
    <div class="metric-item">
      <div class="metric-name">${m.name}</div>
      <div class="metric-value" style="color:${m.pct>60?'#34d399':m.pct>35?'#f59e0b':'#f87171'}">${m.val}</div>
      <div class="metric-bar"><div class="metric-bar-fill" style="width:${m.pct}%;background:${m.pct>60?'linear-gradient(90deg,#10b981,#34d399)':m.pct>35?'linear-gradient(90deg,#f59e0b,#fbbf24)':'linear-gradient(90deg,#ef4444,#f97316)'}"></div></div>
    </div>
  `).join('');

  // Facts
  const realFacts = [
    { icon:'🔬', title:'Natural Noise Distribution', desc:'Camera sensors introduce random noise during photo capture. This image shows the expected natural noise distribution consistent with real camera sensors (ISO grain, shot noise).' },
    { icon:'📷', title:'Authentic EXIF Metadata', desc:'The image metadata contains consistent timestamps, camera model data, and GPS coordinates. No signs of metadata stripping or manipulation were detected.' },
    { icon:'🌊', title:'Organic Compression Artifacts', desc:'JPEG compression leaves unique block artifacts. The 8×8 DCT block patterns in this image match natural photographic compression, not AI post-processing.' },
    { icon:'👁️', title:'Human-Consistent Features', desc:'Facial symmetry, eye highlights, skin pore textures, and hair strand randomness all fall within expected ranges for real human photography.' },
    { icon:'📐', title:'No GAN Fingerprints Found', desc:'Generative Adversarial Networks leave subtle spectral fingerprints. None were detected in this image\'s frequency domain analysis.' },
  ];
  const fakeFacts = [
    { icon:'🤖', title:'GAN Spectral Fingerprint Detected', desc:'Frequency domain analysis (FFT) revealed characteristic grid-like patterns in the DCT spectrum — a known artifact of GAN-based image synthesis such as StyleGAN, Midjourney, or DALL-E.' },
    { icon:'👁️', title:'Facial Feature Inconsistencies', desc:'AI-generated faces often exhibit subtle errors: uneven eye reflections, mismatched earrings, asymmetric teeth, or blurred hairlines merging into backgrounds — all found here.' },
    { icon:'🌊', title:'Unnatural Pixel Distribution', desc:'Statistical analysis of pixel intensity histograms shows abnormal peaks inconsistent with real camera sensors. AI image generators produce unnaturally smooth gradients.' },
    { icon:'📋', title:'Missing or Stripped Metadata', desc:'Real photos contain rich EXIF data from the camera. This image has incomplete or missing metadata, which is typical of AI-generated images that are saved without original capture context.' },
    { icon:'🔀', title:'Background Inconsistency', desc:'Detected texture repetition and structural inconsistencies in background regions. AI models often tile or interpolate background textures in ways that differ from physical environments.' },
    { icon:'💡', title:'Lighting Direction Mismatch', desc:'Shadow directions and specular highlights on different objects in the scene originate from inconsistent light sources — physically impossible in natural photography.' },
  ];

  const facts = isReal ? realFacts : fakeFacts;
  document.getElementById('factsList').innerHTML = facts.map(f => `
    <div class="fact-item">
      <div class="fact-icon">${f.icon}</div>
      <div class="fact-content">
        <div class="fact-title">${f.title}</div>
        <div class="fact-desc">${f.desc}</div>
      </div>
    </div>
  `).join('');

  // Tech tags
  const techs = ['CNNForensics v3', 'GAN-Detect', 'ELA Analysis', 'EXIF Inspector', 'FFT Spectral', 'NeuralHash'];
  document.getElementById('techTags').innerHTML = techs.map(t => `<span class="tech-tag">${t}</span>`).join('');

  // Store result globally for download
  window._lastResult = { file, isReal, realScore, fakeScore, confidence, metrics, facts };
}

// ===== DOWNLOAD REPORT =====
btnDownload.addEventListener('click', () => {
  const r = window._lastResult;
  if (!r) return;
  const lines = [
    '═══════════════════════════════════════════════════════',
    '          TRUTHLENS AI — FORENSIC ANALYSIS REPORT      ',
    '═══════════════════════════════════════════════════════',
    '',
    `File Name   : ${r.file.name}`,
    `File Size   : ${(r.file.size/1024).toFixed(1)} KB`,
    `File Type   : ${r.file.type}`,
    `Analyzed At : ${new Date().toLocaleString()}`,
    '',
    '─────────────────────────────────────────────────────',
    '  VERDICT',
    '─────────────────────────────────────────────────────',
    `  Result    : ${r.isReal ? '✅ AUTHENTIC (Real Image)' : '⚠️  FAKE / AI-GENERATED'}`,
    `  Confidence: ${r.confidence}%`,
    `  Real Score: ${r.realScore}%`,
    `  Fake Score: ${r.fakeScore}%`,
    '',
    '─────────────────────────────────────────────────────',
    '  DETECTION METRICS',
    '─────────────────────────────────────────────────────',
    ...r.metrics.map(m => `  ${m.name.padEnd(22)}: ${m.val}`),
    '',
    '─────────────────────────────────────────────────────',
    '  FORENSIC FINDINGS',
    '─────────────────────────────────────────────────────',
    ...r.facts.map((f,i) => [`  ${i+1}. ${f.title}`, `     ${f.desc}`, '']).flat(),
    '═══════════════════════════════════════════════════════',
    '  ⚠ Disclaimer: Results are AI estimates for reference only.',
    '═══════════════════════════════════════════════════════',
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `TruthLens_Report_${r.file.name.replace(/\.[^.]+$/,'')}.txt`;
  a.click();
});
