import { useEffect, useState, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { messageService } from '../services/message.service';
import ChatList from '../components/ChatList';
import ChatWindow from '../components/ChatWindow';
import { Skeleton } from '../components/Skeleton';

export default function Dashboard() {
    const { user } = useAuth();
    const socket = useSocket();
    const queryClient = useQueryClient();
    
    const [selectedThreadId, setSelectedThreadId] = useState(null);
    const selectedThreadRef = useRef(null);
    const dashboardProcessedIds = useRef(new Set());

    const [liveThreads, setLiveThreads] = useState([]);

    useEffect(() => {
        selectedThreadRef.current = selectedThreadId;
    }, [selectedThreadId]);

    const { data: threadsData, isLoading } = useQuery({
        queryKey: ['threads'],
        queryFn: async () => {
            const { data } = await messageService.getThreads();
            return data.data || [];
        }
    });

    useEffect(() => {
        if (threadsData) {
            setLiveThreads(threadsData);
        }
    }, [threadsData]);

    useEffect(() => {
        if (!socket) return;

        const handleNewMessage = (payload) => {
            const msgId = payload.message.id;
            const serverCount = payload.unreadCount;

            if (dashboardProcessedIds.current.has(msgId)) return;
            dashboardProcessedIds.current.add(msgId);
            setTimeout(() => dashboardProcessedIds.current.delete(msgId), 2000);

            setLiveThreads(prevThreads => {
                const targetThread = prevThreads.find(t => t.threadId === payload.threadId);
                const otherThreads = prevThreads.filter(t => t.threadId !== payload.threadId);

                if (!targetThread) {
                    queryClient.invalidateQueries(['threads']);
                    return prevThreads;
                }

                const isCurrentlyOpen = (payload.threadId === selectedThreadRef.current);
                const realCount = isCurrentlyOpen ? 0 : serverCount;

                const updatedThread = {
                    ...targetThread,
                    lastMessage: payload.message.content,
                    lastMessageAt: payload.message.createdAt,
                    unreadCount: realCount 
                };

                return [updatedThread, ...otherThreads];
            });
        };

        socket.on('NEW_MESSAGE', handleNewMessage);
        return () => socket.off('NEW_MESSAGE', handleNewMessage);
    }, [socket, queryClient]);

    const handleSelectThread = (threadId) => {
        setSelectedThreadId(threadId);
        setLiveThreads(prev => prev.map(t => 
            t.threadId === threadId ? { ...t, unreadCount: 0 } : t
        ));
    };

    const containerStyle = { 
        display: 'flex', 
        height: 'calc(100vh - 70px)',
        flexDirection: 'column',
        backgroundColor: 'white'
    };

    return (
        <div style={containerStyle}>
            {isLoading ? (
                <div style={{ padding: '30px' }}>
                    <Skeleton height="70px" style={{ marginBottom: '15px' }} />
                    <Skeleton height="70px" style={{ marginBottom: '15px' }} />
                    <Skeleton height="70px" />
                </div>
            ) : (
                <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
                    <div style={{ width: '320px', borderRight: '1px solid #e2e8f0', overflowY: 'auto', backgroundColor: '#f8fafc' }}>
                        {liveThreads.length === 0 ? (
                            <div style={{ padding: '40px 20px', color: '#64748b', textAlign: 'center', fontWeight: '500' }}>
                                No active conversations.
                            </div>
                        ) : (
                            <ChatList 
                                threads={liveThreads} 
                                onSelect={handleSelectThread} 
                                selectedId={selectedThreadId} 
                            />
                        )}
                    </div>

                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: '#ffffff' }}>
                        {selectedThreadId ? (
                            <ChatWindow threadId={selectedThreadId} />
                        ) : (
                            <div style={{ padding: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#94a3b8', fontSize: '1.1rem', fontWeight: '500' }}>
                                ⬅️ Select a conversation to start reading
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}