import { api } from './api';

export const userService = {
    getProfile: () => api.get('/users/me'),
    updateProfile: (data) => api.patch('/users/me', data),
    changePassword: (data) => api.patch('/users/me/password', data),
    getAll: (page = 1) => api.get(`/users?page=${page}`),
    updateRole: (userId, role) => api.patch(`/users/${userId}`, { role })
};