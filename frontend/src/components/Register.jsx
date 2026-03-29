import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../services/auth.service';
import toast from 'react-hot-toast';

export default function Register() {
    const [formData, setFormData] = useState({
        firstName: '', lastName: '', email: '', password: '', birthDate: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { login, user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (user) {
            navigate('/flats');
        }
    }, [user, navigate]);

    const handleChange = (e) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isSubmitting) return;

        setIsSubmitting(true);
        try {
            const payload = {
                ...formData,
                email: formData.email.trim()
            };

            await authService.register(payload);
            await login(payload.email, payload.password);
            
            toast.success('Account created successfully!');
            navigate('/flats');
        } catch (error) {
            const errorMsg = error.response?.data?.message || 'Registration failed.';
            toast.error(errorMsg);
        } finally {
            setIsSubmitting(false);
        }
    };

    const inputStyle = { padding: '10px', borderRadius: '4px', border: '1px solid #cbd5e1' };

    return (
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '50px' }}>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px', width: '320px', padding: '20px', backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
                <h2 style={{ textAlign: 'center', margin: '0 0 10px 0', color: '#1e293b' }}>Create Account</h2>

                <input type="text" name="firstName" placeholder="First Name" value={formData.firstName} onChange={handleChange} required style={inputStyle} />
                <input type="text" name="lastName" placeholder="Last Name" value={formData.lastName} onChange={handleChange} required style={inputStyle} />
                <input type="email" name="email" placeholder="Email" value={formData.email} onChange={handleChange} required style={inputStyle} />
                <input type="password" name="password" placeholder="Password" value={formData.password} onChange={handleChange} required minLength={6} style={inputStyle} />
                <input type="date" name="birthDate" value={formData.birthDate} onChange={handleChange} required style={inputStyle} />

                <button type="submit" disabled={isSubmitting} style={{ padding: '10px', cursor: isSubmitting ? 'not-allowed' : 'pointer', backgroundColor: isSubmitting ? '#94a3b8' : '#0ea5e9', color: 'white', border: 'none', borderRadius: '4px', fontWeight: 'bold' }}>
                    {isSubmitting ? 'Registering...' : 'Register'}
                </button>

                <div style={{ textAlign: 'center', marginTop: '10px', fontSize: '0.9rem' }}>
                    <span style={{ color: '#64748b' }}>Already have an account? </span>
                    <Link to="/login" style={{ color: '#0ea5e9', fontWeight: 'bold', textDecoration: 'none' }}>Sign In</Link>
                </div>
            </form>
        </div>
    );
}