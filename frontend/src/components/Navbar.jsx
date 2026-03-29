import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';

export default function Navbar() {
    const { user, logout } = useAuth();
    const { unreadCount, markAsRead } = useNotifications();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
    };

    const handleMessagesClick = () => {
        markAsRead();
        navigate('/messages');
    };

    const linkStyle = { textDecoration: 'none', color: '#334155', fontWeight: '600', transition: 'color 0.2s' };
    const btnStyle = { padding: '8px 16px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', border: 'none', transition: 'background-color 0.2s' };

    return (
        <nav style={{ display: 'flex', justifyContent: 'space-between', padding: '15px 30px', backgroundColor: '#ffffff', borderBottom: '1px solid #e2e8f0', alignItems: 'center', position: 'sticky', top: 0, zIndex: 100 }}>
            <div style={{ fontWeight: 'bold', fontSize: '1.5rem', cursor: 'pointer', color: '#0ea5e9', display: 'flex', alignItems: 'center', gap: '8px' }} onClick={() => navigate('/flats')}>
                🏢 FlatFinder
            </div>
            
            <div style={{ display: 'flex', gap: '24px', alignItems: 'center' }}>
                <Link to="/flats" style={linkStyle}>Explore</Link>
                
                {user ? (
                    <>
                        <Link to="/favorites" style={linkStyle}>Favorites</Link>
                        <Link to="/my-flats" style={linkStyle}>My Flats</Link>
                        
                        <div onClick={handleMessagesClick} style={{ ...linkStyle, cursor: 'pointer', position: 'relative' }}>
                            Messages
                            {unreadCount > 0 && (
                                <span style={{ position: 'absolute', top: '-8px', right: '-15px', backgroundColor: '#ef4444', color: 'white', borderRadius: '50%', padding: '2px 6px', fontSize: '0.75rem', fontWeight: 'bold' }}>
                                    {unreadCount}
                                </span>
                            )}
                        </div>

                        <Link to="/profile" style={linkStyle}>Profile</Link>
                        
                        {user.role === 'ADMIN' && (
                            <Link to="/admin/users" style={{ ...linkStyle, color: '#8b5cf6' }}>Admin</Link>
                        )}

                        <div style={{ width: '1px', height: '24px', backgroundColor: '#e2e8f0', margin: '0 8px' }}></div>

                        <Link to="/flats/new" style={{ ...btnStyle, backgroundColor: '#10b981', color: 'white', textDecoration: 'none' }}>
                            + Add Flat
                        </Link>

                        <button onClick={handleLogout} style={{ ...btnStyle, backgroundColor: '#f1f5f9', color: '#475569' }}>
                            Logout
                        </button>
                    </>
                ) : (
                    <>
                        <div style={{ width: '1px', height: '24px', backgroundColor: '#e2e8f0', margin: '0 8px' }}></div>
                        <Link to="/login" style={linkStyle}>Sign In</Link>
                        <Link to="/register" style={{ ...btnStyle, backgroundColor: '#0ea5e9', color: 'white', textDecoration: 'none' }}>
                            Register
                        </Link>
                    </>
                )}
            </div>
        </nav>
    );
}