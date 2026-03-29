import { useState, useEffect } from 'react';
import { useDebounce } from '../../hooks/useDebounce';

export default function FlatsFilter({ currentFilters, onFilterChange }) {
    const [localFilters, setLocalFilters] = useState(currentFilters);
    
    const debouncedFilters = useDebounce(localFilters, 600);

    useEffect(() => {
        if (JSON.stringify(debouncedFilters) !== JSON.stringify(currentFilters)) {
            onFilterChange(debouncedFilters);
        }
    }, [debouncedFilters, currentFilters, onFilterChange]);

    useEffect(() => {
        if (JSON.stringify(currentFilters) !== JSON.stringify(localFilters)) {
            setLocalFilters(currentFilters);
        }
    }, [currentFilters]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setLocalFilters(prev => ({ ...prev, [name]: value }));
    };

    const handleClear = () => {
        setLocalFilters({
            city: '', streetName: '', 
            minPrice: '', maxPrice: '', 
            minArea: '', maxArea: '', 
            sort: 'newest'
        });
    };

    const containerStyle = { backgroundColor: 'white', padding: '25px', borderRadius: '12px', marginBottom: '30px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' };
    const gridStyle = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '25px', alignItems: 'end' };
    const labelStyle = { display: 'block', fontSize: '0.85rem', fontWeight: '600', color: '#475569', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' };
    const inputStyle = { width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.95rem', backgroundColor: '#fff', boxSizing: 'border-box', outline: 'none' };
    const rangeGroupStyle = { display: 'flex', alignItems: 'center', gap: '8px' };
    const btnBaseStyle = { padding: '10px 20px', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '0.95rem', transition: 'background-color 0.2s' };

    return (
        <div style={containerStyle}>
            <div style={{ marginBottom: '20px', fontSize: '1.1rem', fontWeight: 'bold', color: '#1e293b' }}>
                🔍 Filter Flats
            </div>

            <div style={gridStyle}>
                <div>
                    <label style={labelStyle}>City</label>
                    <input name="city" value={localFilters.city} onChange={handleChange} placeholder="Any city" style={inputStyle} />
                </div>
                <div>
                    <label style={labelStyle}>Street / Area</label>
                    <input name="streetName" value={localFilters.streetName} onChange={handleChange} placeholder="Street name..." style={inputStyle} />
                </div>
                <div>
                    <label style={labelStyle}>Price ($)</label>
                    <div style={rangeGroupStyle}>
                        <input type="number" name="minPrice" value={localFilters.minPrice} onChange={handleChange} placeholder="Min" style={inputStyle} min="0" />
                        <span style={{ color: '#94a3b8', fontWeight: 'bold' }}>-</span>
                        <input type="number" name="maxPrice" value={localFilters.maxPrice} onChange={handleChange} placeholder="Max" style={inputStyle} min="0" />
                    </div>
                </div>
                <div>
                    <label style={labelStyle}>Area (m²)</label>
                    <div style={rangeGroupStyle}>
                        <input type="number" name="minArea" value={localFilters.minArea} onChange={handleChange} placeholder="Min" style={inputStyle} min="0" />
                        <span style={{ color: '#94a3b8', fontWeight: 'bold' }}>-</span>
                        <input type="number" name="maxArea" value={localFilters.maxArea} onChange={handleChange} placeholder="Max" style={inputStyle} min="0" />
                    </div>
                </div>
                <div>
                    <label style={labelStyle}>Sort Results</label>
                    <select name="sort" value={localFilters.sort} onChange={handleChange} style={{...inputStyle, cursor: 'pointer'}}>
                        <option value="newest">📅 Newest First</option>
                        <option value="price_asc">💵 Price: Low to High</option>
                        <option value="price_desc">💵 Price: High to Low</option>
                        <option value="area_desc">📐 Area: Largest First</option>
                        <option value="area_asc">📐 Area: Smallest First</option>
                        <option value="city_asc">🏙️ City: A-Z</option>
                    </select>
                </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '25px', paddingTop: '20px', borderTop: '1px solid #f1f5f9' }}>
                <button type="button" onClick={handleClear} style={{ ...btnBaseStyle, backgroundColor: '#f1f5f9', color: '#475569' }} onMouseOver={e => e.target.style.backgroundColor = '#e2e8f0'} onMouseOut={e => e.target.style.backgroundColor = '#f1f5f9'}>
                    Clear Filters
                </button>
            </div>
        </div>
    );
}