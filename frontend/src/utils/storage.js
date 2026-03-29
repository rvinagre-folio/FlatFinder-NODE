const TOKEN_KEY = 'accessToken';

export const storage = {
    getToken: () => localStorage.getItem('accessToken'),
    setToken: (token) => localStorage.setItem('accessToken', token),
    
    getUser: () => {
        try {
            const userStr = localStorage.getItem('userData');
            return userStr ? JSON.parse(userStr) : null;
        } catch {
            return null;
        }
    },
    setUser: (user) => localStorage.setItem('userData', JSON.stringify(user)),
    
    clearAll: () => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('userData');
    }
};