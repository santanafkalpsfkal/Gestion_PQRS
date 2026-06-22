const fs = require('fs');
const path = require('path');

const raw = fs.readFileSync(path.join(__dirname, 'assignees-raw.txt'), 'utf8').trim();
const lines = raw.split(/\r?\n/).filter(Boolean);

const data = lines.map((line, i) => {
  const [nombre, cargo, area, correo] = line.split('|').map((p) => p.trim());
  return {
    id: 'rsp-adm-' + String(i + 1).padStart(3, '0'),
    nombre,
    cargo,
    area,
    correo,
    estado: 'activo'
  };
});

const out = path.join(__dirname, '..', 'assets', 'data', 'admin-assignees.json');
fs.writeFileSync(out, JSON.stringify(data, null, 2));
console.log('Wrote', data.length, 'assignees to', out);
