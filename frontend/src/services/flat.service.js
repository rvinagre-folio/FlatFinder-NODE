import { api } from './api';

export const flatService = {
    getAll: (params) => api.get('/flats', { params }),
    getMine: (params) => api.get('/flats/my-flats', { params }),
    getFavorites: (params) => api.get('/flats/favorites', { params }),
    getById: (id) => api.get(`/flats/${id}`),
    create: (data) => api.post('/flats', data),
    update: (id, data) => api.patch(`/flats/${id}`, data),
    delete: (id) => api.delete(`/flats/${id}`),
    
    uploadImage: (flatId, file, isMain) => {
        const formData = new FormData();
        formData.append('image', file);
        formData.append('isMain', isMain ? 'true' : 'false');
        
        return api.post(`/flats/${flatId}/images`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
    },

    toggleFavorite: (flatId, isFavorite) => {
        return isFavorite 
            ? api.delete(`/flats/${flatId}/favorite`)
            : api.post(`/flats/${flatId}/favorite`);
    }
};