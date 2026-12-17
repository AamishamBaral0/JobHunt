import * as Job from "../models/jobModel.js";

const fail = (res, status, message) => res.status(status).json({ success: false, message });

const clean = (body = {}) =>
  Object.fromEntries(
    ["title", "company", "location", "salary", "description"].map((key) => [
      key,
      String(body[key] ?? "").trim(),
    ])
  );

const validate = (job) => {
  if (!job.title || !job.company || !job.location || !job.description) {
    return "Title, company, location and description are required";
  }

  if ([job.title, job.company, job.location].some((v) => v.length > 150) || job.salary.length > 100) {
    return "One of the fields is too long";
  }
  return "";
};

// Finds the job, and optionally checks that this user may change it
const loadJob = async (req, res, mustOwn) => {
  const id = Number(req.params.id);
  const job = Number.isInteger(id) && id > 0 ? await Job.findById(id) : null;
  if (!job) return fail(res, 404, "Job not found"), null;
  if (mustOwn && req.user.role !== "admin" && job.created_by !== req.user.id) {
    return fail(res, 403, "You can only change your own jobs"), null;
  }
  return job;
};


export const getJobs = async (req, res, next) => {
  try {
    res.json(await Job.findAll());
  } catch (error) {
    next(error);
  }
};

export const getMyJobs = async (req, res, next) => {
  try {
    res.json(await Job.findByCreator(req.user.id));
  } catch (error) {
    next(error);
  }
};

export const getJob = async (req, res, next) => {
  try {
    const job = await loadJob(req, res, false);
    if (job) res.json(job);
  } catch (error) {
    next(error);
  }

};

export const createJob = async (req, res, next) => {
  try {
    const data = clean(req.body);
    const problem = validate(data);
    if (problem) return fail(res, 400, problem);
    res.status(201).json(await Job.create(data, req.user.id));
  } catch (error) {
    next(error);
  }
};

export const updateJob = async (req, res, next) => {
  try {
    const job = await loadJob(req, res, true);

    if (!job) return;
    const data = clean(req.body);
    const problem = validate(data);
    if (problem) return fail(res, 400, problem);
    res.json(await Job.update(job.id, data));
  } catch (error) {
    next(error);
  }
};

export const deleteJob = async (req, res, next) => {
  try {
    const job = await loadJob(req, res, true);
    if (!job) return;
    await Job.remove(job.id);
    res.json({ success: true, message: "Job deleted" });

  } catch (error) {
    next(error);
  }
};