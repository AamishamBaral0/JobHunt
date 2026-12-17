// Assumes client.js default-exports an axios instance with baseURL ".../api"
import client from "./client";

export const getJobs = () => client.get("/jobs").then((r) => r.data);
export const getMyJobs = () => client.get("/jobs/mine").then((r) => r.data);
export const getJob = (id) => client.get(`/jobs/${id}`).then((r) => r.data);
export const createJob = (job) => client.post("/jobs", job).then((r) => r.data);
export const updateJob = (id, job) => client.put(`/jobs/${id}`, job).then((r) => r.data);
export const deleteJob = (id) => client.delete(`/jobs/${id}`).then((r) => r.data);