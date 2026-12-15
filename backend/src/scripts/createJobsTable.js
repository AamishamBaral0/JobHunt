import "dotenv/config";
import pool from "../config/db.js";

try {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS jobs (
      id SERIAL PRIMARY KEY,
      title VARCHAR(150) NOT NULL,
      company VARCHAR(150) NOT NULL,
      location VARCHAR(150) NOT NULL,
      salary VARCHAR(100),
      description TEXT NOT NULL,
      created_by INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `);

  console.log("Jobs table ready");
} catch (error) {
  console.error(error.message);
} finally {
  await pool.end();
}