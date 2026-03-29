import { createContext, useContext, useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import { storage } from '../utils/storage';

const SocketContext = createContext();

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
    const [socket, setSocket] = useState(null);
    const { user } = useAuth();
    const isConnecting = useRef(false);

    useEffect(() => {
        let newSocket;

        if (user && !isConnecting.current) {
            isConnecting.current = true;
            const token = storage.getToken();
            const socketURL = import.meta.env.VITE_SOCKET_URL;

            if (!socketURL) {
                throw new Error("FATAL: VITE_SOCKET_URL environment variable is missing.");
            }
            
            newSocket = io(socketURL, {
                auth: { token },
                transports: ['websocket'],
            });

            setSocket(newSocket);
            
            newSocket.on('connect', () => {
                isConnecting.current = false;
            });
        }

        return () => {
            if (newSocket) {
                newSocket.disconnect();
                isConnecting.current = false;
            }
        };
    }, [user?.id]);

    return (
        <SocketContext.Provider value={socket}>
            {children}
        </SocketContext.Provider>
    );
};