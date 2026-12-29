const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const multer = require('multer');
const fs = require('fs');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'JKT48ADMIN';
const DATA_FILE = path.join(__dirname, 'game-data.json');
const UPLOAD_DIR = path.join(__dirname, 'public', 'uploads');

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const defaultGameData = {
  bannerTitle: 'JKT48 GRAND CONCERT GACHA',
  spinCost1: 100,
  spinCost10: 900,
  rates: { SSR: 10, SR: 30, R: 60 },
  rewards: {
    classicWin: { exp: 150, diamond: 60 },
    classicLose: { exp: 80, diamond: 25 },
    rankWin: { exp: 200, diamond: 120 },
    rankLose: { exp: 100, diamond: 40 },
    custom: { exp: 30, diamond: 10 }
  },
  members: [
    {
      id: 'freya',
      name: 'Freya Jayawardana',
      subtitle: 'Kapten JKT48',
      role: 'Fighter / Tank',
      color: '#e11d48',
      hp: 1350, speed: 3.3, atk: 75, range: 65,
      skills: [
        { name: 'Tebasan Panggung', desc: 'Tebasan area dekat damage fisik', cd: 4, dmg: 140, type: 'melee_aoe' },
        { name: 'Perisai Kapten', desc: 'Shield cahaya & bonus gerak 3 detik', cd: 8, dmg: 0, type: 'shield_speed' },
        { name: 'Lompatan Semangat', desc: 'Lompat ke target, damage area + Stun 1.5s', cd: 14, dmg: 260, type: 'leap_stun' }
      ],
      variants: [
        { id: 'freya_r', tier: 'R', stars: 3, image: '', free: false, inBanner: true },
        { id: 'freya_sr', tier: 'SR', stars: 4, image: '', free: false, inBanner: true },
        { id: 'freya_ssr', tier: 'SSR', stars: 5, image: '', free: false, inBanner: true }
      ]
    },
    {
      id: 'christy',
      name: 'Angelina Christy',
      subtitle: 'Center Lightstick',
      role: 'Mage',
      color: '#ec4899',
      hp: 980, speed: 3.2, atk: 65, range: 210,
      skills: [
        { name: 'Tembakan Lightstick', desc: 'Proyektil sinar jarak jauh menembus minion', cd: 3.5, dmg: 135, type: 'projectile' },
        { name: 'Lingkaran Spotlight', desc: 'Zona sorot lampu slow 40% + damage area', cd: 8, dmg: 160, type: 'slow_zone' },
        { name: 'Ledakan Cahaya Panggung', desc: 'Laser besar lurus dengan burst damage tinggi', cd: 14, dmg: 310, type: 'laser' }
      ],
      variants: [
        { id: 'christy_sr', tier: 'SR', stars: 4, image: '', free: false, inBanner: true },
        { id: 'christy_ssr', tier: 'SSR', stars: 5, image: '', free: false, inBanner: true }
      ]
    },
    {
      id: 'feni',
      name: 'Feni Fitriyanti',
      subtitle: 'Solo Performer',
      role: 'Assassin',
      color: '#9333ea',
      hp: 1020, speed: 3.7, atk: 85, range: 60,
      skills: [
        { name: 'Serangan Kilat', desc: 'Tusukan cepat ke depan damage tinggi', cd: 3.5, dmg: 150, type: 'dash_strike' },
        { name: 'Langkah Bayangan', desc: 'Dash lincah mengejar atau menghindar', cd: 7, dmg: 60, type: 'dash' },
        { name: 'Kombo Solo Center', desc: '4 tebasan cepat kritikal di sekitar target', cd: 13, dmg: 320, type: 'multi_slash' }
      ],
      variants: [
        { id: 'feni_sr', tier: 'SR', stars: 4, image: '', free: false, inBanner: true },
        { id: 'feni_ssr', tier: 'SSR', stars: 5, image: '', free: false, inBanner: true }
      ]
    },
    {
      id: 'marsha',
      name: 'Marsha Lenathea',
      subtitle: 'Starlight Shooter',
      role: 'Marksman',
      color: '#f59e0b',
      hp: 950, speed: 3.4, atk: 80, range: 230,
      skills: [
        { name: 'Tembakan Nada Cepat', desc: '3 proyektil bintang beruntun', cd: 4, dmg: 145, type: 'triple_shot' },
        { name: 'Langkah Lincah', desc: 'Lompat mundur sambil menembak efek slow', cd: 7.5, dmg: 90, type: 'backflip_shot' },
        { name: 'Hujan Meteor Bintang', desc: 'Hujan bintang luas selama 3 detik', cd: 14, dmg: 290, type: 'meteor_rain' }
      ],
      variants: [
        { id: 'marsha_r', tier: 'R', stars: 3, image: '', free: false, inBanner: true },
        { id: 'marsha_sr', tier: 'SR', stars: 4, image: '', free: false, inBanner: true }
      ]
    },
    {
      id: 'fiony',
      name: 'Fiony Alveria',
      subtitle: 'Harmony Angel',
      role: 'Support / Mage',
      color: '#10b981',
      hp: 1050, speed: 3.3, atk: 60, range: 190,
      skills: [
        { name: 'Melodi Penyembuh', desc: 'Memulihkan HP diri sendiri & tim sekitar', cd: 5, dmg: 180, type: 'heal_aoe' },
        { name: 'Perisai Harmoni', desc: 'Memberi shield ke teman HP terendah', cd: 8, dmg: 0, type: 'ally_shield' },
        { name: 'Simfoni Pesona', desc: 'Gelombang area menarik/charm musuh 1.2s', cd: 14, dmg: 220, type: 'charm_aoe' }
      ],
      variants: [
        { id: 'fiony_r', tier: 'R', stars: 3, image: '', free: true, inBanner: false },
        { id: 'fiony_sr', tier: 'SR', stars: 4, image: '', free: false, inBanner: true }
      ]
    },
    {
      id: 'gita',
      name: 'Gita Sekar Andarini',
      subtitle: 'Stage Guardian',
      role: 'Tank / Control',
      color: '#2563eb',
      hp: 1500, speed: 3.0, atk: 65, range: 65,
      skills: [
        { name: 'Hentakan Bass', desc: 'Gelombang kejut area dekat', cd: 4.5, dmg: 125, type: 'melee_aoe' },
        { name: 'Tarikan Magnetik', desc: 'Menarik musuh di depan ke arah Gita', cd: 8.5, dmg: 100, type: 'pull' },
        { name: 'Benteng Encore', desc: 'Kubah pelindung kurangi 50% damage tim 4s', cd: 15, dmg: 150, type: 'dome_shield' }
      ],
      variants: [
        { id: 'gita_r', tier: 'R', stars: 3, image: '', free: true, inBanner: false },
        { id: 'gita_sr', tier: 'SR', stars: 4, image: '', free: false, inBanner: true }
      ]
    }
  ]
};

