import { useState, useEffect } from 'react';
import SmartImage from './SmartImage';

export default function FlatGallery({ images, mainImage, isFavorite, onToggleFavorite }) {
    const [selectedHeroImgObj, setSelectedHeroImgObj] = useState(null);

    useEffect(() => {
        if (images && images.length > 0) {
            const mainImg = images.find(img => img.isMain) || images[0];
            setSelectedHeroImgObj(mainImg);
        } else {
            setSelectedHeroImgObj({ url: mainImage });
        }
    }, [images, mainImage]);

    const heroUrl = selectedHeroImgObj?.url || selectedHeroImgObj?.mainImage;

    return (
        <div>
            <div style={{ width: '100%', borderRadius: '8px', overflow: 'hidden', position: 'relative', height: '500px' }}>
                <SmartImage 
                    src={heroUrl}
                    objectFit="contain" 
                    style={{ width: '100%', height: '100%', backgroundColor: '#000' }}
                />
                <button 
                    onClick={onToggleFavorite}
                    style={{
                        position: 'absolute', top: '20px', right: '20px',
                        background: 'white', border: 'none', borderRadius: '50%',
                        width: '50px', height: '50px', fontSize: '24px', cursor: 'pointer', zIndex: 10,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
                    }}
                >
                    {isFavorite ? '❤️' : '🤍'}
                </button>
            </div>

            {images && images.length > 0 && (
                <div style={{ display: 'flex', gap: '10px', marginTop: '10px', overflowX: 'auto', paddingBottom: '10px' }}>
                    {images.map(img => {
                        const isSelected = selectedHeroImgObj && selectedHeroImgObj.id === img.id;
                        return (
                            <div 
                                key={img.id}
                                onClick={() => setSelectedHeroImgObj(img)}
                                style={{ 
                                    width: '100px', 
                                    height: '70px', 
                                    cursor: 'pointer',
                                    border: isSelected ? '3px solid #007bff' : '2px solid transparent',
                                    borderRadius: '4px',
                                    flexShrink: 0
                                }}
                            >
                                <SmartImage 
                                    src={img.url}
                                    style={{ width: '100%', height: '100%' }}
                                    objectFit="cover"
                                />
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}