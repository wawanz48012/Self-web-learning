import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { mkdirSync, writeFileSync } from "fs";
import sharp from "sharp";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { query } from "./db.js";
import {
  createSession,
  currentUser,
  destroySession,
  hashPassword,
  requireAdmin,
  requireAuth,
  USER_TABLES,
  verifyPassword,
} from "./auth.js";

const app = express();
const PORT = process.env.PORT || 4000;
const WEBS = ["nananovel", "bakulpeti", "profiladmin"];
const USER_WEBS = ["nananovel", "bakulpeti"];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const allowed = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
        "null",
        "https://portal-belajar-nu.vercel.app",
        "https://portal-belajar-my-name-is-wan.vercel.app",
        "https://portal-belajar-git-main-my-name-is-wan.vercel.app",
        "https://portal-belajar.my.id",
        "https://www.portal-belajar.my.id",
      ];
      callback(null, allowed.includes(origin));
    },
    credentials: true,
  })
);
app.use(cookieParser());

const here = dirname(fileURLToPath(import.meta.url));
const uploadsDir = join(here, "..", "uploads");
mkdirSync(uploadsDir, { recursive: true });
const UPLOAD_CONTENT_TYPES = { ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".svg": "image/svg+xml", ".pdf": "application/pdf" };
let uploadsTableReady = null;
const ensureUploadsTable = () => {
  if (!uploadsTableReady) {
    uploadsTableReady = query(
      `CREATE TABLE IF NOT EXISTS uploads_files (
        name TEXT PRIMARY KEY,
        content_type TEXT NOT NULL,
        data BYTEA NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )`
    ).catch((error) => { uploadsTableReady = null; throw error; });
  }
  return uploadsTableReady;
};
const saveUpload = async (name, buffer) => {
  writeFileSync(join(uploadsDir, name), buffer);
  const extension = name.toLowerCase().match(/\.[a-z0-9]+$/)?.[0] || "";
  await ensureUploadsTable();
  await query(
    `INSERT INTO uploads_files (name, content_type, data) VALUES ($1, $2, $3)
     ON CONFLICT (name) DO UPDATE SET content_type = EXCLUDED.content_type, data = EXCLUDED.data`,
    [name, UPLOAD_CONTENT_TYPES[extension] || "application/octet-stream", buffer]
  );
};
app.get("/uploads/:name", async (req, res, next) => {
  try {
    await ensureUploadsTable();
    const result = await query("SELECT content_type, data FROM uploads_files WHERE name = $1", [req.params.name]);
    if (result.rows[0]) {
      res.setHeader("Content-Type", result.rows[0].content_type);
      res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      return res.send(result.rows[0].data);
    }
  } catch {}
  return next();
});
app.use("/uploads", express.static(uploadsDir));

const UPLOAD_MAX_BYTES = 2 * 1024 * 1024;
const UPLOAD_EXTENSIONS = [".png", ".jpg", ".jpeg", ".webp", ".svg", ".pdf"];

const matchesMagicBytes = (extension, buffer) => {
  if (extension === ".png") {
    return buffer.length >= 4 && buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
  }
  if (extension === ".jpg" || extension === ".jpeg") {
    return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (extension === ".webp") {
    return (
      buffer.length >= 12 &&
      buffer.toString("ascii", 0, 4) === "RIFF" &&
      buffer.toString("ascii", 8, 12) === "WEBP"
    );
  }
  if (extension === ".pdf") {
    return buffer.length >= 4 && buffer.toString("ascii", 0, 4) === "%PDF";
  }
  if (extension === ".svg") {
    const text = buffer.toString("utf8").trimStart().toLowerCase();
    return text.startsWith("<svg") || text.startsWith("<?xml");
  }
  return false;
};

const isSafeSvg = (buffer) => {
  const text = buffer.toString("utf8").toLowerCase();
  if (text.includes("<script")) return false;
  if (text.includes("javascript:")) return false;
  if (/\son\w+\s*=/.test(text)) return false;
  return true;
};

app.post("/api/admin/upload", express.json({ limit: "4mb" }), requireAdmin, async (req, res) => {
  const { filename, dataBase64 } = req.body || {};
  if (!filename || !dataBase64) {
    return res.status(400).json({ error: "filename dan dataBase64 wajib diisi" });
  }
  const extension = String(filename).toLowerCase().match(/\.[a-z0-9]+$/)?.[0] || "";
  if (!UPLOAD_EXTENSIONS.includes(extension)) {
    return res.status(400).json({ error: "Tipe file tidak didukung, pakai png/jpg/webp/svg" });
  }
  const base64Text = String(dataBase64).replace(/^data:[^;]+;base64,/, "");
  const buffer = Buffer.from(base64Text, "base64");
  if (buffer.length === 0) {
    return res.status(400).json({ error: "Data gambar kosong atau tidak valid" });
  }
  if (buffer.length > UPLOAD_MAX_BYTES) {
    return res.status(413).json({ error: "Ukuran gambar melebihi batas 2MB" });
  }
  if (!matchesMagicBytes(extension, buffer)) {
    return res.status(400).json({ error: "Isi file tidak cocok dengan ekstensinya" });
  }
  if (extension === ".svg" && !isSafeSvg(buffer)) {
    return res.status(400).json({ error: "File SVG mengandung konten berbahaya" });
  }
  const baseName = String(filename)
    .toLowerCase()
    .replace(/\.[a-z0-9]+$/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "gambar";
  if (extension === ".svg" || extension === ".pdf") {
    const storedName = `${Date.now()}-${baseName}${extension}`;
    await saveUpload(storedName, buffer);
    return res.status(201).json({ url: `/uploads/${storedName}` });
  }
  let mainBuffer;
  let smallBuffer;
  try {
    mainBuffer = await sharp(buffer).rotate().webp({ quality: 82 }).toBuffer();
    smallBuffer = await sharp(buffer).rotate().resize({ width: 400, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
  } catch {
    return res.status(400).json({ error: "Gambar tidak bisa diproses" });
  }
  const stamp = Date.now();
  const storedName = `${stamp}-${baseName}.webp`;
  const smallName = `${stamp}-${baseName}-400.webp`;
  await saveUpload(storedName, mainBuffer);
  await saveUpload(smallName, smallBuffer);
  return res.status(201).json({ url: `/uploads/${storedName}`, smallUrl: `/uploads/${smallName}` });
});

app.use(express.json({ limit: "4mb" }));

const adminLoginAttempts = new Map();
const ADMIN_MAX_ATTEMPTS = 5;
const ADMIN_LOCK_MS = 3 * 60 * 60 * 1000;

function adminLockStatus(username) {
  const entry = adminLoginAttempts.get(username);
  if (!entry) return { locked: false };
  if (entry.lockedUntil && entry.lockedUntil > Date.now()) {
    return { locked: true, retryAfterMs: entry.lockedUntil - Date.now() };
  }
  if (entry.lockedUntil && entry.lockedUntil <= Date.now()) {
    adminLoginAttempts.delete(username);
  }
  return { locked: false };
}

function recordAdminFailure(username) {
  const entry = adminLoginAttempts.get(username) || { count: 0, lockedUntil: 0 };
  entry.count += 1;
  if (entry.count >= ADMIN_MAX_ATTEMPTS) {
    entry.lockedUntil = Date.now() + ADMIN_LOCK_MS;
    entry.count = 0;
  }
  adminLoginAttempts.set(username, entry);
}

const slugify = (text) =>
  String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const paginationParams = (req) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));
  return { page, limit, offset: (page - 1) * limit };
};

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

app.post("/api/admin/login", async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: "Username dan password wajib diisi" });
  }
  const lock = adminLockStatus(username);
  if (lock.locked) {
    return res.status(429).json({
      error: "Login terkunci karena terlalu banyak percobaan gagal",
      retryAfterMs: lock.retryAfterMs,
    });
  }
  const result = await query("SELECT * FROM admin_users WHERE username = $1", [username]);
  const admin = result.rows[0];
  if (!admin || !(await verifyPassword(password, admin.password_hash))) {
    recordAdminFailure(username);
    return res.status(401).json({ error: "Username atau password salah" });
  }
  adminLoginAttempts.delete(username);
  await createSession(res, "dashboard", admin.id);
  res.json({ user: { id: admin.id, username: admin.username } });
});

