import { useNavigate } from 'react-router-dom';

export default function NotFound() {
    const navigate = useNavigate();

    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', textAlign: 'center', backgroundColor: '#f8f9fa' }}>
            <h1 style={{ fontSize: '6rem', margin: '0', color: '#333' }}>404</h1>
            <h2 style={{ fontSize: '2rem', margin: '10px 0 20px 0', color: '#555' }}>Page Not Found</h2>
            <p style={{ color: '#777', marginBottom: '30px', fontSize: '1.1rem' }}>
                The page you are looking for doesn't exist or has been moved.
            </p>
            <button
                onClick={() => navigate('/flats')}
                style={{ padding: '12px 24px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '1rem', fontWeight: 'bold' }}
            >
                Return to Homepage
            </button>
        </div>
    );
}