import bcrypt from "bcryptjs";
import { createHash, randomBytes } from "crypto";
import { query } from "./db.js";

export const SESSION_COOKIES = {
  dashboard: "dashboard_session",
  nananovel: "nananovel_session",
  bakulpeti: "bakul_peti_session",
};

const USER_TABLES = {
  dashboard: "admin_users",
  nananovel: "users_nananovel",
  bakulpeti: "users_bakulpeti",
};

const SESSION_HOURS = { dashboard: 6, nananovel: 7 * 24, bakulpeti: 7 * 24 };

const hashToken = (token) => createHash("sha256").update(token).digest("hex");

export const hashPassword = (password) => bcrypt.hash(password, 10);

export const verifyPassword = (password, hash) => bcrypt.compare(password, hash);

export async function createSession(res, web, userId) {
  const token = randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + SESSION_HOURS[web] * 60 * 60 * 1000);
  await query(
    "INSERT INTO sessions (token_hash, web, user_id, expires_at) VALUES ($1, $2, $3, $4)",
    [hashToken(token), web, userId, expires]
  );
  const sameSite = process.env.COOKIE_SAMESITE || "lax";
  res.cookie(SESSION_COOKIES[web], token, {
    httpOnly: true,
    sameSite,
    secure: sameSite === "none",
    expires,
    path: "/",
  });
}

export async function destroySession(req, res, web) {
  const token = req.cookies?.[SESSION_COOKIES[web]];
  if (token) {
    await query("DELETE FROM sessions WHERE token_hash = $1 AND web = $2", [
      hashToken(token),
      web,
    ]);
  }
  res.clearCookie(SESSION_COOKIES[web], { path: "/" });
}

export async function currentUser(req, web) {
  const token = req.cookies?.[SESSION_COOKIES[web]];
  if (!token) return null;
  const table = USER_TABLES[web];
  const statusSelect = web === "dashboard" ? "'active' AS status" : "u.status";
  const result = await query(
    `SELECT u.id, u.username, ${statusSelect} FROM sessions s JOIN ${table} u ON u.id = s.user_id
     WHERE s.token_hash = $1 AND s.web = $2 AND s.expires_at > now()`,
    [hashToken(token), web]
  );
  return result.rows[0] || null;
}

export function requireAuth(web) {
  return async (req, res, next) => {
    const user = await currentUser(req, web);
    if (!user) {
      return res.status(401).json({ error: "Belum login" });
    }
    req.user = user;
    next();
  };
}

export const requireAdmin = requireAuth("dashboard");

export { USER_TABLES };
