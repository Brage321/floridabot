const fs = require('fs');
const path = require('path');
const STORE_PATH = path.join(__dirname, '..', 'data', 'tickets.json');
function ensureStore() { const d = path.dirname(STORE_PATH); if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true }); if (!fs.existsSync(STORE_PATH)) fs.writeFileSync(STORE_PATH, '{}'); }
function readTickets() { ensureStore(); return JSON.parse(fs.readFileSync(STORE_PATH, 'utf8')); }
function writeTickets(t) { ensureStore(); fs.writeFileSync(STORE_PATH, JSON.stringify(t, null, 2)); }
module.exports = { getTicket: (id) => (readTickets()[id] || null), setTicket: (id, d) => { const t = readTickets(); t[id] = d; writeTickets(t); }, deleteTicket: (id) => { const t = readTickets(); delete t[id]; writeTickets(t); } };