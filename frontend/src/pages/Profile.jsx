import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/user.service';
import { Skeleton } from '../components/Skeleton';

export default function Profile() {
    const { user, loading: authLoading } = useAuth();
    const [savingProfile, setSavingProfile] = useState(false);
    const [savingPassword, setSavingPassword] = useState(false);
    
    const [formData, setFormData] = useState({ firstName: '', lastName: '', email: '', birthDate: '' });
    const [pwdData, setPwdData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });

    useEffect(() => {
        if (user) {
            const dateStr = user.birthDate ? new Date(user.birthDate).toISOString().split('T')[0] : '';
            setFormData({
                firstName: user.firstName || '',
                lastName: user.lastName || '',
                email: user.email || '',
                birthDate: dateStr
            });
        }
    }, [user]);

    const handleProfileChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
    const handlePwdChange = (e) => setPwdData({ ...pwdData, [e.target.name]: e.target.value });

    const handleProfileSubmit = async (e) => {
        e.preventDefault();
        setSavingProfile(true);
        try {
            await userService.updateProfile({
                firstName: formData.firstName,
                lastName: formData.lastName,
                birthDate: formData.birthDate ? new Date(formData.birthDate).toISOString() : undefined
            });
            toast.success("Profile updated successfully!");
        } catch (error) {
            toast.error("Error updating profile.");
        } finally {
            setSavingProfile(false);
        }
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        if (pwdData.newPassword.length < 6) return toast.error("The new password must be at least 6 characters long.");
        if (pwdData.newPassword !== pwdData.confirmPassword) return toast.error("The new passwords do not match.");

        setSavingPassword(true);
        try {
            await userService.changePassword({ currentPassword: pwdData.currentPassword, newPassword: pwdData.newPassword });
            toast.success("Password securely updated!");
            setPwdData({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } catch (error) {
            toast.error(error.response?.data?.message || "Error changing password.");
        } finally {
            setSavingPassword(false);
        }
    };

    const sectionStyle = { background: 'white', padding: '30px', borderRadius: '8px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)', marginBottom: '30px' };
    const inputStyle = { width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #cbd5e1', marginBottom: '15px', boxSizing: 'border-box' };

    if (authLoading) {
        return (
            <div style={{ maxWidth: '600px', margin: '40px auto' }}>
                <div style={sectionStyle}>
                    <Skeleton height="32px" width="40%" style={{ marginBottom: '20px' }} />
                    <Skeleton height="40px" style={{ marginBottom: '15px' }} />
                    <Skeleton height="40px" style={{ marginBottom: '15px' }} />
                    <Skeleton height="40px" style={{ marginBottom: '15px' }} />
                </div>
            </div>
        );
    }

    return (
        <div style={{ maxWidth: '600px', margin: '40px auto' }}>
            <div style={sectionStyle}>
                <h2 style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '10px', marginTop: 0, color: '#1e293b' }}>My Profile</h2>
                <form onSubmit={handleProfileSubmit} style={{ marginTop: '20px' }}>
                    <div style={{ display: 'flex', gap: '15px' }}>
                        <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px', color: '#475569' }}>First Name</label>
                            <input name="firstName" value={formData.firstName} onChange={handleProfileChange} required style={inputStyle} />
                        </div>
                        <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px', color: '#475569' }}>Last Name</label>
                            <input name="lastName" value={formData.lastName} onChange={handleProfileChange} required style={inputStyle} />
                        </div>
                    </div>
                    <div>
                        <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px', color: '#475569' }}>Email <small>(Not editable)</small></label>
                        <input name="email" value={formData.email} disabled style={{ ...inputStyle, backgroundColor: '#f1f5f9', color: '#94a3b8' }} />
                    </div>
                    <div>
                        <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px', color: '#475569' }}>Birth Date</label>
                        <input type="date" name="birthDate" value={formData.birthDate} onChange={handleProfileChange} required style={inputStyle} />
                    </div>
                    <button type="submit" disabled={savingProfile} style={{ padding: '12px 20px', background: savingProfile ? '#94a3b8' : '#0ea5e9', color: 'white', border: 'none', borderRadius: '4px', cursor: savingProfile ? 'not-allowed' : 'pointer', fontWeight: 'bold', width: '100%', marginTop: '10px' }}>
                        {savingProfile ? 'Saving...' : 'Save Personal Data'}
                    </button>
                </form>
            </div>

            <div style={sectionStyle}>
                <h2 style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '10px', marginTop: 0, color: '#ef4444' }}>Security</h2>
                <form onSubmit={handlePasswordSubmit} style={{ marginTop: '20px' }}>
                    <div>
                        <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px', color: '#475569' }}>Current Password</label>
                        <input type="password" name="currentPassword" value={pwdData.currentPassword} onChange={handlePwdChange} required style={inputStyle} placeholder="Enter your current password..." />
                    </div>
                    <div style={{ display: 'flex', gap: '15px' }}>
                        <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px', color: '#475569' }}>New Password</label>
                            <input type="password" name="newPassword" value={pwdData.newPassword} onChange={handlePwdChange} required style={inputStyle} placeholder="Minimum 6 characters" />
                        </div>
                        <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px', color: '#475569' }}>Confirm Password</label>
                            <input type="password" name="confirmPassword" value={pwdData.confirmPassword} onChange={handlePwdChange} required style={inputStyle} placeholder="Repeat new password" />
                        </div>
                    </div>
                    <button type="submit" disabled={savingPassword} style={{ padding: '12px 20px', background: savingPassword ? '#fca5a5' : '#ef4444', color: 'white', border: 'none', borderRadius: '4px', cursor: savingPassword ? 'not-allowed' : 'pointer', fontWeight: 'bold', width: '100%', marginTop: '10px' }}>
                        {savingPassword ? 'Updating...' : 'Change Password'}
                    </button>
                </form>
            </div>
        </div>
    );
}