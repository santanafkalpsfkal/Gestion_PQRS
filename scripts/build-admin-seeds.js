const fs = require('fs');
const path = require('path');

const outPath = path.join(__dirname, '..', 'assets', 'js', 'data', 'admin-catalogs.seed.js');
const subcategories = require('../assets/data/admin-subcategories.json');
const assignees = require('../assets/data/admin-assignees.json');

const content =
  '/** Catálogos de respaldo embebidos — generado automáticamente. */\n' +
  'window.FPQRS_ADMIN_SEEDS = ' +
  JSON.stringify({ subcategories: subcategories, assignees: assignees }) +
  ';\n';

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, content);
console.log('Seed written:', subcategories.length, 'subcategories,', assignees.length, 'assignees');
