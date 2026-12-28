import * as Job from "../models/jobModel.js";

const fail = (res, status, message) =>
  res.status(status).json({ success: false, message });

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

const clean = (body = {}) =>
  Object.fromEntries(
    fields.map((key) => [
      key,
      String(body[key] ?? "").trim(),
    ])
  );

const validate = (job) => {
  const required = [
    "title",
    "company",
    "location",
    "description",
    "job_type",
    "working_hours",
    "experience",
    "qualification",
    "required_skills",
  ];

  if (required.some((key) => !job[key])) {
    return "Please complete all required job details.";
  }

  if (
    [job.title, job.company, job.location].some(
      (value) => value.length > 150
    ) ||
    job.salary.length > 100 ||
    job.job_type.length > 50 ||
    job.working_hours.length > 100 ||
    job.experience.length > 150
  ) {
    return "One or more fields are too long.";
  }

  return "";
};

const loadJob = async (req, res, mustOwn) => {
  const id = Number(req.params.id);

  const job =
    Number.isInteger(id) && id > 0
      ? await Job.findById(id)
      : null;

  if (!job) {
    fail(res, 404, "Job not found");
    return null;
  }

  if (
    mustOwn &&
    req.user.role !== "admin" &&
    Number(job.created_by) !== Number(req.user.id)
  ) {
    fail(res, 403, "You can only change your own jobs");
    return null;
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

    res.status(201).json(
      await Job.create(data, req.user.id)
    );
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

    res.json({
      success: true,
      message: "Job deleted",
    });
  } catch (error) {
    next(error);
  }
};
