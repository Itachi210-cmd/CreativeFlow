import apiClient from './client.js';

export async function getUsersByRoleApi(role) {
  const params = role ? { role } : {};
  const { data } = await apiClient.get('/users', { params });
  return data.users;
}
