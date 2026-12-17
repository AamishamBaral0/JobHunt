import pool from "../config/db.js";

const values = (j) => [j.title, j.company, j.location, j.salary, j.description];

export const findAll = async () =>
  (await pool.query("SELECT * FROM jobs ORDER BY created_at DESC")).rows;

export const findByCreator = async (userId) =>
  (await pool.query(
    "SELECT * FROM jobs WHERE created_by = $1 ORDER BY created_at DESC",
    [userId]
  )).rows;

export const findById = async (id) =>
  (await pool.query("SELECT * FROM jobs WHERE id = $1", [id])).rows[0];

export const create = async (job, userId) =>
  (await pool.query(
    `INSERT INTO jobs (title, company, location, salary, description, created_by)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [...values(job), userId]
  )).rows[0];


export const update = async (id, job) =>
  (await pool.query(
    `UPDATE jobs SET title = $1, company = $2, location = $3, salary = $4, description = $5
     WHERE id = $6 RETURNING *`,
    [...values(job), id]
  )).rows[0];

export const remove = (id) => pool.query("DELETE FROM jobs WHERE id = $1", [id]);