app.post("/api/admin/logout", async (req, res) => {
  await destroySession(req, res, "dashboard");
  res.json({ ok: true });
});

app.get("/api/admin/me", async (req, res) => {
  const user = await currentUser(req, "dashboard");
  if (!user) return res.status(401).json({ error: "Belum login" });
  res.json({ user });
});

app.post("/api/admin/change-password", requireAdmin, async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: "Password lama dan password baru wajib diisi" });
  }
  if (String(newPassword).length < 6) {
    return res.status(400).json({ error: "Password baru minimal 6 karakter" });
  }
  const user = await currentUser(req, "dashboard");
  const result = await query("SELECT * FROM admin_users WHERE id = $1", [user.id]);
  const admin = result.rows[0];
  if (!admin || !(await verifyPassword(currentPassword, admin.password_hash))) {
    return res.status(401).json({ error: "Password lama salah" });
  }
  const newHash = await hashPassword(newPassword);
  await query("UPDATE admin_users SET password_hash = $1 WHERE id = $2", [newHash, admin.id]);
  res.json({ ok: true });
});

const USER_STATUSES = ["active", "muted", "banned"];

app.get("/api/admin/users/:web", requireAdmin, async (req, res) => {
  const { web } = req.params;
  if (!USER_WEBS.includes(web)) {
    return res.status(404).json({ error: "Web tidak dikenal" });
  }
  const table = USER_TABLES[web];
  const result = await query(
    `SELECT id, username, status, created_at FROM ${table} ORDER BY created_at DESC, id DESC`
  );
  res.json({ users: result.rows });
});

app.put("/api/admin/users/:web/:id/status", requireAdmin, async (req, res) => {
  const { web, id } = req.params;
  if (!USER_WEBS.includes(web)) {
    return res.status(404).json({ error: "Web tidak dikenal" });
  }
  const { status } = req.body || {};
  if (!USER_STATUSES.includes(status)) {
    return res.status(400).json({ error: "Status harus active, muted, atau banned" });
  }
  const userId = Number(id);
  if (!Number.isInteger(userId) || userId < 1) {
    return res.status(400).json({ error: "ID pengguna tidak valid" });
  }
  const table = USER_TABLES[web];
  const updated = await query(
    `UPDATE ${table} SET status = $1 WHERE id = $2 RETURNING id, username, status, created_at`,
    [status, userId]
  );
  const user = updated.rows[0];
  if (!user) return res.status(404).json({ error: "Pengguna tidak ditemukan" });
  if (status === "banned") {
    await query("DELETE FROM sessions WHERE web = $1 AND user_id = $2", [web, userId]);
  }
  res.json({ user });
});

app.post("/api/:web/register", async (req, res) => {
  const { web } = req.params;
  if (!USER_WEBS.includes(web)) {
    return res.status(404).json({ error: "Web tidak dikenal" });
  }
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: "Username dan password wajib diisi" });
  }
  const table = USER_TABLES[web];
  const existing = await query(`SELECT id FROM ${table} WHERE username = $1`, [username]);
  if (existing.rows[0]) {
    return res.status(409).json({ error: "Username sudah dipakai" });
  }
  const passwordHash = await hashPassword(password);
  const inserted = await query(
    `INSERT INTO ${table} (username, password_hash) VALUES ($1, $2) RETURNING id, username, status`,
    [username, passwordHash]
  );
  const user = inserted.rows[0];
  await createSession(res, web, user.id);
  res.status(201).json({ user });
});

app.post("/api/:web/login", async (req, res) => {
  const { web } = req.params;
  if (!USER_WEBS.includes(web)) {
    return res.status(404).json({ error: "Web tidak dikenal" });
  }
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: "Username dan password wajib diisi" });
  }
  const table = USER_TABLES[web];
  const result = await query(`SELECT * FROM ${table} WHERE username = $1`, [username]);
  const user = result.rows[0];
  if (!user || !(await verifyPassword(password, user.password_hash))) {
    return res.status(401).json({ error: "Username atau password salah" });
  }
  if (user.status === "banned") {
    return res.status(403).json({ error: "Akun ini diblokir" });
  }
  await createSession(res, web, user.id);
  res.json({ user: { id: user.id, username: user.username, status: user.status } });
});

app.post("/api/:web/logout", async (req, res) => {
  const { web } = req.params;
  if (!USER_WEBS.includes(web)) {
    return res.status(404).json({ error: "Web tidak dikenal" });
  }
  await destroySession(req, res, web);
  res.json({ ok: true });
});

app.get("/api/:web/me", async (req, res) => {
  const { web } = req.params;
  if (!USER_WEBS.includes(web)) {
    return res.status(404).json({ error: "Web tidak dikenal" });
  }
  const user = await currentUser(req, web);
  if (!user) return res.status(401).json({ error: "Belum login" });
  res.json({ user });
});

app.get("/api/pages/:web", async (req, res) => {
  const { web } = req.params;
  if (!WEBS.includes(web)) return res.status(404).json({ error: "Web tidak dikenal" });
  const result = await query(
    "SELECT id, web, slug, title, config, is_builtin, mode, replacement_slug, updated_at FROM pages WHERE web = $1 ORDER BY id",
    [web]
  );
  res.json({ pages: result.rows });
});

