import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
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
      ];
      callback(null, allowed.includes(origin));
    },
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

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
    `INSERT INTO ${table} (username, password_hash) VALUES ($1, $2) RETURNING id, username`,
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
  await createSession(res, web, user.id);
  res.json({ user: { id: user.id, username: user.username } });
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
    "SELECT id, web, slug, title, config, updated_at FROM pages WHERE web = $1 ORDER BY id",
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
  const deleted = await query("DELETE FROM pages WHERE web = $1 AND slug = $2 RETURNING id", [
    web,
    slug,
  ]);
  if (!deleted.rows[0]) return res.status(404).json({ error: "Page tidak ditemukan" });
  res.json({ ok: true });
});

app.get("/api/themes/:web", async (req, res) => {
  const { web } = req.params;
  if (!WEBS.includes(web)) return res.status(404).json({ error: "Web tidak dikenal" });
  const result = await query("SELECT web, accent, base, updated_at FROM themes WHERE web = $1", [
    web,
  ]);
  const theme = result.rows[0] || { web, accent: "#f97316", base: "hitam" };
  res.json({ theme });
});

app.put("/api/admin/themes/:web", requireAdmin, async (req, res) => {
  const { web } = req.params;
  if (!WEBS.includes(web)) return res.status(404).json({ error: "Web tidak dikenal" });
  const { accent, base } = req.body || {};
  const upserted = await query(
    `INSERT INTO themes (web, accent, base) VALUES ($1, $2, $3)
     ON CONFLICT (web) DO UPDATE SET accent = EXCLUDED.accent, base = EXCLUDED.base, updated_at = now()
     RETURNING web, accent, base, updated_at`,
    [web, accent || "#f97316", base || "hitam"]
  );
  res.json({ theme: upserted.rows[0] });
});

app.get("/api/novels", async (req, res) => {
  const { page, limit, offset } = paginationParams(req);
  const q = (req.query.q || "").trim();
  const where = q ? "WHERE title ILIKE $1 OR tags ILIKE $1" : "";
  const params = q ? [`%${q}%`] : [];
  const totalResult = await query(`SELECT COUNT(*)::int AS total FROM novels ${where}`, params);
  const result = await query(
    `SELECT * FROM novels ${where} ORDER BY created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
    [...params, limit, offset]
  );
  res.json({
    novels: result.rows,
    pagination: { page, limit, total: totalResult.rows[0].total },
  });
});

app.get("/api/novels/:slug", async (req, res) => {
  const result = await query("SELECT * FROM novels WHERE slug = $1", [req.params.slug]);
  const novel = result.rows[0];
  if (!novel) return res.status(404).json({ error: "Novel tidak ditemukan" });
  res.json({ novel });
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

app.post("/api/admin/novels", requireAdmin, async (req, res) => {
  const { title, slug, synopsis, coverUrl, tags } = req.body || {};
  if (!title) return res.status(400).json({ error: "Judul novel wajib diisi" });
  const inserted = await query(
    `INSERT INTO novels (title, slug, synopsis, cover_url, tags) VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [title, slugify(slug || title), synopsis || "", coverUrl || "", tags || ""]
  );
  res.status(201).json({ novel: inserted.rows[0] });
});

app.put("/api/admin/novels/:slug", requireAdmin, async (req, res) => {
  const { title, synopsis, coverUrl, tags } = req.body || {};
  const updated = await query(
    `UPDATE novels SET title = COALESCE($1, title), synopsis = COALESCE($2, synopsis),
     cover_url = COALESCE($3, cover_url), tags = COALESCE($4, tags)
     WHERE slug = $5 RETURNING *`,
    [title || null, synopsis ?? null, coverUrl ?? null, tags ?? null, req.params.slug]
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
  const where = q ? "WHERE name ILIKE $1" : "";
  const params = q ? [`%${q}%`] : [];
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

app.post("/api/admin/products", requireAdmin, async (req, res) => {
  const { name, slug, photoUrl, stock, price, lengthCm, widthCm, heightCm, contacts } = req.body || {};
  if (!name) return res.status(400).json({ error: "Nama produk wajib diisi" });
  const inserted = await query(
    `INSERT INTO products (name, slug, photo_url, stock, price, length_cm, width_cm, height_cm)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
    [
      name,
      slugify(slug || name),
      photoUrl || "",
      Number(stock) || 0,
      Number(price) || 0,
      Number(lengthCm) || 0,
      Number(widthCm) || 0,
      Number(heightCm) || 0,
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
  const { name, photoUrl, stock, price, lengthCm, widthCm, heightCm, contacts } = req.body || {};
  const updated = await query(
    `UPDATE products SET name = COALESCE($1, name), photo_url = COALESCE($2, photo_url),
     stock = COALESCE($3, stock), price = COALESCE($4, price),
     length_cm = COALESCE($5, length_cm), width_cm = COALESCE($6, width_cm), height_cm = COALESCE($7, height_cm)
     WHERE slug = $8 RETURNING *`,
    [
      name || null,
      photoUrl ?? null,
      stock === undefined ? null : Number(stock),
      price === undefined ? null : Number(price),
      lengthCm === undefined ? null : Number(lengthCm),
      widthCm === undefined ? null : Number(widthCm),
      heightCm === undefined ? null : Number(heightCm),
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

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Terjadi kesalahan di server" });
});

app.listen(PORT, () => {
  console.log(`backend listening on port ${PORT}`);
});
