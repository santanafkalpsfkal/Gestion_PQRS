const fs = require('fs');
const path = require('path');

const raw = fs.readFileSync(path.join(__dirname, 'subcategories-raw.txt'), 'utf8').trim();
const lines = raw.split(/\r?\n/).filter(Boolean);

const data = lines.map((line, i) => {
  const parts = line.split('|').map((p) => p.trim());
  if (parts.length < 3) {
    throw new Error('Invalid line: ' + line);
  }
  const [nombre, categoria, responsable] = parts;
  return {
    id: 'sub-adm-' + String(i + 1).padStart(3, '0'),
    nombre,
    categoria,
    responsable,
    notificados: '—',
    estado: 'activo'
  };
});

const out = path.join(__dirname, '..', 'assets', 'data', 'admin-subcategories.json');
fs.writeFileSync(out, JSON.stringify(data, null, 2));
console.log('Wrote', data.length, 'records to', out);