app.get("/api/pages/:web/:slug", async (req, res) => {
  const { web, slug } = req.params;
  if (!WEBS.includes(web)) return res.status(404).json({ error: "Web tidak dikenal" });
  const result = await query("SELECT * FROM pages WHERE web = $1 AND slug = $2", [web, slug]);
  const page = result.rows[0];
  if (!page) return res.status(404).json({ error: "Page tidak ditemukan" });
  res.json({ page });
});

app.post("/api/admin/pages/:web", requireAdmin, async (req, res) => {
  const { web } = req.params;
  if (!WEBS.includes(web)) return res.status(404).json({ error: "Web tidak dikenal" });
  const { title, slug, config } = req.body || {};
  if (!title) return res.status(400).json({ error: "Judul page wajib diisi" });
  const finalSlug = slugify(slug || title);
  const inserted = await query(
    "INSERT INTO pages (web, slug, title, config) VALUES ($1, $2, $3, $4) RETURNING *",
    [web, finalSlug, title, config || {}]
  );
  res.status(201).json({ page: inserted.rows[0] });
});

app.put("/api/admin/pages/:web/:slug", requireAdmin, async (req, res) => {
  const { web, slug } = req.params;
  if (!WEBS.includes(web)) return res.status(404).json({ error: "Web tidak dikenal" });
  const { title, config } = req.body || {};
  const updated = await query(
    `UPDATE pages SET title = COALESCE($1, title), config = COALESCE($2, config), updated_at = now()
     WHERE web = $3 AND slug = $4 RETURNING *`,
    [title || null, config === undefined ? null : config, web, slug]
  );
  const page = updated.rows[0];
  if (!page) return res.status(404).json({ error: "Page tidak ditemukan" });
  res.json({ page });
});

app.delete("/api/admin/pages/:web/:slug", requireAdmin, async (req, res) => {
  const { web, slug } = req.params;
  if (!WEBS.includes(web)) return res.status(404).json({ error: "Web tidak dikenal" });
  const existing = await query("SELECT is_builtin FROM pages WHERE web = $1 AND slug = $2", [
    web,
    slug,
  ]);
  if (!existing.rows[0]) return res.status(404).json({ error: "Page tidak ditemukan" });
  if (existing.rows[0].is_builtin) {
    return res.status(403).json({ error: "Halaman bawaan tidak bisa dihapus" });
  }
  const usedAsReplacement = await query(
    "SELECT slug FROM pages WHERE web = $1 AND is_builtin = true AND mode = 'webbuilder' AND replacement_slug = $2",
    [web, slug]
  );
  if (usedAsReplacement.rows[0]) {
    return res.status(403).json({
      error: `Halaman sedang dipakai sebagai pengganti halaman bawaan "${usedAsReplacement.rows[0].slug}", switch dulu ke template sebelum menghapus`,
    });
  }
  await query("DELETE FROM pages WHERE web = $1 AND slug = $2", [web, slug]);
  res.json({ ok: true });
});

app.put("/api/admin/pages/:web/:slug/mode", requireAdmin, async (req, res) => {
  const { web, slug } = req.params;
  if (!WEBS.includes(web)) return res.status(404).json({ error: "Web tidak dikenal" });
  const { mode, replacementSlug } = req.body || {};
  if (mode !== "template" && mode !== "webbuilder") {
    return res.status(400).json({ error: "mode harus 'template' atau 'webbuilder'" });
  }
  const target = await query("SELECT is_builtin FROM pages WHERE web = $1 AND slug = $2", [
    web,
    slug,
  ]);
  if (!target.rows[0]) return res.status(404).json({ error: "Page tidak ditemukan" });
  if (!target.rows[0].is_builtin) {
    return res.status(400).json({ error: "Mode hanya bisa diatur untuk halaman bawaan" });
  }
  let finalReplacement = "";
  if (mode === "webbuilder") {
    if (!replacementSlug || typeof replacementSlug !== "string") {
      return res.status(400).json({ error: "replacementSlug wajib diisi untuk mode webbuilder" });
    }
    const replacement = await query(
      "SELECT is_builtin FROM pages WHERE web = $1 AND slug = $2",
      [web, replacementSlug]
    );
    if (!replacement.rows[0]) {
      return res.status(400).json({ error: "Halaman pengganti tidak ditemukan di web ini" });
    }
    if (replacement.rows[0].is_builtin) {
      return res.status(400).json({ error: "Halaman pengganti harus halaman buatan WebBuilder, bukan halaman bawaan" });
    }
    finalReplacement = replacementSlug;
  }
  const updated = await query(
    "UPDATE pages SET mode = $1, replacement_slug = $2, updated_at = now() WHERE web = $3 AND slug = $4 RETURNING *",
    [mode, finalReplacement, web, slug]
  );
  res.json({ page: updated.rows[0] });
});

const DEFAULT_PORTAL_BOXES = [
  {
    key: "nananovel",
    titleFirst: "Nana",
    titleSecond: "Novel",
    firstColor: "#facc15",
    secondColor: "#ffffff",
    logoUrl: "",
    logoLetter: "N",
    description: "Web novel — login untuk berkomentar & bookmark.",
  },
  {
    key: "bakulpeti",
    titleFirst: "Bakul",
    titleSecond: "Peti",
    firstColor: "#38bdf8",
    secondColor: "#ffffff",
    logoUrl: "",
    logoLetter: "B",
    description: "Katalog peti kayu UMKM lokal — login untuk membuka kontak penjual.",
  },
  {
    key: "profiladmin",
    titleFirst: "Profil",
    titleSecond: "Admin",
    firstColor: "#8b5cf6",
    secondColor: "#ffffff",
    logoUrl: "",
    logoLetter: "P",
    description: "Mengenal profil web antusias di balik website ini.",
  },
  {
    key: "dashboardadmin",
    titleFirst: "Dashboard",
    titleSecond: "Admin",
    firstColor: "#f97316",
    secondColor: "#ffffff",
    logoUrl: "",
    logoLetter: "D",
    description: "Login untuk mengelola portal website.",
  },
];

const cleanPortalText = (value, fallback, maxLength) => {
  const text = String(value ?? "").trim().slice(0, maxLength);
  return text || fallback;
};

const cleanPortalColor = (value, fallback) =>
  /^#[0-9a-f]{6}$/i.test(String(value || "")) ? String(value).toLowerCase() : fallback;

