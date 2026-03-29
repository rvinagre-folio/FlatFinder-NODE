export const FALLBACK_IMAGE_URL = "data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'%3E%3Crect width='800' height='600' fill='%23e2e8f0'/%3E%3Ctext x='50%25' y='50%25' fill='%2364748b' font-size='24' font-family='Arial, sans-serif' dominant-baseline='middle' text-anchor='middle'%3ENo Image Available%3C/text%3E%3C/svg%3E";

export const getImageUrl = (src, size = 'lg') => {
    if (!src || typeof src !== 'string') return FALLBACK_IMAGE_URL;

    if (src.startsWith('blob:') || src.startsWith('data:')) return src;

    const bucketUrl = import.meta.env.VITE_STORAGE_URL || 'http://localhost:9000/flats-images';

    const filename = src.split('/').pop();

    if (!filename) return FALLBACK_IMAGE_URL;

    if (filename.includes('-lg.') || filename.includes('-md.') || filename.includes('-thumb.')) {
        return `${bucketUrl}/${filename}`;
    }

    const parts = filename.split('.');
    if (parts.length > 1) {
        const ext = parts.pop();
        const name = parts.join('.');
        return `${bucketUrl}/${name}-${size}.${ext}`;
    }

    return `${bucketUrl}/${filename}-${size}.webp`;
};