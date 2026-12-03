import pg from "pg";

const { Pool } = pg;

const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL ||
    "postgres://portal:portal@localhost:5432/portal_developer",
});

export const query = (text, params) => pool.query(text, params);

export default pool;
