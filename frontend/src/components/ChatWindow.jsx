import { useState, useEffect, useRef, useLayoutEffect } from 'react';
import toast from 'react-hot-toast';
import { messageService } from '../services/message.service';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

export default function ChatWindow({ threadId }) {
    const { user } = useAuth();
    const socket = useSocket();
    
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [isSending, setIsSending] = useState(false);
    
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    
    const messagesEndRef = useRef(null);
    const scrollContainerRef = useRef(null);
    const previousScrollHeightRef = useRef(0);
    const isFirstLoadRef = useRef(true);

    useEffect(() => {
        setMessages([]);
        setPage(1);
        setHasMore(true);
        isFirstLoadRef.current = true;
        
        if (threadId) {
            fetchMessages(1, true);
        }
    }, [threadId]);

    const fetchMessages = async (pageNum, isReset = false) => {
        try {
            if (!isReset) setIsLoadingMore(true);
            
            if (scrollContainerRef.current) {
                previousScrollHeightRef.current = scrollContainerRef.current.scrollHeight;
            }

            const { data } = await messageService.getMessages(threadId, pageNum);
            
            const incomingMessages = data.data;
            const meta = data.meta;

            const chronoMsgs = [...incomingMessages].reverse(); 

            if (isReset) {
                setMessages(chronoMsgs);
                setTimeout(scrollToBottom, 50); 
            } else {
                setMessages(prev => [...chronoMsgs, ...prev]);
            }

            setHasMore(pageNum < meta.lastPage);
            setPage(pageNum);

        } catch (error) {
            toast.error("Failed to load messages.");
        } finally {
            setIsLoadingMore(false);
        }
    };

    useLayoutEffect(() => {
        if (!isLoadingMore && !isFirstLoadRef.current && scrollContainerRef.current) {
            const newScrollHeight = scrollContainerRef.current.scrollHeight;
            const diff = newScrollHeight - previousScrollHeightRef.current;
            scrollContainerRef.current.scrollTop = diff;
        }
        
        if (messages.length > 0) {
            isFirstLoadRef.current = false;
        }
    }, [messages, isLoadingMore]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const handleScroll = (e) => {
        const { scrollTop } = e.target;
        if (scrollTop === 0 && hasMore && !isLoadingMore) {
            fetchMessages(page + 1);
        }
    };

    useEffect(() => {
        if (!socket) return;
        
        const handleNewMessage = (payload) => {
            if (payload.threadId === threadId) {
                const incomingMsg = payload.message;

                setMessages(prev => {
                    if (prev.some(m => m.id === incomingMsg.id)) return prev;
                    
                    if (incomingMsg.senderId !== user.id) {
                        messageService.markAsRead(threadId).catch(() => {});
                    }
                    return [...prev, incomingMsg];
                });

                setTimeout(scrollToBottom, 100);
            }
        };

        socket.on('NEW_MESSAGE', handleNewMessage);
        return () => socket.off('NEW_MESSAGE', handleNewMessage);
    }, [socket, threadId, user.id]);

    const sendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || isSending) return;

        setIsSending(true);
        try {
            const { data } = await messageService.reply(threadId, newMessage);
            const sentMsg = data.content.message;
            
            setMessages(prev => [...prev, sentMsg]);
            setNewMessage('');
            setTimeout(scrollToBottom, 50);
        } catch (error) {
            toast.error('Failed to send message.');
        } finally {
            setIsSending(false);
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <div 
                ref={scrollContainerRef}
                onScroll={handleScroll}
                style={{ flex: 1, padding: '20px', overflowY: 'auto', backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column' }}
            >
                {isLoadingMore && (
                    <div style={{ textAlign: 'center', padding: '10px', color: '#64748b', fontSize: '0.85rem', fontWeight: '500' }}>
                        Loading older messages...
                    </div>
                )}
                
                {!hasMore && messages.length > 0 && (
                    <div style={{ textAlign: 'center', padding: '20px 0', color: '#94a3b8', fontSize: '0.85rem', fontWeight: '500' }}>
                        Beginning of conversation
                    </div>
                )}

                {messages.map((msg, index) => {
                    const isMe = msg.senderId === user.id;
                    return (
                        <div key={`${msg.id}-${index}`} style={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start', marginBottom: '12px' }}>
                            <div style={{
                                backgroundColor: isMe ? '#0ea5e9' : '#ffffff',
                                color: isMe ? 'white' : '#334155',
                                padding: '10px 14px',
                                borderRadius: '16px',
                                borderBottomRightRadius: isMe ? '4px' : '16px',
                                borderBottomLeftRadius: !isMe ? '4px' : '16px',
                                maxWidth: '75%',
                                boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                                border: isMe ? 'none' : '1px solid #e2e8f0',
                                wordBreak: 'break-word',
                                fontSize: '0.95rem',
                                lineHeight: '1.4'
                            }}>
                                {msg.content}
                                <div style={{ fontSize: '0.7rem', textAlign: 'right', marginTop: '6px', color: isMe ? '#e0f2fe' : '#94a3b8', fontWeight: '500' }}>
                                    {new Date(msg.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                </div>
                            </div>
                        </div>
                    );
                })}
                <div ref={messagesEndRef} />
            </div>

            <form onSubmit={sendMessage} style={{ padding: '16px', borderTop: '1px solid #e2e8f0', display: 'flex', backgroundColor: '#ffffff', alignItems: 'center' }}>
                <input 
                    style={{ flex: 1, padding: '12px 16px', borderRadius: '24px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '0.95rem', backgroundColor: '#f8fafc' }}
                    value={newMessage}
                    onChange={e => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    disabled={isSending}
                />
                <button 
                    type="submit" 
                    style={{ 
                        marginLeft: '12px', padding: '12px 24px', 
                        backgroundColor: isSending ? '#94a3b8' : '#0ea5e9', 
                        color: 'white', border: 'none', borderRadius: '24px', 
                        cursor: isSending ? 'not-allowed' : 'pointer',
                        fontWeight: 'bold', fontSize: '0.95rem',
                        transition: 'background-color 0.2s'
                    }}
                    disabled={isSending}
                >
                    {isSending ? 'Sending...' : 'Send'}
                </button>
            </form>
        </div>
    );
}