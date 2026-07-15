/**
 * Parchea todas las páginas HTML del demo PQRS:
 * - Favicon Icon_SCKora
 * - Títulos Demo Sistema PQRS
 * - CSS/JS Virtualito + Driver.js
 */
const fs = require('fs');
const path = require('path');

const pagesDir = path.join(__dirname, '..', 'pages');
const files = fs.readdirSync(pagesDir).filter((f) => f.endsWith('.html'));

const FAVICON =
  '  <link rel="icon" type="image/png" href="../assets/img/Icon_SCKora.png">\n';

const VT_CSS = [
  '  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/driver.js@1.3.5/dist/driver.css">',
  '  <link href="../assets/css/virtualito.css" rel="stylesheet">'
].join('\n');

const VT_SCRIPTS = [
  '  <script src="https://cdn.jsdelivr.net/npm/driver.js@1.3.5/dist/driver.js.iife.js"></script>',
  '  <script src="../assets/js/virtualito/branding.js"></script>',
  '  <script src="../assets/js/virtualito/tour-data.js"></script>',
  '  <script src="../assets/js/virtualito/chat-knowledge.js"></script>',
  '  <script src="../assets/js/virtualito/chat-engine.js"></script>',
  '  <script src="../assets/js/virtualito/store.js"></script>',
  '  <script src="../assets/js/virtualito/tour.js"></script>',
  '  <script src="../assets/js/virtualito/ui.js"></script>',
  '  <script src="../assets/js/virtualito/virtualito.js"></script>'
].join('\n');

const DATA_TOUR = {
  'metrics.html': [
    { find: 'class="app-content"', replace: 'class="app-content" data-tour="dashboard"' }
  ],
  'inbox.html': [
    { find: 'class="app-content"', replace: 'class="app-content" data-tour="pqrs"' }
  ],
  'fpqrs-form.html': [
    { find: 'class="app-content"', replace: 'class="app-content" data-tour="ciudadanos"' }
  ],
  'assignees.html': [
    { find: 'class="app-content"', replace: 'class="app-content" data-tour="funcionarios"' }
  ],
  'case-states.html': [
    { find: 'class="app-content"', replace: 'class="app-content" data-tour="gestion"' }
  ],
  'case-detail.html': [
    { find: 'class="app-content"', replace: 'class="app-content" data-tour="documentos"' }
  ],
  'analytics.html': [
    { find: 'class="app-content"', replace: 'class="app-content" data-tour="reportes"' }
  ],
  'services.html': [
    { find: 'class="app-content"', replace: 'class="app-content" data-tour="config"' }
  ]
};

function patchTitle(html, file) {
  html = html.replace(/<title>[^<]*<\/title>/i, `<title>Demo Sistema PQRS | SCKora Systems</title>`);
  html = html.replace(/content="([^"]*SCKsystems[^"]*)"/gi, 'content="Demo Sistema PQRS — Powered by SCKora Systems"');
  html = html.replace(/>Gestión PQRS</g, '>Demo Sistema PQRS<');
  html = html.replace(/Gestión PQRS \| SCKsystems/g, 'Demo Sistema PQRS | SCKora Systems');
  return html;
}

function ensureFavicon(html) {
  if (html.includes('Icon_SCKora.png')) return html;
  if (html.includes('</title>')) {
    return html.replace('</title>', '</title>\n' + FAVICON.trimEnd());
  }
  return html;
}

function ensureCss(html) {
  if (html.includes('virtualito.css')) return html;
  if (html.includes('responsive.css')) {
    return html.replace(
      /(<link href="\.\.\/assets\/css\/responsive\.css"[^>]*>)/,
      `$1\n${VT_CSS}`
    );
  }
  if (html.includes('</head>')) {
    return html.replace('</head>', `${VT_CSS}\n</head>`);
  }
  return html;
}

function ensureScripts(html) {
  if (html.includes('virtualito/virtualito.js')) return html;
  if (html.includes('</body>')) {
    return html.replace('</body>', `${VT_SCRIPTS}\n</body>`);
  }
  return html;
}

function applyDataTour(html, file) {
  const rules = DATA_TOUR[file];
  if (!rules) return html;
  rules.forEach((rule) => {
    if (html.includes(rule.replace)) return;
    if (html.includes(rule.find)) {
      html = html.replace(rule.find, rule.replace);
    }
  });
  return html;
}

let changed = 0;
files.forEach((file) => {
  const full = path.join(pagesDir, file);
  let html = fs.readFileSync(full, 'utf8');
  const original = html;
  html = patchTitle(html, file);
  html = ensureFavicon(html);
  html = ensureCss(html);
  html = ensureScripts(html);
  html = applyDataTour(html, file);
  if (html !== original) {
    fs.writeFileSync(full, html, 'utf8');
    changed += 1;
    console.log('patched', file);
  }
});

// index.html
const indexPath = path.join(__dirname, '..', 'index.html');
if (fs.existsSync(indexPath)) {
  let indexHtml = fs.readFileSync(indexPath, 'utf8');
  indexHtml = indexHtml
    .replace(/<title>[^<]*<\/title>/i, '<title>Demo Sistema PQRS | SCKora Systems</title>')
    .replace(/content="[^"]*"/, 'content="Demo Sistema PQRS — Powered by SCKora Systems"');
  if (!indexHtml.includes('Icon_SCKora.png')) {
    indexHtml = indexHtml.replace('</title>', '</title>\n  <link rel="icon" type="image/png" href="assets/img/Icon_SCKora.png">');
  }
  fs.writeFileSync(indexPath, indexHtml, 'utf8');
  console.log('patched index.html');
}

console.log('done, files changed:', changed);
