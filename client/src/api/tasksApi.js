import apiClient from './client.js';

export async function getTasksApi(params = {}) {
  const { data } = await apiClient.get('/tasks', { params });
  return data.tasks;
}

export async function getTaskByIdApi(taskId) {
  const { data } = await apiClient.get(`/tasks/${taskId}`);
  return data.task;
}

export async function createTaskApi(payload) {
  const { data } = await apiClient.post('/tasks', payload);
  return data.task;
}

export async function updateReferencesApi(taskId, references) {
  const { data } = await apiClient.put(`/tasks/${taskId}/references`, { references });
  return data.task;
}

export async function submitReferencesApi(taskId) {
  const { data } = await apiClient.post(`/tasks/${taskId}/references/submit`);
  return data.task;
}

export async function reviewReferencesApi(taskId, payload) {
  const { data } = await apiClient.post(`/tasks/${taskId}/references/review`, payload);
  return data.task;
}

export async function assignDesignerApi(taskId, designerId) {
  const { data } = await apiClient.post(`/tasks/${taskId}/assign-designer`, { designerId });
  return data.task;
}

export async function submitCreativeApi(taskId, payload) {
  const { data } = await apiClient.post(`/tasks/${taskId}/creative/submit`, payload);
  return data.task;
}

export async function smeReviewCreativeApi(taskId, payload) {
  const { data } = await apiClient.post(`/tasks/${taskId}/creative/sme-review`, payload);
  return data.task;
}

export async function adminReviewCreativeApi(taskId, payload) {
  const { data } = await apiClient.post(`/tasks/${taskId}/creative/admin-review`, payload);
  return data.task;
}
