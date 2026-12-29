import pool from "../config/db.js";
import path from "path";

// Apply for a job
export const applyForJob = async (req, res, next) => {
  try {
    const jobId = Number(req.params.jobId);

    if (!Number.isInteger(jobId) || jobId <= 0) {
      return res.status(400).json({ message: "Invalid job ID" });
    }

    const job = await pool.query(
      "SELECT id FROM jobs WHERE id = $1",
      [jobId]
    );

    if (!job.rows.length) {
      return res.status(404).json({ message: "Job not found" });
    }

    const cv = await pool.query(
      "SELECT cv_file FROM users WHERE id = $1",
      [req.user.id]
    );

    if (!cv.rows[0]?.cv_file) {
      return res.status(400).json({
        message: "Please upload your CV before applying",
      });
    }

    const result = await pool.query(
      `INSERT INTO job_applications (job_id, jobseeker_id)
       VALUES ($1, $2)
       ON CONFLICT (job_id, jobseeker_id) DO NOTHING
       RETURNING *`,
      [jobId, req.user.id]
    );

    if (!result.rows.length) {
      return res.status(409).json({
        message: "You have already applied for this job",
      });
    }

    res.status(201).json({
      success: true,
      message: "Application submitted successfully",
      application: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

// Jobseeker's applications
export const getMyApplications = async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT a.id, a.status, a.applied_at,
              j.id AS job_id, j.title, j.company, j.location
       FROM job_applications a
       JOIN jobs j ON j.id = a.job_id
       WHERE a.jobseeker_id = $1
       ORDER BY a.applied_at DESC`,
      [req.user.id]
    );

    res.json({ success: true, applications: result.rows });
  } catch (error) {
    next(error);
  }
};

// Employer's applicants for one job
export const getJobApplicants = async (req, res, next) => {
  try {
    const jobId = Number(req.params.jobId);

    if (!Number.isInteger(jobId) || jobId <= 0) {
      return res.status(400).json({ message: "Invalid job ID" });
    }

    const job = await pool.query(
      "SELECT id, title FROM jobs WHERE id = $1 AND created_by = $2",
      [jobId, req.user.id]
    );

    if (!job.rows.length) {
      return res.status(404).json({
        message: "Job not found or access denied",
      });
    }

    const result = await pool.query(
      `SELECT a.id, a.status, a.applied_at,
              u.id AS user_id, u.name, u.email,
              u.profile_picture, (u.cv_file IS NOT NULL) AS has_cv
       FROM job_applications a
       JOIN users u ON u.id = a.jobseeker_id
       WHERE a.job_id = $1
       ORDER BY a.applied_at DESC`,
      [jobId]
    );

    res.json({
      success: true,
      job: job.rows[0],
      applicants: result.rows,
    });
  } catch (error) {
    next(error);
  }
};

// Employer can view applicant's CV
export const viewApplicantCV = async (req, res, next) => {
  try {
    const applicationId = Number(req.params.applicationId);

    if (!Number.isInteger(applicationId) || applicationId <= 0) {
      return res.status(400).json({ message: "Invalid application ID" });
    }

    const result = await pool.query(
      `SELECT u.cv_file
       FROM job_applications a
       JOIN jobs j ON j.id = a.job_id
       JOIN users u ON u.id = a.jobseeker_id
       WHERE a.id = $1 AND j.created_by = $2`,
      [applicationId, req.user.id]
    );

    if (!result.rows.length || !result.rows[0].cv_file) {
      return res.status(404).json({ message: "CV not found" });
    }

    const filename = path.basename(result.rows[0].cv_file);
    const filePath = path.resolve("src/uploads/cvs", filename);

    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", "inline");

    res.sendFile(filePath);
  } catch (error) {
    next(error);
  }
};

// Employer views applicant's certificates and achievements
export const getApplicantDocuments = async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT d.id, d.title, d.document_type
       FROM user_documents d
       JOIN job_applications a ON a.jobseeker_id = d.user_id
       JOIN jobs j ON j.id = a.job_id
       WHERE a.id = $1 AND j.created_by = $2
       ORDER BY d.created_at DESC`,
      [req.params.applicationId, req.user.id]
    );

    res.json({ success: true, documents: result.rows });
  } catch (error) {
    next(error);
  }
};

// Employer views a private applicant document
export const viewApplicantDocument = async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT d.file_path
       FROM user_documents d
       JOIN job_applications a ON a.jobseeker_id = d.user_id
       JOIN jobs j ON j.id = a.job_id
       WHERE a.id = $1 AND d.id = $2 AND j.created_by = $3`,
      [
        req.params.applicationId,
        req.params.documentId,
        req.user.id,
      ]
    );

    if (!result.rows.length) {
      return res.status(404).json({ message: "Document not found" });
    }

    const filename = path.basename(result.rows[0].file_path);
    const filePath = path.resolve("src/uploads/documents", filename);

    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");

    res.sendFile(filePath);
  } catch (error) {
    next(error);
  }
};

// Employer updates application status
export const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!["Pending", "Shortlisted", "Accepted", "Rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const result = await pool.query(
      `UPDATE job_applications a
       SET status = $1
       FROM jobs j
       WHERE a.job_id = j.id
         AND a.id = $2
         AND j.created_by = $3
       RETURNING a.id, a.status`,
      [status, req.params.applicationId, req.user.id]
    );

    if (!result.rows.length) {
      return res.status(404).json({ message: "Application not found" });
    }

    res.json({ success: true, application: result.rows[0] });
  } catch (error) {
    next(error);
  }
};
// Get all candidates who applied to the logged-in employer's jobs
export const getEmployerCandidates = async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT
        a.id,
        a.status,
        a.applied_at,
        a.job_id,
        j.title AS job_title,
        j.company,
        u.id AS user_id,
        u.name,
        u.email,
        u.profile_picture,
        (u.cv_file IS NOT NULL) AS has_cv
       FROM job_applications a
       JOIN jobs j ON j.id = a.job_id
       JOIN users u ON u.id = a.jobseeker_id
       WHERE j.created_by = $1
       ORDER BY a.applied_at DESC`,
      [req.user.id]
    );

    res.status(200).json({
      success: true,
      candidates: result.rows,
    });
  } catch (error) {
    next(error);
  }
};