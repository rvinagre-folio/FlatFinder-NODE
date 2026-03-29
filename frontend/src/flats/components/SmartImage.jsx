import { useState, useEffect } from 'react';
import { getImageUrl, FALLBACK_IMAGE_URL } from '../../utils/imageHelper';

export default function SmartImage({ src, alt, size = 'lg', className, style, objectFit = 'cover' }) {
    const [imageSrc, setImageSrc] = useState(null);
    const [hasError, setHasError] = useState(false);
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        setImageSrc(getImageUrl(src, size));
        setHasError(false);
        setIsLoaded(false);
    }, [src, size]);

    const handleError = () => {
        if (!hasError) {
            setImageSrc(FALLBACK_IMAGE_URL);
            setHasError(true);
        }
    };

    const handleLoad = () => {
        setIsLoaded(true);
    };

    return (
        <div style={{ position: 'relative', width: '100%', height: '100%', backgroundColor: '#f1f5f9', ...style }} className={className}>
            {!isLoaded && (
                <div 
                    style={{ 
                        position: 'absolute', 
                        top: 0, 
                        left: 0, 
                        width: '100%', 
                        height: '100%', 
                        backgroundColor: '#e2e8f0', 
                        animation: 'pulse 1.5s infinite ease-in-out',
                        zIndex: 1
                    }} 
                />
            )}
            <img
                src={imageSrc || FALLBACK_IMAGE_URL}
                alt={alt || 'Content'}
                onError={handleError}
                onLoad={handleLoad}
                style={{
                    width: '100%',
                    height: '100%',
                    objectFit: objectFit,
                    opacity: isLoaded ? 1 : 0,
                    transition: 'opacity 0.3s ease-in-out',
                    zIndex: 2,
                    position: 'relative'
                }}
            />
            <style>
                {`
                    @keyframes pulse {
                        0% { opacity: 0.6; }
                        50% { opacity: 1; }
                        100% { opacity: 0.6; }
                    }
                `}
            </style>
        </div>
    );
}