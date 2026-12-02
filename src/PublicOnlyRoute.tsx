import {ReactNode} from "react";
import {useAuth} from "./context/AuthContext.tsx";
import {Navigate, useLocation} from "react-router-dom";


interface LoginNavigationState {
    returnTo?: string;
}

function PublicOnlyRoute({ children }: { children: ReactNode }) {
    const { state } = useAuth();

    const location = useLocation();

    const navigationState = location.state as LoginNavigationState | null;
    const requestedDestination = navigationState?.returnTo;

    const destination =
        typeof requestedDestination === 'string'  &&
        requestedDestination.startsWith('/') &&
        !requestedDestination.startsWith('//')
            ? requestedDestination
            : '/';

    // Attend que la restauration de session soit terminée
    if (state.isLoading) return <p role="status">Chargement…</p>;

    // Un utilisateur connecté n’a pas beoin de s’inscrire ou de se connecter
    if (state.user?.is_active) {
        return <Navigate to={destination} replace />
    }

    return children;
}

export default PublicOnlyRoute