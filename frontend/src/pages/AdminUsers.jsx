import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { userService } from '../services/user.service';
import Pagination from '../components/Pagination';
import { Skeleton } from '../components/Skeleton';

export default function AdminUsers() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalUsers, setTotalUsers] = useState(0);

    useEffect(() => {
        fetchUsers();
    }, [page]);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const { data } = await userService.getAll(page);
            setUsers(data.content.data || []);
            setTotalPages(data.content.meta.lastPage || 1);
            setTotalUsers(data.content.meta.total || 0);
        } catch (error) {
            toast.error("Error loading users.");
        } finally {
            setLoading(false);
        }
    };

    const handleRoleChange = async (userId, currentRole) => {
        const newRole = currentRole === 'ADMIN' ? 'USER' : 'ADMIN';
        if (!window.confirm(`Are you sure you want to change this user's role to ${newRole}?`)) return;

        try {
            await userService.updateRole(userId, newRole);
            setUsers(prevUsers => prevUsers.map(u => u.id === userId ? { ...u, role: newRole } : u));
            toast.success("User role updated successfully.");
        } catch (error) {
            toast.error("Error changing user privileges.");
        }
    };

    const thStyle = { padding: '14px', textAlign: 'left', borderBottom: '2px solid #e2e8f0', backgroundColor: '#f8fafc', color: '#475569' };
    const tdStyle = { padding: '14px', borderBottom: '1px solid #e2e8f0', color: '#334155' };

    return (
        <div style={{ maxWidth: '1000px', margin: '0 auto', background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2 style={{ margin: 0, color: '#1e293b' }}>User Management</h2>
                <span style={{ background: '#0ea5e9', color: 'white', padding: '5px 12px', borderRadius: '20px', fontSize: '0.9rem', fontWeight: 'bold' }}>
                    Total: {totalUsers}
                </span>
            </div>

            {loading ? (
                <div>
                    {Array.from({ length: 5 }).map((_, i) => (
                        <Skeleton key={i} height="50px" style={{ marginBottom: '10px' }} />
                    ))}
                </div>
            ) : (
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr>
                                <th style={thStyle}>Name</th>
                                <th style={thStyle}>Email</th>
                                <th style={thStyle}>Age</th>
                                <th style={thStyle}>Flats</th>
                                <th style={thStyle}>Role</th>
                                <th style={thStyle}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map(u => {
                                const age = new Date().getFullYear() - new Date(u.birthDate).getFullYear();
                                return (
                                    <tr key={u.id} style={{ transition: 'background-color 0.2s' }} onMouseOver={e => e.currentTarget.style.backgroundColor = '#f8fafc'} onMouseOut={e => e.currentTarget.style.backgroundColor = 'transparent'}>
                                        <td style={tdStyle}>{u.firstName} {u.lastName}</td>
                                        <td style={tdStyle}>{u.email}</td>
                                        <td style={tdStyle}>{age} years</td>
                                        <td style={tdStyle}><span style={{ fontWeight: 'bold', color: u.flatCount > 0 ? '#10b981' : '#94a3b8' }}>{u.flatCount}</span></td>
                                        <td style={tdStyle}>
                                            <span style={{ padding: '4px 8px', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 'bold', backgroundColor: u.role === 'ADMIN' ? '#ef4444' : '#0ea5e9', color: 'white' }}>
                                                {u.role}
                                            </span>
                                        </td>
                                        <td style={tdStyle}>
                                            <button onClick={() => handleRoleChange(u.id, u.role)} style={{ padding: '6px 12px', cursor: 'pointer', border: '1px solid #cbd5e1', borderRadius: '4px', background: 'white', color: '#475569', fontWeight: 'bold' }}>
                                                Change to {u.role === 'ADMIN' ? 'USER' : 'ADMIN'}
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
            <Pagination currentPage={page} totalPages={totalPages} onPageChange={(p) => setPage(p)} />
        </div>
    );
}