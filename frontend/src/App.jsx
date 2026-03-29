import { lazy, Suspense } from 'react';
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { NotificationProvider } from './context/NotificationContext';
import Layout from './components/Layout';
import ErrorBoundary from './components/ErrorBoundary';
import PageLoader from './components/PageLoader';

const Loadable = (Component) => (props) => (
    <Suspense fallback={<PageLoader />}>
        <Component {...props} />
    </Suspense>
);

const Login = Loadable(lazy(() => import('./components/Login')));
const Register = Loadable(lazy(() => import('./components/Register')));
const Dashboard = Loadable(lazy(() => import('./pages/Dashboard')));
const FlatsList = Loadable(lazy(() => import('./flats/pages/FlatsList')));
const FlatDetails = Loadable(lazy(() => import('./flats/pages/FlatDetails')));
const CreateFlat = Loadable(lazy(() => import('./flats/pages/CreateFlat')));
const Profile = Loadable(lazy(() => import('./pages/Profile')));
const AdminUsers = Loadable(lazy(() => import('./pages/AdminUsers')));
const NotFound = Loadable(lazy(() => import('./components/NotFound')));

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            refetchOnWindowFocus: false,
            retry: 1,
            staleTime: 5 * 60 * 1000,
        },
    },
});

const PrivateRoute = ({ children }) => {
    const { user, loading } = useAuth();
    if (loading) return null;
    return user ? children : <Navigate to="/login" replace />;
};

const AdminRoute = ({ children }) => {
    const { user, loading } = useAuth();
    if (loading) return null;
    return user?.role === 'ADMIN' ? children : <Navigate to="/flats" replace />;
};

const AuthWrapper = ({ children }) => (
    <AuthProvider>
        <SocketProvider>
            <NotificationProvider>
                {children}
            </NotificationProvider>
        </SocketProvider>
    </AuthProvider>
);

const router = createBrowserRouter([
    {
        path: "/login",
        element: <Login />
    },
    {
        path: "/register",
        element: <Register />
    },
    {
        path: "/",
        element: <PrivateRoute><Layout /></PrivateRoute>,
        children: [
            { index: true, element: <Navigate to="/flats" replace /> },
            { path: "flats", element: <FlatsList endpointType="all" /> },
            { path: "my-flats", element: <FlatsList endpointType="mine" /> },
            { path: "favorites", element: <FlatsList endpointType="favorites" /> },
            { path: "flats/new", element: <CreateFlat /> },
            { path: "flats/:id", element: <FlatDetails /> },
            { path: "messages", element: <Dashboard /> },
            { path: "profile", element: <Profile /> },
            { path: "admin/users", element: <AdminRoute><AdminUsers /></AdminRoute> }
        ]
    },
    {
        path: "*",
        element: <NotFound />
    }
]);

function App() {
    return (
        <ErrorBoundary>
            <QueryClientProvider client={queryClient}>
                <Toaster position="top-right" toastOptions={{ duration: 4000, style: { background: '#334155', color: '#fff' } }} />
                <AuthWrapper>
                    <RouterProvider router={router} />
                </AuthWrapper>
            </QueryClientProvider>
        </ErrorBoundary>
    );
}

export default App;