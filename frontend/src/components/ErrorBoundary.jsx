import React from 'react';

export default class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        console.error(error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', textAlign: 'center', padding: '20px', backgroundColor: '#f8f9fa' }}>
                    <h1 style={{ fontSize: '3rem', color: '#dc3545', marginBottom: '10px', margin: 0 }}>Oops!</h1>
                    <h2 style={{ fontSize: '1.5rem', marginBottom: '20px', color: '#333' }}>Something went wrong.</h2>
                    <p style={{ marginBottom: '30px', color: '#666', maxWidth: '500px' }}>
                        An unexpected error occurred in the application. Our team has been notified.
                    </p>
                    <button
                        onClick={() => window.location.assign('/')}
                        style={{ padding: '12px 24px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '1rem', fontWeight: 'bold' }}
                    >
                        Reload Application
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}