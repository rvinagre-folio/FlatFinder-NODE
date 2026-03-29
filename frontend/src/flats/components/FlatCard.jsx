import { useNavigate } from 'react-router-dom';
import SmartImage from './SmartImage';
import { useAuth } from '../../context/AuthContext';

export default function FlatCard({ flat, isFavorite, onFavoriteToggle }) {
    const navigate = useNavigate();
    const { user } = useAuth();

    const handleFavoriteClick = (e) => {
        e.stopPropagation();
        if (!user) {
            navigate('/login');
            return;
        }

        if (onFavoriteToggle) {
            onFavoriteToggle(flat.id, isFavorite);
        }
    };

    return (
        <div 
            onClick={() => navigate(`/flats/${flat.id}`)}
            style={{
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                overflow: 'hidden',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                backgroundColor: '#ffffff',
                transition: 'box-shadow 0.2s',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
            }}
        >
            <div style={{ height: '220px', width: '100%', position: 'relative' }}>
                <SmartImage 
                    src={flat.mainImage} 
                    alt={flat.title} 
                />
                
                <button
                    onClick={handleFavoriteClick}
                    style={{
                        position: 'absolute',
                        top: '12px',
                        right: '12px',
                        background: 'rgba(255, 255, 255, 0.95)',
                        border: 'none',
                        borderRadius: '50%',
                        width: '38px',
                        height: '38px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        fontSize: '22px',
                        color: isFavorite ? '#ef4444' : '#94a3b8',
                        boxShadow: '0 2px 5px rgba(0,0,0,0.15)',
                        zIndex: 10,
                        transition: 'transform 0.1s'
                    }}
                    onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.9)'}
                    onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                >
                    {isFavorite ? '♥' : '♡'}
                </button>
            </div>
            
            <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#1e293b', fontWeight: 'bold', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {flat.title}
                    </h3>
                    <span style={{ fontWeight: 'bold', color: '#0ea5e9', fontSize: '1.2rem', marginLeft: '10px' }}>
                        ${flat.rentPrice}
                    </span>
                </div>
                
                <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {flat.city} • {flat.streetName} {flat.streetNumber}
                </p>
                
                <div style={{ display: 'flex', gap: '15px', marginTop: '10px', fontSize: '0.9rem', color: '#475569', borderTop: '1px solid #f1f5f9', paddingTop: '10px' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>📐 {flat.areaSize} m²</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>❄️ {flat.hasAC ? 'Yes' : 'No'}</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>🏗️ {flat.yearBuilt}</span>
                </div>
            </div>
        </div>
    );
}