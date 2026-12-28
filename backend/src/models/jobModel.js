import pool from "../config/db.js";

const fields = [
  "title",
  "company",
  "location",
  "salary",
  "description",
  "job_type",
  "working_hours",
  "experience",
  "qualification",
  "required_skills",
];

const values = (job) => fields.map((field) => job[field] || "");

export const findAll = async () =>
  (
    await pool.query(
      "SELECT * FROM jobs ORDER BY created_at DESC"
    )
  ).rows;

export const findByCreator = async (userId) =>
  (
    await pool.query(
      `SELECT * FROM jobs
       WHERE created_by = $1
       ORDER BY created_at DESC`,
      [userId]
    )
  ).rows;

export const findById = async (id) =>
  (
    await pool.query(
      "SELECT * FROM jobs WHERE id = $1",
      [id]
    )
  ).rows[0];

export const create = async (job, userId) => {
  const result = await pool.query(
    `INSERT INTO jobs (
      title, company, location, salary, description,
      job_type, working_hours, experience,
      qualification, required_skills, created_by
    )
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
    RETURNING *`,
    [...values(job), userId]
  );

  return result.rows[0];
};

export const update = async (id, job) => {
  const result = await pool.query(
    `UPDATE jobs SET
      title = $1,
      company = $2,
      location = $3,
      salary = $4,
      description = $5,
      job_type = $6,
      working_hours = $7,
      experience = $8,
      qualification = $9,
      required_skills = $10
    WHERE id = $11
    RETURNING *`,
    [...values(job), id]
  );

  return result.rows[0];
};

export const remove = (id) =>
  pool.query("DELETE FROM jobs WHERE id = $1", [id]);