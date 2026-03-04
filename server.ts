import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import path from "path";
import dotenv from "dotenv";

dotenv.config();

const db = new Database("vitaia.db");
const JWT_SECRET = process.env.JWT_SECRET || "vitaia-premium-secret-key-2024";

// Initialize Database Schema
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE,
    password TEXT,
    name TEXT,
    wake_time TEXT,
    onboarding_completed INTEGER DEFAULT 0,
    subscription_plan TEXT DEFAULT 'free',
    subscription_expires_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS vita (
    id TEXT PRIMARY KEY,
    user_id TEXT UNIQUE,
    level INTEGER DEFAULT 1,
    xp INTEGER DEFAULT 0,
    mood TEXT DEFAULT 'neutral',
    energy INTEGER DEFAULT 100,
    streak INTEGER DEFAULT 0,
    coins INTEGER DEFAULT 0,
    active_skin_shirt TEXT,
    active_skin_jacket TEXT,
    active_skin_glasses TEXT,
    evolution_stage INTEGER DEFAULT 1,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS skins (
    id TEXT PRIMARY KEY,
    name TEXT,
    price INTEGER,
    type TEXT,
    image_url TEXT
  );

  CREATE TABLE IF NOT EXISTS user_skins (
    user_id TEXT,
    skin_id TEXT,
    PRIMARY KEY(user_id, skin_id),
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(skin_id) REFERENCES skins(id)
  );

  // Seed Initial Skins
  const skinsCount = db.prepare("SELECT COUNT(*) as count FROM skins").get() as any;
  if (skinsCount.count === 0) {
    const seedSkins = [
      { id: 'shirt_blue', name: 'Camisa Azul', price: 100, type: 'shirt' },
      { id: 'jacket_neon', name: 'Jaqueta Neon', price: 250, type: 'jacket' },
      { id: 'glasses_minimal', name: 'Óculos Minimal', price: 150, type: 'glasses' },
      { id: 'shirt_red', name: 'Camisa Vermelha', price: 100, type: 'shirt' },
      { id: 'jacket_black', name: 'Jaqueta Couro', price: 300, type: 'jacket' }
    ];
    const stmt = db.prepare("INSERT INTO skins (id, name, price, type) VALUES (?, ?, ?, ?)");
    seedSkins.forEach(s => stmt.run(s.id, s.name, s.price, s.type));
  }

  CREATE TABLE IF NOT EXISTS routines (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    title TEXT,
    category TEXT,
    priority TEXT,
    scheduled_time TEXT,
    repeat_type TEXT,
    completed INTEGER DEFAULT 0,
    date TEXT,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS stats (
    user_id TEXT PRIMARY KEY,
    completed_today INTEGER DEFAULT 0,
    completed_week INTEGER DEFAULT 0,
    failed_today INTEGER DEFAULT 0,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );
`);

async function startServer() {
  const app = express();
  app.use(express.json());

  // Auth Middleware
  const authenticateToken = (req: any, res: any, next: any) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.sendStatus(401);

    jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
      if (err) return res.sendStatus(403);
      req.user = user;
      next();
    });
  };

  // --- API Routes ---

  app.post("/api/auth/register", async (req, res) => {
    const { email, password, name } = req.body;
    const id = Math.random().toString(36).substring(7);
    const hashedPassword = await bcrypt.hash(password, 10);

    try {
      db.prepare("INSERT INTO users (id, email, password, name, onboarding_completed) VALUES (?, ?, ?, ?, 0)").run(id, email, hashedPassword, name);
      
      // Auto-create Vita
      db.prepare("INSERT INTO vita (id, user_id) VALUES (?, ?)").run(Math.random().toString(36).substring(7), id);
      
      // Auto-create Stats
      db.prepare("INSERT INTO stats (user_id) VALUES (?)").run(id);

      const token = jwt.sign({ id, email }, JWT_SECRET);
      res.json({ token, user: { id, email, name, onboarding_completed: false } });
    } catch (e) {
      res.status(400).json({ error: "Este e-mail já está cadastrado" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    const { email, password } = req.body;
    const user: any = db.prepare("SELECT * FROM users WHERE email = ?").get(email);

    if (user && await bcrypt.compare(password, user.password)) {
      const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET);
      res.json({ 
        token, 
        user: { 
          id: user.id, 
          email: user.email, 
          name: user.name, 
          onboarding_completed: Boolean(user.onboarding_completed) 
        } 
      });
    } else {
      res.status(401).json({ error: "Credenciais inválidas" });
    }
  });

  app.get("/api/auth/me", authenticateToken, (req: any, res) => {
    const user = db.prepare("SELECT id, email, name, wake_time, onboarding_completed FROM users WHERE id = ?").get(req.user.id);
    if (!user) return res.status(404).json({ error: "Usuário não encontrado" });
    res.json({ 
      user: { 
        ...user, 
        onboarding_completed: Boolean(user.onboarding_completed) 
      } 
    });
  });

  app.get("/api/user/profile", authenticateToken, (req: any, res) => {
    const user = db.prepare("SELECT id, email, name, wake_time, onboarding_completed FROM users WHERE id = ?").get(req.user.id);
    const vita = db.prepare("SELECT * FROM vita WHERE user_id = ?").get(req.user.id);
    res.json({ 
      user: { 
        ...user, 
        onboarding_completed: Boolean(user.onboarding_completed) 
      }, 
      vita 
    });
  });

  app.post("/api/user/onboarding", authenticateToken, (req: any, res) => {
    const { wake_time, goal, hours, discipline, preference } = req.body;
    db.prepare("UPDATE users SET wake_time = ?, onboarding_completed = 1 WHERE id = ?").run(wake_time, req.user.id);
    
    // Generate 3 initial routines
    const routines = [
      { title: "Revisão Matinal", category: preference, priority: "high", time: wake_time },
      { title: "Sessão de Foco Profundo", category: "productivity", priority: "high", time: "10:00" },
      { title: "Reflexão Diária", category: "health", priority: "medium", time: "21:00" }
    ];

    const stmt = db.prepare("INSERT INTO routines (id, user_id, title, category, priority, scheduled_time, date) VALUES (?, ?, ?, ?, ?, ?, ?)");
    const today = new Date().toISOString().split('T')[0];
    
    routines.forEach(r => {
      stmt.run(Math.random().toString(36).substring(7), req.user.id, r.title, r.category, r.priority, r.time, today);
    });

    res.json({ success: true });
  });

  app.get("/api/routines", authenticateToken, (req: any, res) => {
    const routines = db.prepare("SELECT * FROM routines WHERE user_id = ? AND date = ?").all(req.user.id, new Date().toISOString().split('T')[0]);
    res.json(routines);
  });

  app.post("/api/routines", authenticateToken, (req: any, res) => {
    const { title, category, priority, time } = req.body;
    const user: any = db.prepare("SELECT subscription_plan FROM users WHERE id = ?").get(req.user.id);
    const today = new Date().toISOString().split('T')[0];
    
    // Check task limit for free plan
    if (user.subscription_plan === 'free') {
      const count: any = db.prepare("SELECT COUNT(*) as count FROM routines WHERE user_id = ? AND date = ?").get(req.user.id, today);
      if (count.count >= 4) {
        return res.status(403).json({ 
          error: "Limite de tarefas atingido", 
          message: "O plano gratuito permite apenas 4 tarefas por dia. Faça o upgrade para o Premium para tarefas ilimitadas!" 
        });
      }
    }

    const id = Math.random().toString(36).substring(7);
    db.prepare("INSERT INTO routines (id, user_id, title, category, priority, scheduled_time, date) VALUES (?, ?, ?, ?, ?, ?, ?)")
      .run(id, req.user.id, title, category, priority, time, today);
    
    res.json({ success: true, id });
  });

  // --- Store & Skins ---
  app.get("/api/store/skins", authenticateToken, (req: any, res) => {
    const skins = db.prepare("SELECT * FROM skins").all();
    const userSkins = db.prepare("SELECT skin_id FROM user_skins WHERE user_id = ?").all(req.user.id).map((s: any) => s.skin_id);
    res.json({ skins, userSkins });
  });

  app.post("/api/store/buy", authenticateToken, (req: any, res) => {
    const { skinId } = req.body;
    const skin: any = db.prepare("SELECT * FROM skins WHERE id = ?").get(skinId);
    const vita: any = db.prepare("SELECT coins FROM vita WHERE user_id = ?").get(req.user.id);

    if (!skin) return res.status(404).json({ error: "Skin não encontrada" });
    if (vita.coins < skin.price) return res.status(400).json({ error: "Moedas insuficientes" });

    try {
      db.prepare("INSERT INTO user_skins (user_id, skin_id) VALUES (?, ?)").run(req.user.id, skinId);
      db.prepare("UPDATE vita SET coins = coins - ? WHERE user_id = ?").run(skin.price, req.user.id);
      res.json({ success: true });
    } catch (e) {
      res.status(400).json({ error: "Você já possui esta skin" });
    }
  });

  app.post("/api/vita/equip", authenticateToken, (req: any, res) => {
    const { skinId, type } = req.body;
    const hasSkin = db.prepare("SELECT 1 FROM user_skins WHERE user_id = ? AND skin_id = ?").get(req.user.id, skinId);
    
    if (!hasSkin && skinId !== null) return res.status(403).json({ error: "Você não possui esta skin" });

    const column = `active_skin_${type}`;
    db.prepare(`UPDATE vita SET ${column} = ? WHERE user_id = ?`).run(skinId, req.user.id);
    res.json({ success: true });
  });

  // --- Subscription ---
  app.post("/api/subscription/upgrade", authenticateToken, (req: any, res) => {
    const { plan } = req.body; // 'weekly', 'monthly', 'annual'
    const expiresAt = new Date();
    if (plan === 'weekly') expiresAt.setDate(expiresAt.getDate() + 7);
    else if (plan === 'monthly') expiresAt.setMonth(expiresAt.getMonth() + 1);
    else if (plan === 'annual') expiresAt.setFullYear(expiresAt.getFullYear() + 1);

    db.prepare("UPDATE users SET subscription_plan = ?, subscription_expires_at = ? WHERE id = ?")
      .run(plan, expiresAt.toISOString(), req.user.id);
    
    res.json({ success: true, plan, expiresAt });
  });

  app.post("/api/routines/complete", authenticateToken, (req: any, res) => {
    const { routineId } = req.body;
    const routine: any = db.prepare("SELECT * FROM routines WHERE id = ?").get(routineId);
    
    if (!routine || routine.completed) return res.status(400).json({ error: "Rotina inválida ou já concluída" });

    db.prepare("UPDATE routines SET completed = 1 WHERE id = ?").run(routineId);

    // Reward Logic
    const xpMap: any = { low: 10, medium: 20, high: 30 };
    const xpGain = xpMap[routine.priority] || 10;
    
    const vita: any = db.prepare("SELECT * FROM vita WHERE user_id = ?").get(req.user.id);
    const stats: any = db.prepare("SELECT * FROM stats WHERE user_id = ?").get(req.user.id);
    
    const newXp = vita.xp + xpGain;
    const newCoins = vita.coins + 5;
    const newCompletedToday = stats.completed_today + 1;

    // Level up logic
    let newLevel = vita.level;
    let remainingXp = newXp;
    const xpToNextLevel = vita.level * 100;
    if (newXp >= xpToNextLevel) {
      newLevel++;
      remainingXp = newXp - xpToNextLevel;
    }

    // Update Stats
    db.prepare("UPDATE stats SET completed_today = ? WHERE user_id = ?").run(newCompletedToday, req.user.id);

    // Dynamic Mood Calculation
    const totalRoutines: any = db.prepare("SELECT COUNT(*) as count FROM routines WHERE user_id = ? AND date = ?").get(req.user.id, routine.date);
    const completionRate = (newCompletedToday / totalRoutines.count) * 100;
    
    let newMood = 'neutral';
    if (completionRate >= 80) newMood = 'motivated';
    else if (completionRate >= 60) newMood = 'focused';
    else if (completionRate >= 40) newMood = 'calm';
    else if (completionRate >= 20) newMood = 'neutral';
    else newMood = 'tired';

    db.prepare("UPDATE vita SET xp = ?, level = ?, coins = ?, energy = MIN(100, energy + 10), mood = ? WHERE user_id = ?").run(remainingXp, newLevel, newCoins, newMood, req.user.id);
    
    res.json({ xpGain, newLevel, newCoins, newMood });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  const PORT = 3000;
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
