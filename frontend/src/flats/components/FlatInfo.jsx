
export default function FlatInfo({ flat }) {
    return (
        <div style={{ marginTop: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h1 style={{ margin: 0 }}>{flat.title}</h1>
                <h2 style={{ color: '#0ea5e9', margin: 0 }}>${flat.rentPrice} / month</h2>
            </div>
            
            <p style={{ color: '#64748b', fontSize: '1.1rem' }}>
                📍 {flat.streetName}, {flat.streetNumber} - {flat.city}
            </p>

            <div style={{ display: 'flex', gap: '20px', margin: '20px 0', padding: '15px', background: '#f8f9fa', borderRadius: '8px', flexWrap: 'wrap' }}>
                <span>📐 <b>Area:</b> {flat.areaSize} m²</span>
                <span>🏗️ <b>Year:</b> {flat.yearBuilt}</span>
                {flat.hasAC !== undefined && <span>❄️ <b>AC:</b> {flat.hasAC ? 'Yes' : 'No'}</span>}
                {flat.dateAvailable && <span>📅 <b>Available:</b> {new Date(flat.dateAvailable).toLocaleDateString()}</span>}
            </div>

            <h3>Description</h3>
            <p style={{ lineHeight: '1.6', whiteSpace: 'pre-line', color: '#334155' }}>
                {flat.description}
            </p>
        </div>
    );
}