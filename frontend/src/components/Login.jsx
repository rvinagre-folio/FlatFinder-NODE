import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { login, user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (user) {
            navigate('/flats');
        }
    }, [user, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isSubmitting) return;
        
        setIsSubmitting(true);
        try {
            await login(email, password);
            toast.success('Welcome back!');
            navigate('/flats');
        } catch (error) {
            toast.error('Login failed. Please check your credentials.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '50px' }}>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px', width: '320px', padding: '20px', backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
                <h2 style={{ textAlign: 'center', margin: '0 0 10px 0', color: '#1e293b' }}>Sign In</h2>
                
                <input 
                    type="email" 
                    placeholder="Email" 
                    value={email} 
                    onChange={e => setEmail(e.target.value)} 
                    required 
                    style={{ padding: '10px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                />
                
                <input 
                    type="password" 
                    placeholder="Password" 
                    value={password} 
                    onChange={e => setPassword(e.target.value)} 
                    required 
                    style={{ padding: '10px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                />
                
                <button type="submit" disabled={isSubmitting} style={{ padding: '10px', cursor: isSubmitting ? 'not-allowed' : 'pointer', backgroundColor: isSubmitting ? '#94a3b8' : '#0ea5e9', color: 'white', border: 'none', borderRadius: '4px', fontWeight: 'bold' }}>
                    {isSubmitting ? 'Signing in...' : 'Sign In'}
                </button>
                
                <div style={{ textAlign: 'center', marginTop: '10px', fontSize: '0.9rem' }}>
                    <span style={{ color: '#64748b' }}>Don't have an account? </span>
                    <Link to="/register" style={{ color: '#0ea5e9', fontWeight: 'bold', textDecoration: 'none' }}>Create Account</Link>
                </div>
            </form>
        </div>
    );
}