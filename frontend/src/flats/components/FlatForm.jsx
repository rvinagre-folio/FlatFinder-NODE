import { useState, useRef } from 'react';
import SmartImage from './SmartImage';

export default function FlatForm({ initialData = {}, onSubmit, onCancel, isSubmitting = false }) {
    const fileInputRef = useRef(null);
    
    const validExistingImages = (initialData.images || []).filter(img => img.id !== 'default-placeholder');
    
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [previewUrls, setPreviewUrls] = useState([]);
    const [mainImageRef, setMainImageRef] = useState(null);

    const [formData, setFormData] = useState({
        title: initialData.title || '',
        description: initialData.description || '',
        city: initialData.city || '',
        streetName: initialData.streetName || '',
        streetNumber: initialData.streetNumber || '',
        areaSize: initialData.areaSize || '',
        hasAC: initialData.hasAC !== undefined ? initialData.hasAC : false,
        yearBuilt: initialData.yearBuilt || '',
        rentPrice: initialData.rentPrice || '',
        dateAvailable: initialData.dateAvailable ? new Date(initialData.dateAvailable).toISOString().split('T')[0] : ''
    });

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleFileChange = (e) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;

        setSelectedFiles(prev => [...prev, ...files]);

        const newPreviews = files.map(file => URL.createObjectURL(file));
        setPreviewUrls(prev => [...prev, ...newPreviews]);
        
        if (!mainImageRef && newPreviews.length > 0) {
            setMainImageRef(newPreviews[0]);
        }
    };

    const removeNewFile = (index) => {
        const urlToRemove = previewUrls[index];
        URL.revokeObjectURL(urlToRemove);
        
        setPreviewUrls(prev => prev.filter((_, i) => i !== index));
        setSelectedFiles(prev => prev.filter((_, i) => i !== index));
        
        if (mainImageRef === urlToRemove) {
            setMainImageRef(null);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        const jsonPayload = {
            title: formData.title,
            description: formData.description,
            city: formData.city,
            streetName: formData.streetName,
            streetNumber: formData.streetNumber,
            areaSize: Number(formData.areaSize),
            hasAC: Boolean(formData.hasAC),
            yearBuilt: Number(formData.yearBuilt),
            rentPrice: Number(formData.rentPrice),
            dateAvailable: formData.dateAvailable ? new Date(formData.dateAvailable).toISOString() : null
        };

        const newImagesToUpload = selectedFiles.map((file, index) => ({
            file,
            isMain: previewUrls[index] === mainImageRef
        }));

        onSubmit({
            flatData: jsonPayload,
            newImages: newImagesToUpload
        });
    };

    const inputStyle = { width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #cbd5e1', marginBottom: '15px', boxSizing: 'border-box' };
    const labelStyle = { display: 'block', fontWeight: 'bold', marginBottom: '5px', color: '#475569' };
    const imageContainerStyle = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '15px', marginBottom: '20px', padding: '15px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' };
    const thumbStyle = { width: '100%', height: '110px', position: 'relative', borderRadius: '6px', overflow: 'hidden', border: '1px solid #cbd5e1' };
    const removeBtnStyle = { position: 'absolute', top: '5px', right: '5px', background: 'rgba(239, 68, 68, 0.9)', color: 'white', border: 'none', borderRadius: '50%', width: '24px', height: '24px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '14px', zIndex: 10 };
    
    const getStarStyle = (isMain) => ({
        position: 'absolute', top: '5px', left: '5px',
        background: isMain ? '#eab308' : 'rgba(255, 255, 255, 0.9)',
        color: isMain ? 'white' : '#94a3b8',
        border: 'none', borderRadius: '4px', padding: '4px 8px',
        cursor: 'pointer', fontWeight: 'bold', fontSize: '14px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.2)', zIndex: 10,
        transition: 'all 0.2s'
    });

    return (
        <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '25px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '5px' }}>
                    <label style={{...labelStyle, margin: 0}}>Flat Images</label>
                    <span style={{ fontSize: '0.85rem', color: '#64748b' }}>Click ★ to set main image</span>
                </div>
                
                <div style={imageContainerStyle}>
                    {validExistingImages.map(img => (
                        <div key={img.id} style={{ ...thumbStyle, opacity: 0.8 }}>
                            {img.isMain && <span style={{ ...getStarStyle(true), cursor: 'default' }}>★ Main</span>}
                            <SmartImage src={img.url} />
                        </div>
                    ))}

                    {previewUrls.map((url, index) => (
                        <div key={`new-${index}`} style={{ ...thumbStyle, border: mainImageRef === url ? '2px solid #eab308' : '2px solid #10b981' }}>
                            <button type="button" onClick={() => setMainImageRef(url)} style={getStarStyle(mainImageRef === url)}>★</button>
                            <img src={url} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            <button type="button" onClick={() => removeNewFile(index)} style={removeBtnStyle}>×</button>
                        </div>
                    ))}

                    <div 
                        onClick={() => fileInputRef.current.click()}
                        style={{ ...thumbStyle, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#e0f2fe', border: '2px dashed #0ea5e9', color: '#0369a1', cursor: 'pointer' }}
                    >
                        <span style={{ fontSize: '2rem' }}>+</span>
                        <span style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>Add Image</span>
                    </div>
                </div>

                <input type="file" ref={fileInputRef} multiple accept="image/*" onChange={handleFileChange} style={{ display: 'none' }} />
            </div>

            <div style={{ display: 'flex', gap: '15px' }}>
                <div style={{ flex: 2 }}>
                    <label style={labelStyle}>Title</label>
                    <input name="title" value={formData.title} onChange={handleChange} required style={inputStyle} />
                </div>
                <div style={{ flex: 1 }}>
                    <label style={labelStyle}>Rent Price ($)</label>
                    <input type="number" name="rentPrice" value={formData.rentPrice} onChange={handleChange} required min="1" style={inputStyle} />
                </div>
            </div>

            <div style={{ display: 'flex', gap: '15px' }}>
                <div style={{ flex: 1 }}>
                    <label style={labelStyle}>City</label>
                    <input name="city" value={formData.city} onChange={handleChange} required style={inputStyle} />
                </div>
                <div style={{ flex: 2 }}>
                    <label style={labelStyle}>Street Name</label>
                    <input name="streetName" value={formData.streetName} onChange={handleChange} required style={inputStyle} />
                </div>
                <div style={{ flex: 1 }}>
                    <label style={labelStyle}>Number</label>
                    <input name="streetNumber" value={formData.streetNumber} onChange={handleChange} required style={inputStyle} />
                </div>
            </div>

            <div style={{ display: 'flex', gap: '15px' }}>
                <div style={{ flex: 1 }}>
                    <label style={labelStyle}>Area (m²)</label>
                    <input type="number" name="areaSize" value={formData.areaSize} onChange={handleChange} required min="1" style={inputStyle} />
                </div>
                <div style={{ flex: 1 }}>
                    <label style={labelStyle}>Year Built</label>
                    <input type="number" name="yearBuilt" value={formData.yearBuilt} onChange={handleChange} required min="1800" max={new Date().getFullYear()} style={inputStyle} />
                </div>
                <div style={{ flex: 1 }}>
                    <label style={labelStyle}>Date Available</label>
                    <input type="date" name="dateAvailable" value={formData.dateAvailable} onChange={handleChange} required style={inputStyle} />
                </div>
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: '15px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 'bold', color: '#475569' }}>
                        <input type="checkbox" name="hasAC" checked={formData.hasAC} onChange={handleChange} style={{ width: '18px', height: '18px' }} />
                        Has AC?
                    </label>
                </div>
            </div>

            <div>
                <label style={labelStyle}>Description</label>
                <textarea name="description" value={formData.description} onChange={handleChange} required rows={5} style={{ ...inputStyle, resize: 'vertical' }} />
            </div>

            <div style={{ display: 'flex', gap: '15px', justifyContent: 'flex-end', marginTop: '20px' }}>
                <button type="button" onClick={onCancel} disabled={isSubmitting} style={{ padding: '10px 24px', border: '1px solid #cbd5e1', background: 'white', cursor: isSubmitting ? 'not-allowed' : 'pointer', borderRadius: '4px', fontWeight: 'bold', color: '#475569' }}>
                    Cancel
                </button>
                <button type="submit" disabled={isSubmitting} style={{ padding: '10px 24px', background: isSubmitting ? '#94a3b8' : '#0ea5e9', color: 'white', border: 'none', borderRadius: '4px', cursor: isSubmitting ? 'not-allowed' : 'pointer', fontWeight: 'bold' }}>
                    {isSubmitting ? 'Saving...' : 'Save Flat'}
                </button>
            </div>
        </form>
    );
}