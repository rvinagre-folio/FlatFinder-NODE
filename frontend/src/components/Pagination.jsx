
export default function Pagination({ currentPage, totalPages, onPageChange }) {
    if (totalPages <= 1) return null;

    const getPageNumbers = () => {
        const pages = [];
        const delta = 2;

        if (totalPages <= 7) {
            for (let i = 1; i <= totalPages; i++) pages.push(i);
            return pages;
        }

        const leftSide = currentPage - delta;
        const rightSide = currentPage + delta;

        pages.push(1);

        if (leftSide > 2) {
            pages.push('...');
        } else if (leftSide === 2) {
            pages.push(2);
        }

        for (let i = Math.max(2, leftSide); i <= Math.min(totalPages - 1, rightSide); i++) {
            if (i === 1 || i === totalPages) continue;
            pages.push(i);
        }

        if (rightSide < totalPages - 1) {
            pages.push('...');
        } else if (rightSide === totalPages - 1) {
            pages.push(totalPages - 1);
        }

        pages.push(totalPages);

        return pages;
    };

    const pages = getPageNumbers();

    const containerStyle = { 
        display: 'flex', 
        justifyContent: 'center', 
        gap: '8px', 
        marginTop: '30px', 
        alignItems: 'center' 
    };
    
    const btnStyle = (isActive) => ({
        padding: '8px 14px',
        border: isActive ? '1px solid #0ea5e9' : '1px solid #cbd5e1',
        backgroundColor: isActive ? '#0ea5e9' : '#ffffff',
        color: isActive ? '#ffffff' : '#475569',
        cursor: 'pointer',
        borderRadius: '6px',
        fontWeight: isActive ? 'bold' : '600',
        minWidth: '40px',
        transition: 'all 0.2s ease-in-out'
    });

    const ellipsisStyle = { padding: '8px', color: '#94a3b8', fontWeight: 'bold' };

    return (
        <div style={containerStyle}>
            <button 
                onClick={() => onPageChange(currentPage - 1)} 
                disabled={currentPage === 1}
                style={{ 
                    ...btnStyle(false), 
                    cursor: currentPage === 1 ? 'not-allowed' : 'pointer', 
                    opacity: currentPage === 1 ? 0.5 : 1 
                }}
            >
                Previous
            </button>

            {pages.map((p, idx) => (
                <React.Fragment key={idx}>
                    {p === '...' ? (
                        <span style={ellipsisStyle}>...</span>
                    ) : (
                        <button 
                            onClick={() => onPageChange(p)}
                            style={btnStyle(p === currentPage)}
                        >
                            {p}
                        </button>
                    )}
                </React.Fragment>
            ))}

            <button 
                onClick={() => onPageChange(currentPage + 1)} 
                disabled={currentPage === totalPages}
                style={{ 
                    ...btnStyle(false), 
                    cursor: currentPage === totalPages ? 'not-allowed' : 'pointer', 
                    opacity: currentPage === totalPages ? 0.5 : 1 
                }}
            >
                Next
            </button>
        </div>
    );
}