function loadData() {
  try {
    if (fs.existsSync(DATA_FILE)) return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch (e) {}
  fs.writeFileSync(DATA_FILE, JSON.stringify(defaultGameData, null, 2));
  return JSON.parse(JSON.stringify(defaultGameData));
}

let gameData = loadData();
function saveData() {
  fs.writeFileSync(DATA_FILE, JSON.stringify(gameData, null, 2));
}

app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || '.png';
    cb(null, 'card_' + Date.now() + '_' + Math.round(Math.random() * 1e5) + ext);
  }
});
const upload = multer({ storage });

app.get('/api/config', (req, res) => res.json(gameData));

app.post('/api/admin/verify', (req, res) => {
  if (req.body.password === ADMIN_PASSWORD) return res.json({ ok: true });
  res.status(401).json({ ok: false, message: 'Password Admin salah!' });
});

app.post('/api/admin/upload', upload.single('photo'), (req, res) => {
  if (req.headers['x-admin-password'] !== ADMIN_PASSWORD) return res.status(401).json({ ok: false });
  if (!req.file) return res.status(400).json({ ok: false });
  res.json({ ok: true, url: '/uploads/' + req.file.filename });
});

app.post('/api/admin/save', (req, res) => {
  if (req.body.password !== ADMIN_PASSWORD) return res.status(401).json({ ok: false });
  if (req.body.data) {
    gameData = req.body.data;
    saveData();
    io.emit('configUpdated', gameData);
  }
  res.json({ ok: true });
});

let classicQueue = [];
let classicTimer = 20;
let rankQueue = [];
let rankTimer = 20;
const customRooms = {};
const activeMatches = {};

setInterval(() => {
  if (classicQueue.length > 0) {
    classicTimer--;
    io.to('queue_classic').emit('queueUpdate', { mode: 'classic', count: classicQueue.length, timer: classicTimer });
    if (classicQueue.length >= 6 || classicTimer <= 0) {
      const players = classicQueue.splice(0, 6);
      players.forEach(p => { const s = io.sockets.sockets.get(p.id); if (s) s.leave('queue_classic'); });
      classicTimer = 20;
      startMatch('classic', players, true);
    }
  } else {
    classicTimer = 20;
  }

  if (rankQueue.length > 0) {
    rankTimer--;
    io.to('queue_rank').emit('queueUpdate', { mode: 'rank', count: rankQueue.length, timer: rankTimer });
    if (rankQueue.length >= 6) {
      const players = rankQueue.splice(0, 6);
      players.forEach(p => { const s = io.sockets.sockets.get(p.id); if (s) s.leave('queue_rank'); });
      rankTimer = 20;
      startMatch('rank', players, false);
    } else if (rankTimer <= 0) {
      rankTimer = 20;
      io.to('queue_rank').emit('queueReset', { message: 'Pemain belum lengkap, mengulang pencarian...' });
    }
  } else {
    rankTimer = 20;
  }
}, 1000);

function startMatch(mode, realPlayers, fillBots, presetTeams = null, spectators = []) {
  const matchId = 'match_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
  let blue = [];
  let red = [];

  if (presetTeams) {
    blue = [...presetTeams.blue];
    red = [...presetTeams.red];
  } else {
    const shuffled = [...realPlayers].sort(() => Math.random() - 0.5);
    shuffled.forEach((p, idx) => {
      if (idx % 2 === 0 && blue.length < 3) blue.push(p);
      else if (red.length < 3) red.push(p);
      else blue.push(p);
    });
  }

  const botNames = ['Bot_Zea', 'Bot_Muthe', 'Bot_Jessi', 'Bot_Indah', 'Bot_Kathrina', 'Bot_Eli'];
  let bIdx = 0;
  if (fillBots) {
    while (blue.length < 3) blue.push({ id: 'bot_b_' + blue.length, name: botNames[bIdx++ % botNames.length], isBot: true, rank: 'Trainee' });
    while (red.length < 3) red.push({ id: 'bot_r_' + red.length, name: botNames[bIdx++ % botNames.length], isBot: true, rank: 'Trainee' });
  }

  const allParticipants = [
    ...blue.map(p => ({ ...p, team: 'blue', memberId: 'gita', variantId: 'gita_r', ready: !!p.isBot })),
    ...red.map(p => ({ ...p, team: 'red', memberId: 'fiony', variantId: 'fiony_r', ready: !!p.isBot }))
  ];

  allParticipants.forEach(p => {
    if (p.isBot) {
