
export default function ChatList({ threads, onSelect, selectedId }) {
    return (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
            {threads.map(thread => (
                <div 
                    key={thread.threadId}
                    onClick={() => onSelect(thread.threadId)}
                    style={{
                        padding: '16px',
                        borderBottom: '1px solid #e2e8f0',
                        cursor: 'pointer',
                        backgroundColor: selectedId === thread.threadId ? '#e0f2fe' : 'transparent',
                        transition: 'background-color 0.2s'
                    }}
                    onMouseOver={e => { if (selectedId !== thread.threadId) e.currentTarget.style.backgroundColor = '#f1f5f9'; }}
                    onMouseOut={e => { if (selectedId !== thread.threadId) e.currentTarget.style.backgroundColor = 'transparent'; }}
                >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                        <span style={{ fontWeight: thread.unreadCount > 0 ? 'bold' : '600', color: '#1e293b', fontSize: '1.05rem' }}>
                            {thread.interlocutor.name}
                        </span>
                        {thread.unreadCount > 0 && (
                            <span style={{ background: '#ef4444', color: 'white', borderRadius: '50%', padding: '2px 8px', fontSize: '0.75rem', fontWeight: 'bold' }}>
                                {thread.unreadCount}
                            </span>
                        )}
                    </div>
                    <div style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '6px', fontWeight: '600' }}>
                        {thread.flatTitle}
                    </div>
                    <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontSize: '0.9rem', color: thread.unreadCount > 0 ? '#334155' : '#94a3b8', fontWeight: thread.unreadCount > 0 ? '500' : 'normal' }}>
                        {thread.lastMessage}
                    </div>
                </div>
            ))}
        </div>
    );
}