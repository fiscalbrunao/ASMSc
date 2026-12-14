#!/usr/bin/env node
/* Valida data/backup.json com o MESMO motor que está dentro do index.html (validateBackup).
   Uso: node scripts/validar-backup.js [caminho-do-backup]   (padrão: data/backup.json) */
const fs = require('fs');
const path = require('path');

const raiz = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
const ini = html.indexOf('<script>') + '<script>'.length;
const fim = html.indexOf('const E=module.exports;');
if (ini < 8 || fim < 0) { console.error('Não encontrei o motor dentro do index.html.'); process.exit(2); }
const motor = new Function(html.slice(ini, fim) + '\nreturn module.exports;')();

const alvo = process.argv[2] || path.join(raiz, 'data', 'backup.json');
let obj;
try { obj = JSON.parse(fs.readFileSync(alvo, 'utf8')); }
catch (e) { console.error(`❌ ${alvo}: não é um JSON válido (${e.message}).`); process.exit(1); }

const rel = motor.validateBackup(obj);
if (!rel.ok) {
  console.error(`❌ ${alvo}: backup inválido.`);
  rel.errors.slice(0, 20).forEach(x => console.error('  - ' + x));
  process.exit(1);
}
const c = rel.counts || {};
console.log(`✅ ${alvo}: backup válido (exportado em ${obj.createdAt}; ${c.matches} partidas, ${c.players} jogadores).`);
rel.warnings.forEach(x => console.log('  aviso: ' + x));
