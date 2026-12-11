import "dotenv/config";
import pool from "../config/db.js";

try {
  await pool.query(
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(20) DEFAULT 'jobseeker'"
  );
  console.log("SUCCESS: role column added to users table");
} catch (err) {
  console.error("ERROR:", err.message);
} finally {
  await pool.end();
}
