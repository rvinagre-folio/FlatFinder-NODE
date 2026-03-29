import { useState } from 'react';

export default function ContactOwnerForm({ onSend, onCancel, isSending }) {
    const [messageContent, setMessageContent] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        const content = messageContent.trim();
        if (content) {
            onSend(content);
        }
    };

    return (
        <div style={{ marginTop: '20px', padding: '20px', background: '#f0f9ff', borderRadius: '8px', border: '1px solid #bae6fd' }}>
            <h4 style={{ marginTop: 0, color: '#0369a1' }}>New Message</h4>
            <form onSubmit={handleSubmit}>
                <textarea 
                    style={{ 
                        width: '100%', 
                        padding: '12px', 
                        marginBottom: '10px', 
                        boxSizing: 'border-box',
                        borderRadius: '6px',
                        border: '1px solid #cbd5e1',
                        resize: 'vertical'
                    }}
                    placeholder="Hi, is this flat still available?"
                    value={messageContent}
                    onChange={e => setMessageContent(e.target.value)}
                    required
                    disabled={isSending}
                    rows={4}
                />
                <button 
                    type="submit" 
                    disabled={isSending}
                    style={{ 
                        padding: '10px 24px', 
                        background: isSending ? '#94a3b8' : '#0ea5e9', 
                        color: 'white', 
                        border: 'none', 
                        borderRadius: '6px', 
                        cursor: isSending ? 'not-allowed' : 'pointer',
                        fontWeight: 'bold'
                    }}
                >
                    {isSending ? 'Sending...' : 'Send'}
                </button>
                <button 
                    type="button" 
                    onClick={onCancel} 
                    disabled={isSending}
                    style={{ 
                        marginLeft: '12px', 
                        padding: '10px 24px', 
                        border: '1px solid #cbd5e1', 
                        background: 'white', 
                        cursor: isSending ? 'not-allowed' : 'pointer',
                        borderRadius: '6px',
                        color: '#475569',
                        fontWeight: 'bold'
                    }}
                >
                    Cancel
                </button>
            </form>
        </div>
    );
}