const cleanPortalLogoUrl = (value) => {
  const url = String(value || "").trim().slice(0, 500);
  if (url.startsWith("/api/portal-logo/") || url.startsWith("/uploads/")) return url;
  if (/^https:\/\/[^\s"'<>]+$/i.test(url)) return url;
  return "";
};

const mergePortalBoxes = (input) => {
  const list = Array.isArray(input) ? input : [];
  return DEFAULT_PORTAL_BOXES.map((fallback) => {
    const box = list.find((entry) => entry && entry.key === fallback.key) || {};
    return {
      key: fallback.key,
      titleFirst: cleanPortalText(box.titleFirst, fallback.titleFirst, 40),
      titleSecond: cleanPortalText(box.titleSecond, fallback.titleSecond, 40),
      firstColor: cleanPortalColor(box.firstColor, fallback.firstColor),
      secondColor: cleanPortalColor(box.secondColor, fallback.secondColor),
      logoUrl: cleanPortalLogoUrl(box.logoUrl),
      logoLetter: fallback.logoLetter,
      description: cleanPortalText(box.description, fallback.description, 160),
    };
  });
};

let portalTablesReady = null;
const ensurePortalTables = () => {
  if (!portalTablesReady) {
    portalTablesReady = (async () => {
      await query(
        `CREATE TABLE IF NOT EXISTS portal_config (
           id INTEGER PRIMARY KEY CHECK (id = 1),
           boxes JSONB NOT NULL DEFAULT '[]'::jsonb,
           updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
         )`
      );
      await query(
        `CREATE TABLE IF NOT EXISTS portal_logos (
           box_key TEXT PRIMARY KEY,
           content_type TEXT NOT NULL,
           data BYTEA NOT NULL,
           updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
         )`
      );
    })().catch((error) => {
      portalTablesReady = null;
      throw error;
    });
  }
  return portalTablesReady;
};

const readPortalBoxes = async () => {
  await ensurePortalTables();
  const result = await query("SELECT boxes FROM portal_config WHERE id = 1");
  return mergePortalBoxes(result.rows[0] ? result.rows[0].boxes : []);
};

const savePortalBoxes = async (boxes) => {
  await ensurePortalTables();
  const merged = mergePortalBoxes(boxes);
  await query(
    `INSERT INTO portal_config (id, boxes) VALUES (1, $1)
     ON CONFLICT (id) DO UPDATE SET boxes = EXCLUDED.boxes, updated_at = now()`,
    [JSON.stringify(merged)]
  );
  return merged;
};

app.get("/api/portal-config", async (req, res) => {
  res.json({ boxes: await readPortalBoxes() });
});

app.put("/api/admin/portal-config", requireAdmin, async (req, res) => {
  const boxes = await savePortalBoxes(req.body ? req.body.boxes : []);
  res.json({ boxes });
});

const PORTAL_LOGO_TYPES = {
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
};

app.post(
  "/api/admin/portal-logo/:key",
  express.json({ limit: "4mb" }),
  requireAdmin,
  async (req, res) => {
    const { key } = req.params;
    if (!DEFAULT_PORTAL_BOXES.some((box) => box.key === key)) {
      return res.status(404).json({ error: "Box portal tidak dikenal" });
    }
    const { filename, dataBase64 } = req.body || {};
    if (!filename || !dataBase64) {
      return res.status(400).json({ error: "filename dan dataBase64 wajib diisi" });
    }
    const extension = String(filename).toLowerCase().match(/\.[a-z0-9]+$/)?.[0] || "";
    if (!PORTAL_LOGO_TYPES[extension]) {
      return res.status(400).json({ error: "Tipe file tidak didukung, pakai svg/png/jpg/webp" });
    }
    const base64Text = String(dataBase64).replace(/^data:[^;]+;base64,/, "");
    const buffer = Buffer.from(base64Text, "base64");
    if (buffer.length === 0) {
      return res.status(400).json({ error: "Data gambar kosong atau tidak valid" });
    }
    if (buffer.length > UPLOAD_MAX_BYTES) {
      return res.status(413).json({ error: "Ukuran gambar melebihi batas 2MB" });
    }
    if (!matchesMagicBytes(extension, buffer)) {
      return res.status(400).json({ error: "Isi file tidak cocok dengan ekstensinya" });
    }
    if (extension === ".svg" && !isSafeSvg(buffer)) {
      return res.status(400).json({ error: "File SVG mengandung konten berbahaya" });
    }
    await ensurePortalTables();
    const upserted = await query(
      `INSERT INTO portal_logos (box_key, content_type, data) VALUES ($1, $2, $3)
       ON CONFLICT (box_key) DO UPDATE SET content_type = EXCLUDED.content_type,
         data = EXCLUDED.data, updated_at = now()
       RETURNING updated_at`,
      [key, PORTAL_LOGO_TYPES[extension], buffer]
    );
    const version = new Date(upserted.rows[0].updated_at).getTime();
    const logoUrl = `/api/portal-logo/${key}?v=${version}`;
    const boxes = (await readPortalBoxes()).map((box) =>
      box.key === key ? { ...box, logoUrl } : box
    );
    await savePortalBoxes(boxes);
    return res.status(201).json({ url: logoUrl, boxes });
  }
);

app.get("/api/portal-logo/:key", async (req, res) => {
  const { key } = req.params;
  if (!DEFAULT_PORTAL_BOXES.some((box) => box.key === key)) {
    return res.status(404).json({ error: "Box portal tidak dikenal" });
  }
  await ensurePortalTables();
  const result = await query(
    "SELECT content_type, data, updated_at FROM portal_logos WHERE box_key = $1",
    [key]
  );
  const row = result.rows[0];
  if (!row) {
    return res.status(404).json({ error: "Logo belum diupload" });
  }
  res.setHeader("Content-Type", row.content_type);
  res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
  res.setHeader("ETag", `"${key}-${new Date(row.updated_at).getTime()}"`);
  return res.send(row.data);
});

const DEFAULT_PAGE_SIZES = { nananovel: 6, bakulpeti: 5, profiladmin: 6 };

const clampPageSize = (value, web) => {
  const fallback = DEFAULT_PAGE_SIZES[web] || 6;
  if (value === null || value === undefined || value === "") return fallback;
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return fallback;
  return Math.min(24, Math.max(1, Math.round(numeric)));
};

const withPageSize = (row, web) => ({
  web: row.web,
  accent: row.accent,
  base: row.base,
  pageSize: clampPageSize(row.page_size, web),
  updated_at: row.updated_at,
});

app.get("/api/themes/:web", async (req, res) => {
  const { web } = req.params;
  if (!WEBS.includes(web)) return res.status(404).json({ error: "Web tidak dikenal" });
  const result = await query("SELECT web, accent, base, page_size, updated_at FROM themes WHERE web = $1", [
    web,
  ]);
  const row = result.rows[0] || { web, accent: "#f97316", base: "hitam", page_size: null };
  res.json({ theme: withPageSize(row, web) });
});

app.put("/api/admin/themes/:web", requireAdmin, async (req, res) => {
  const { web } = req.params;
  if (!WEBS.includes(web)) return res.status(404).json({ error: "Web tidak dikenal" });
  const { accent, base, pageSize } = req.body || {};
  const hasPageSize = pageSize !== undefined && pageSize !== null && pageSize !== "";
  const clampedPageSize = hasPageSize ? clampPageSize(pageSize, web) : null;
  const upserted = await query(
    `INSERT INTO themes (web, accent, base, page_size) VALUES ($1, $2, $3, $4)
     ON CONFLICT (web) DO UPDATE SET accent = EXCLUDED.accent, base = EXCLUDED.base,
       page_size = COALESCE(EXCLUDED.page_size, themes.page_size), updated_at = now()
     RETURNING web, accent, base, page_size, updated_at`,
    [web, accent || "#f97316", base || "hitam", clampedPageSize]
  );
  res.json({ theme: withPageSize(upserted.rows[0], web) });
});

const NOVEL_LIST_SELECT = `SELECT n.*,
  lc.number AS last_chapter_number, lc.created_at AS last_chapter_at,
  COALESCE(cc.chapter_count, 0)::int AS chapter_count
  FROM novels n
  LEFT JOIN LATERAL (
    SELECT number, created_at FROM chapters WHERE novel_id = n.id ORDER BY number DESC LIMIT 1
  ) lc ON true
  LEFT JOIN LATERAL (
    SELECT COUNT(*) AS chapter_count FROM chapters WHERE novel_id = n.id
  ) cc ON true`;

const withLastChapter = (row) => ({
  ...row,
  last_chapter: row.last_chapter_number
    ? { number: row.last_chapter_number, created_at: row.last_chapter_at }
    : null,
});

app.get("/api/novels", async (req, res) => {
  const { page, limit, offset } = paginationParams(req);
  const q = (req.query.q || "").trim();
  const tag = (req.query.tag || req.query.category || "").trim();
  const sort = (req.query.sort || "").trim();
  const conditions = [];
  const params = [];
  if (q) {
    params.push(`%${q}%`);
    conditions.push(`(n.title ILIKE $${params.length} OR n.tags ILIKE $${params.length})`);
  }
  if (tag) {
    params.push(`%${tag}%`);
    conditions.push(`n.tags ILIKE $${params.length}`);
  }
  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const orderBy =
    sort === "updated"
      ? "ORDER BY lc.created_at DESC NULLS LAST, n.created_at DESC"
      : "ORDER BY n.created_at DESC";
  const totalResult = await query(`SELECT COUNT(*)::int AS total FROM novels n ${where}`, params);
  const result = await query(
    `${NOVEL_LIST_SELECT} ${where} ${orderBy} LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
    [...params, limit, offset]
  );
  res.json({
    novels: result.rows.map(withLastChapter),
    pagination: { page, limit, total: totalResult.rows[0].total },
  });
});

app.get("/api/novels/categories", async (req, res) => {
  const result = await query("SELECT tags FROM novels WHERE tags <> ''");
  const categories = new Set();
  for (const row of result.rows) {
    for (const tag of String(row.tags).split(",")) {
      const trimmed = tag.trim();
      if (trimmed) categories.add(trimmed);
    }
  }
  res.json({ categories: [...categories].sort() });
});

app.get("/api/novels/:slug", async (req, res) => {
  const countView = req.query.countView !== "0";
  const result = countView
    ? await query("UPDATE novels SET views = views + 1 WHERE slug = $1 RETURNING *", [req.params.slug])
    : await query("SELECT * FROM novels WHERE slug = $1", [req.params.slug]);
  const novel = result.rows[0];
  if (!novel) return res.status(404).json({ error: "Novel tidak ditemukan" });
  const chapterResult = await query(
    `SELECT COUNT(*)::int AS chapter_count,
     (SELECT number FROM chapters WHERE novel_id = $1 ORDER BY number DESC LIMIT 1) AS last_number,
     (SELECT created_at FROM chapters WHERE novel_id = $1 ORDER BY number DESC LIMIT 1) AS last_at
     FROM chapters WHERE novel_id = $1`,
    [novel.id]
  );
  const chapterInfo = chapterResult.rows[0];
  res.json({
    novel: {
      ...novel,
      chapter_count: chapterInfo.chapter_count,
      last_chapter: chapterInfo.last_number
        ? { number: chapterInfo.last_number, created_at: chapterInfo.last_at }
        : null,
    },
  });
});

app.get("/api/novels/:slug/chapters", async (req, res) => {
  const novelResult = await query("SELECT id FROM novels WHERE slug = $1", [req.params.slug]);
  const novel = novelResult.rows[0];
  if (!novel) return res.status(404).json({ error: "Novel tidak ditemukan" });
  const result = await query(
    "SELECT id, novel_id, number, title, created_at FROM chapters WHERE novel_id = $1 ORDER BY number",
    [novel.id]
  );
  res.json({ chapters: result.rows });
});

app.get("/api/novels/:slug/chapters/:number", async (req, res) => {
  const novelResult = await query("SELECT id FROM novels WHERE slug = $1", [req.params.slug]);
  const novel = novelResult.rows[0];
  if (!novel) return res.status(404).json({ error: "Novel tidak ditemukan" });
  const number = Number(req.params.number);
  const result = await query(
    "SELECT * FROM chapters WHERE novel_id = $1 AND number = $2",
    [novel.id, number]
  );
  const chapter = result.rows[0];
  if (!chapter) return res.status(404).json({ error: "Chapter tidak ditemukan" });
  const prevResult = await query(
    "SELECT number, title FROM chapters WHERE novel_id = $1 AND number < $2 ORDER BY number DESC LIMIT 1",
    [novel.id, number]
  );
  const nextResult = await query(
    "SELECT number, title FROM chapters WHERE novel_id = $1 AND number > $2 ORDER BY number ASC LIMIT 1",
    [novel.id, number]
  );
  res.json({
    chapter,
    prev: prevResult.rows[0] || null,
    next: nextResult.rows[0] || null,
  });
});

const normalizeNovelStatus = (value) => (value === "Tamat" ? "Tamat" : "Ongoing");

const normalizeReleaseYear = (value) => {
  if (value === undefined || value === null || value === "") return null;
  const year = Number(value);
  if (!Number.isFinite(year)) return null;
  return Math.min(2100, Math.max(1900, Math.trunc(year)));
};

app.post("/api/admin/novels", requireAdmin, async (req, res) => {
  const { title, slug, synopsis, coverUrl, tags, status, author, releaseYear } = req.body || {};
  if (!title) return res.status(400).json({ error: "Judul novel wajib diisi" });
  const inserted = await query(
    `INSERT INTO novels (title, slug, synopsis, cover_url, tags, status, author, release_year)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
    [
      title,
      slugify(slug || title),
      synopsis || "",
      coverUrl || "",
      tags || "",
      normalizeNovelStatus(status),
      author || "",
      normalizeReleaseYear(releaseYear),
    ]
  );
  res.status(201).json({ novel: inserted.rows[0] });
});

app.put("/api/admin/novels/:slug", requireAdmin, async (req, res) => {
  const { title, synopsis, coverUrl, tags, status, author, releaseYear } = req.body || {};
  const updated = await query(
    `UPDATE novels SET title = COALESCE($1, title), synopsis = COALESCE($2, synopsis),
     cover_url = COALESCE($3, cover_url), tags = COALESCE($4, tags),
     status = COALESCE($5, status), author = COALESCE($6, author),
     release_year = CASE WHEN $7::boolean THEN $8 ELSE release_year END
     WHERE slug = $9 RETURNING *`,
    [
      title || null,
      synopsis ?? null,
      coverUrl ?? null,
      tags ?? null,
      status === undefined ? null : normalizeNovelStatus(status),
      author ?? null,
      releaseYear !== undefined,
      normalizeReleaseYear(releaseYear),
      req.params.slug,
    ]
  );
  const novel = updated.rows[0];
  if (!novel) return res.status(404).json({ error: "Novel tidak ditemukan" });
  res.json({ novel });
});

app.delete("/api/admin/novels/:slug", requireAdmin, async (req, res) => {
  const deleted = await query("DELETE FROM novels WHERE slug = $1 RETURNING id", [req.params.slug]);
  if (!deleted.rows[0]) return res.status(404).json({ error: "Novel tidak ditemukan" });
  res.json({ ok: true });
});

app.post("/api/admin/novels/:slug/chapters", requireAdmin, async (req, res) => {
  const novelResult = await query("SELECT id FROM novels WHERE slug = $1", [req.params.slug]);
  const novel = novelResult.rows[0];
  if (!novel) return res.status(404).json({ error: "Novel tidak ditemukan" });
  const { number, title, content } = req.body || {};
  if (!number) return res.status(400).json({ error: "Nomor chapter wajib diisi" });
  const inserted = await query(
    "INSERT INTO chapters (novel_id, number, title, content) VALUES ($1, $2, $3, $4) RETURNING *",
    [novel.id, Number(number), title || "", content || ""]
  );
  res.status(201).json({ chapter: inserted.rows[0] });
});

app.put("/api/admin/novels/:slug/chapters/:number", requireAdmin, async (req, res) => {
  const novelResult = await query("SELECT id FROM novels WHERE slug = $1", [req.params.slug]);
  const novel = novelResult.rows[0];
  if (!novel) return res.status(404).json({ error: "Novel tidak ditemukan" });
  const { title, content } = req.body || {};
  const updated = await query(
    `UPDATE chapters SET title = COALESCE($1, title), content = COALESCE($2, content)
     WHERE novel_id = $3 AND number = $4 RETURNING *`,
    [title ?? null, content ?? null, novel.id, Number(req.params.number)]
  );
  const chapter = updated.rows[0];
  if (!chapter) return res.status(404).json({ error: "Chapter tidak ditemukan" });
  res.json({ chapter });
});

app.delete("/api/admin/novels/:slug/chapters/:number", requireAdmin, async (req, res) => {
  const novelResult = await query("SELECT id FROM novels WHERE slug = $1", [req.params.slug]);
  const novel = novelResult.rows[0];
  if (!novel) return res.status(404).json({ error: "Novel tidak ditemukan" });
  const deleted = await query(
    "DELETE FROM chapters WHERE novel_id = $1 AND number = $2 RETURNING id",
    [novel.id, Number(req.params.number)]
  );
  if (!deleted.rows[0]) return res.status(404).json({ error: "Chapter tidak ditemukan" });
  res.json({ ok: true });
});

app.get("/api/products", async (req, res) => {
  const { page, limit, offset } = paginationParams(req);
  const q = (req.query.q || "").trim();
  const category = (req.query.category || req.query.tag || "").trim();
  const featuredOnly = req.query.featured === "1" || req.query.featured === "true";
  const conditions = [];
  const params = [];
  if (q) {
    params.push(`%${q}%`);
    conditions.push(`name ILIKE $${params.length}`);
  }
  if (category) {
    params.push(category);
    conditions.push(`category ILIKE $${params.length}`);
  }
  if (featuredOnly) {
    conditions.push("featured = true");
  }
  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const totalResult = await query(`SELECT COUNT(*)::int AS total FROM products ${where}`, params);
  const result = await query(
    `SELECT * FROM products ${where} ORDER BY created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
    [...params, limit, offset]
  );
  res.json({
    products: result.rows,
    pagination: { page, limit, total: totalResult.rows[0].total },
  });
});

app.get("/api/products/categories", async (req, res) => {
  const result = await query(
    "SELECT DISTINCT category FROM products WHERE category <> '' ORDER BY category"
  );
  res.json({ categories: result.rows.map((row) => row.category) });
});

app.get("/api/products/:slug", async (req, res) => {
  const result = await query("SELECT * FROM products WHERE slug = $1", [req.params.slug]);
  const product = result.rows[0];
  if (!product) return res.status(404).json({ error: "Produk tidak ditemukan" });
  res.json({ product });
});

app.get("/api/products/:slug/contacts", requireAuth("bakulpeti"), async (req, res) => {
  const productResult = await query("SELECT id FROM products WHERE slug = $1", [req.params.slug]);
  const product = productResult.rows[0];
  if (!product) return res.status(404).json({ error: "Produk tidak ditemukan" });
  const result = await query(
    "SELECT id, type, value FROM product_contacts WHERE product_id = $1 ORDER BY id",
    [product.id]
  );
  res.json({ contacts: result.rows });
});

app.get("/api/admin/products/:slug/contacts", requireAdmin, async (req, res) => {
  const productResult = await query("SELECT id FROM products WHERE slug = $1", [req.params.slug]);
  const product = productResult.rows[0];
  if (!product) return res.status(404).json({ error: "Produk tidak ditemukan" });
  const result = await query(
    "SELECT id, type, value FROM product_contacts WHERE product_id = $1 ORDER BY id",
    [product.id]
  );
  res.json({ contacts: result.rows });
});

app.post("/api/admin/products", requireAdmin, async (req, res) => {
  const { name, slug, category, material, description, photoUrl, stock, price, lengthCm, widthCm, heightCm, featured, contacts } = req.body || {};
  if (!name) return res.status(400).json({ error: "Nama produk wajib diisi" });
  const inserted = await query(
    `INSERT INTO products (name, slug, category, material, description, photo_url, stock, price, length_cm, width_cm, height_cm, featured)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING *`,
    [
      name,
      slugify(slug || name),
      category || "",
      material || "",
      description || "",
      photoUrl || "",
      Number(stock) || 0,
      Number(price) || 0,
      Number(lengthCm) || 0,
      Number(widthCm) || 0,
      Number(heightCm) || 0,
      featured === true || featured === "true",
    ]
  );
  const product = inserted.rows[0];
  if (Array.isArray(contacts)) {
    for (const contact of contacts) {
      if (contact && contact.type && contact.value) {
        await query("INSERT INTO product_contacts (product_id, type, value) VALUES ($1, $2, $3)", [
          product.id,
          contact.type,
          contact.value,
        ]);
      }
    }
  }
  res.status(201).json({ product });
});

app.put("/api/admin/products/:slug", requireAdmin, async (req, res) => {
  const { name, category, material, description, photoUrl, stock, price, lengthCm, widthCm, heightCm, featured, contacts } = req.body || {};
  const updated = await query(
    `UPDATE products SET name = COALESCE($1, name), category = COALESCE($2, category), material = COALESCE($3, material),
     description = COALESCE($4, description), photo_url = COALESCE($5, photo_url),
     stock = COALESCE($6, stock), price = COALESCE($7, price),
     length_cm = COALESCE($8, length_cm), width_cm = COALESCE($9, width_cm), height_cm = COALESCE($10, height_cm),
     featured = COALESCE($11, featured)
     WHERE slug = $12 RETURNING *`,
    [
      name || null,
      category ?? null,
      material ?? null,
      description ?? null,
      photoUrl ?? null,
      stock === undefined ? null : Number(stock),
      price === undefined ? null : Number(price),
      lengthCm === undefined ? null : Number(lengthCm),
      widthCm === undefined ? null : Number(widthCm),
      heightCm === undefined ? null : Number(heightCm),
      featured === undefined ? null : featured === true || featured === "true",
      req.params.slug,
    ]
  );
  const product = updated.rows[0];
  if (!product) return res.status(404).json({ error: "Produk tidak ditemukan" });
  if (Array.isArray(contacts)) {
    await query("DELETE FROM product_contacts WHERE product_id = $1", [product.id]);
    for (const contact of contacts) {
      if (contact && contact.type && contact.value) {
        await query("INSERT INTO product_contacts (product_id, type, value) VALUES ($1, $2, $3)", [
          product.id,
          contact.type,
          contact.value,
        ]);
      }
    }
  }
  res.json({ product });
});

app.delete("/api/admin/products/:slug", requireAdmin, async (req, res) => {
  const deleted = await query("DELETE FROM products WHERE slug = $1 RETURNING id", [req.params.slug]);
  if (!deleted.rows[0]) return res.status(404).json({ error: "Produk tidak ditemukan" });
  res.json({ ok: true });
});

app.get("/api/novels/:slug/comments", async (req, res) => {
  const novelResult = await query("SELECT id FROM novels WHERE slug = $1", [req.params.slug]);
  const novel = novelResult.rows[0];
  if (!novel) return res.status(404).json({ error: "Novel tidak ditemukan" });
  const result = await query(
    "SELECT id, chapter_id, username, body, created_at FROM comments WHERE novel_id = $1 ORDER BY created_at DESC",
    [novel.id]
  );
  res.json({ comments: result.rows });
});

app.post("/api/novels/:slug/comments", requireAuth("nananovel"), async (req, res) => {
  if (req.user.status === "muted") {
    return res.status(403).json({ error: "Akun ini sedang dimute" });
  }
  if (req.user.status === "banned") {
    return res.status(403).json({ error: "Akun ini diblokir" });
  }
  const novelResult = await query("SELECT id FROM novels WHERE slug = $1", [req.params.slug]);
  const novel = novelResult.rows[0];
  if (!novel) return res.status(404).json({ error: "Novel tidak ditemukan" });
  const { body, chapterId } = req.body || {};
  if (!body || !String(body).trim()) {
    return res.status(400).json({ error: "Isi komentar wajib diisi" });
  }
  const inserted = await query(
    `INSERT INTO comments (novel_id, chapter_id, user_id, username, body)
     VALUES ($1, $2, $3, $4, $5) RETURNING id, chapter_id, username, body, created_at`,
    [novel.id, chapterId ? Number(chapterId) : null, req.user.id, req.user.username, String(body).trim()]
  );
  res.status(201).json({ comment: inserted.rows[0] });
});

app.get("/api/nananovel/bookmarks", requireAuth("nananovel"), async (req, res) => {
  const result = await query(
    `SELECT n.*, lc.number AS last_chapter_number, lc.created_at AS last_chapter_at,
     COALESCE(cc.chapter_count, 0)::int AS chapter_count
     FROM bookmarks b JOIN novels n ON n.id = b.novel_id
     LEFT JOIN LATERAL (
       SELECT number, created_at FROM chapters WHERE novel_id = n.id ORDER BY number DESC LIMIT 1
     ) lc ON true
     LEFT JOIN LATERAL (
       SELECT COUNT(*) AS chapter_count FROM chapters WHERE novel_id = n.id
     ) cc ON true
     WHERE b.user_id = $1 ORDER BY b.created_at DESC`,
    [req.user.id]
  );
  res.json({ novels: result.rows.map(withLastChapter) });
});

app.post("/api/nananovel/bookmarks", requireAuth("nananovel"), async (req, res) => {
  const { novelSlug } = req.body || {};
  if (!novelSlug) return res.status(400).json({ error: "novelSlug wajib diisi" });
  const novelResult = await query("SELECT id FROM novels WHERE slug = $1", [novelSlug]);
  const novel = novelResult.rows[0];
  if (!novel) return res.status(404).json({ error: "Novel tidak ditemukan" });
  await query(
    "INSERT INTO bookmarks (user_id, novel_id) VALUES ($1, $2) ON CONFLICT (user_id, novel_id) DO NOTHING",
    [req.user.id, novel.id]
  );
  res.status(201).json({ ok: true });
});

app.delete("/api/nananovel/bookmarks/:slug", requireAuth("nananovel"), async (req, res) => {
  const novelResult = await query("SELECT id FROM novels WHERE slug = $1", [req.params.slug]);
  const novel = novelResult.rows[0];
  if (!novel) return res.status(404).json({ error: "Novel tidak ditemukan" });
  await query("DELETE FROM bookmarks WHERE user_id = $1 AND novel_id = $2", [
    req.user.id,
    novel.id,
  ]);
  res.json({ ok: true });
});

app.get("/api/nananovel/history", requireAuth("nananovel"), async (req, res) => {
  const result = await query(
    `SELECT n.slug AS novel_slug, n.title AS novel_title, n.cover_url,
            c.number AS chapter_number, c.title AS chapter_title, h.updated_at
     FROM reading_history h
     JOIN novels n ON n.id = h.novel_id
     LEFT JOIN chapters c ON c.id = h.chapter_id
     WHERE h.user_id = $1 ORDER BY h.updated_at DESC`,
    [req.user.id]
  );
  res.json({ history: result.rows });
});

app.post("/api/nananovel/history", requireAuth("nananovel"), async (req, res) => {
  const { novelSlug, chapterNumber } = req.body || {};
  if (!novelSlug || !chapterNumber) {
    return res.status(400).json({ error: "novelSlug dan chapterNumber wajib diisi" });
  }
  const novelResult = await query("SELECT id FROM novels WHERE slug = $1", [novelSlug]);
  const novel = novelResult.rows[0];
  if (!novel) return res.status(404).json({ error: "Novel tidak ditemukan" });
  const chapterResult = await query(
    "SELECT id FROM chapters WHERE novel_id = $1 AND number = $2",
    [novel.id, Number(chapterNumber)]
  );
  const chapter = chapterResult.rows[0];
  if (!chapter) return res.status(404).json({ error: "Chapter tidak ditemukan" });
  await query(
    `INSERT INTO reading_history (user_id, novel_id, chapter_id, updated_at)
     VALUES ($1, $2, $3, now())
     ON CONFLICT (user_id, novel_id) DO UPDATE SET chapter_id = EXCLUDED.chapter_id, updated_at = now()`,
    [req.user.id, novel.id, chapter.id]
  );
  res.status(201).json({ ok: true });
});

const DEFAULT_PROFIL_ADMIN = {
  firstName: "Wawan",
  lastName: "Wijanarko",
  roleTags: ["Quality Control", "Production"],
  locationTags: ["Surabaya", "Jawa Timur"],
  summary: "Halaman CV publik. Konten di bawah ini masih placeholder dan akan diisi lewat CMS Dashboard Admin.",
  photos: [],
  sections: [
    {
      title: "Perjalanan Karir",
      type: "timeline",
      items: [
        {
          label: "Perusahaan Contoh (placeholder)",
          period: "2023 — sekarang",
          description: "Deskripsi jobdesk placeholder. Isi aslinya diatur lewat CMS Dashboard Admin.",
        },
        {
          label: "Perusahaan Sebelumnya (placeholder)",
          period: "2020 — 2023",
          description: "Deskripsi jobdesk placeholder. Isi aslinya diatur lewat CMS Dashboard Admin.",
        },
      ],
    },
    {
      title: "Sejarah Pendidikan",
      type: "timeline",
      items: [
        {
          label: "Universitas Contoh (placeholder)",
          period: "2016 — 2020",
          description: "Deskripsi pendidikan placeholder. Isi aslinya diatur lewat CMS Dashboard Admin.",
        },
      ],
    },
    {
      title: "Keahlian",
      type: "tags",
      items: [
        { label: "Quality Control", period: "", description: "Deskripsi keahlian placeholder." },
        { label: "Production", period: "", description: "Deskripsi keahlian placeholder." },
        { label: "Document Control", period: "", description: "Deskripsi keahlian placeholder." },
      ],
    },
  ],
  contacts: [
    { label: "Email", value: "email@contoh.id (placeholder)" },
    { label: "WhatsApp", value: "08xx-xxxx-xxxx (placeholder)" },
    { label: "LinkedIn", value: "linkedin.com/in/contoh (placeholder)" },
  ],
  appearance: {
    fontFamily: "sans",
    fontSize: 16,
    bgSize: 80,
    bgSpacing: 24,
    bgRotation: 0,
    bgTransparency: 0,
  },
};

const profilAdminRowToProfile = (row) => {
  if (!row) return DEFAULT_PROFIL_ADMIN;
  const display = row.display || {};
  const nameParts = String(row.name || "").trim().split(/\s+/).filter(Boolean);
  const photos =
    Array.isArray(display.photos) && display.photos.length > 0
      ? display.photos
      : row.photo_url
        ? [{ src: row.photo_url, alt: "" }]
        : [];
  return {
    firstName: nameParts[0] || "",
    lastName: nameParts.slice(1).join(" "),
    roleTags: Array.isArray(display.roleTags) ? display.roleTags : [],
    locationTags: Array.isArray(display.locationTags) ? display.locationTags : [],
    summary: row.summary || "",
    photos,
    sections: [
      ...(Array.isArray(row.experience) ? row.experience : []),
      ...(Array.isArray(row.education) ? row.education : []),
      ...(Array.isArray(row.skills) ? row.skills : []),
    ],
    contacts: Array.isArray(row.contacts) ? row.contacts : [],
    appearance: {
      fontFamily: display.fontFamily || "sans",
      fontSize: Number(display.fontSize) || 16,
      bgSize: Number(display.bgSize) || 80,
      bgSpacing: Number(display.bgSpacing) || 24,
      bgRotation: Number(display.bgRotation) || 0,
      bgTransparency: Number(display.bgTransparency) || 0,
      bgSvgUrl: display.bgSvgUrl || "",
      cvUrl: display.cvUrl || "",
    },
  };
};

const profilAdminProfileToColumns = (profile) => {
  const sections = Array.isArray(profile.sections) ? profile.sections : [];
  const photos = Array.isArray(profile.photos) ? profile.photos : [];
  const isEducation = (section) => /pendidikan/i.test(section.title || "");
  return {
    name: [profile.firstName, profile.lastName].filter(Boolean).join(" ").trim(),
    summary: profile.summary || "",
    photoUrl: photos[0] ? photos[0].src || photos[0] : "",
    experience: sections.filter((section) => section.type !== "tags" && !isEducation(section)),
    education: sections.filter((section) => section.type !== "tags" && isEducation(section)),
    skills: sections.filter((section) => section.type === "tags"),
    contacts: Array.isArray(profile.contacts) ? profile.contacts : [],
    display: {
      ...(profile.appearance || {}),
      roleTags: Array.isArray(profile.roleTags) ? profile.roleTags : [],
      locationTags: Array.isArray(profile.locationTags) ? profile.locationTags : [],
      photos,
    },
  };
};

app.get("/api/profil-admin", async (req, res) => {
  const result = await query("SELECT * FROM profil_admin WHERE id = 1");
  res.json({ profile: profilAdminRowToProfile(result.rows[0] || null) });
});

app.put("/api/admin/profil-admin", requireAdmin, async (req, res) => {
  const profile = req.body || {};
  const columns = profilAdminProfileToColumns(profile);
  const upserted = await query(
    `INSERT INTO profil_admin (id, name, summary, photo_url, experience, education, skills, contacts, display)
     VALUES (1, $1, $2, $3, $4, $5, $6, $7, $8)
     ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, summary = EXCLUDED.summary,
       photo_url = EXCLUDED.photo_url, experience = EXCLUDED.experience, education = EXCLUDED.education,
       skills = EXCLUDED.skills, contacts = EXCLUDED.contacts, display = EXCLUDED.display, updated_at = now()
     RETURNING *`,
    [
      columns.name,
      columns.summary,
      columns.photoUrl,
      JSON.stringify(columns.experience),
      JSON.stringify(columns.education),
      JSON.stringify(columns.skills),
      JSON.stringify(columns.contacts),
      JSON.stringify(columns.display),
    ]
  );
  res.json({ profile: profilAdminRowToProfile(upserted.rows[0]) });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Terjadi kesalahan di server" });
});

app.listen(PORT, () => {
  console.log(`backend listening on port ${PORT}`);
});
