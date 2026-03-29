
export function Skeleton({ width = '100%', height = '20px', borderRadius = '4px', style }) {
    return (
        <div
            style={{
                width,
                height,
                borderRadius,
                backgroundColor: '#e2e8f0',
                animation: 'pulse 1.5s infinite ease-in-out',
                ...style
            }}
        >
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

export function FlatCardSkeleton() {
    return (
        <div style={{ border: '1px solid #e2e8f0', borderRadius: '8px', overflow: 'hidden', backgroundColor: '#ffffff', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
            <Skeleton height="220px" borderRadius="0" />
            <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Skeleton width="60%" height="24px" />
                    <Skeleton width="20%" height="24px" />
                </div>
                <Skeleton width="80%" height="16px" />
                <div style={{ display: 'flex', gap: '15px', marginTop: '10px', paddingTop: '10px', borderTop: '1px solid #f1f5f9' }}>
                    <Skeleton width="40px" height="16px" />
                    <Skeleton width="40px" height="16px" />
                    <Skeleton width="40px" height="16px" />
                </div>
            </div>
        </div>
    );
}