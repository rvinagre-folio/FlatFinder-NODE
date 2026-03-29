import { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/auth.service';
import { userService } from '../services/user.service';
import { storage } from '../utils/storage';
import { api } from '../services/api';

const initialToken = storage.getToken();
if (initialToken && initialToken !== 'undefined' && initialToken !== 'null') {
    api.defaults.headers.common['Authorization'] = `Bearer ${initialToken}`;
}

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => storage.getUser());
    const [loading, setLoading] = useState(true);

    const clearLocalSession = () => {
        storage.clearAll();
        setUser(null);
        delete api.defaults.headers.common['Authorization'];
    };

    const syncUser = async () => {
        const token = storage.getToken();
        
        if (!token || token === 'undefined' || token === 'null') {
            clearLocalSession(); 
            setLoading(false);
            return;
        }

        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

        try {
            const response = await userService.getProfile();
            const userData = response.data.content?.user || response.data.data?.user || response.data.user;
            
            if (userData) {
                const localUser = storage.getUser();
                
                if (localUser && localUser.id !== userData.id) {
                    console.warn("🚨 Session Anomaly: Non Matching Identities.");
                    await logout(true); 
                    return;
                }

                setUser(userData);
                storage.setUser(userData);
            }
        } catch (error) {
            if (error.response?.status === 403) {
                console.warn("🛡️ Backend returned 403. Keeping session based on local cache.");
            } else if (error.response?.status === 401) {
                clearLocalSession(); 
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        syncUser();
        
        const handleForceLogout = () => logout(true);
        window.addEventListener('auth:logout', handleForceLogout);
        return () => window.removeEventListener('auth:logout', handleForceLogout);
    }, []);

    const login = async (email, password) => {
        const response = await authService.login(email.trim(), password);
        const userData = response.data.content?.user || response.data.data?.user;
        const accessToken = response.data.content?.accessToken || response.data.data?.accessToken;
        
        if (accessToken && userData) {
            storage.setToken(accessToken);
            storage.setUser(userData);
            api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
            setUser(userData);
        } else {
            throw new Error("Server didnt return Access Token or user data.");
        }
    };

    const logout = async (callBackend = true) => {
        if (callBackend) {
            try { await authService.logout(); } catch (error) {}
        }
        clearLocalSession();
        
        if (window.location.pathname !== '/login') {
            window.location.assign('/login');
        }
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};