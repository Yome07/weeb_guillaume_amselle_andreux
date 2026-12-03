import {
    createContext,
    useReducer,
    useContext,
    useEffect,
    type Dispatch,
    type ReactNode,
} from 'react';
import axios from 'axios';
import api, { refreshAccessToken } from '../services/api';
// Types
export interface AuthUser {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    is_staff: boolean;
    is_active: boolean;
    is_two_factor_enabled: boolean;
}
interface AuthState {
    user: AuthUser | null;
    isLoading: boolean;
}
export type AuthAction =
    | { type: 'LOGIN'; payload: AuthUser }
    | { type: 'LOGOUT' };
interface AuthContextType {
    state: AuthState;
    dispatch: Dispatch<AuthAction>;
}
// Reducer
function authReducer(state: AuthState, action: AuthAction): AuthState {
    switch (action.type) {
        case 'LOGIN':
            return { user: action.payload, isLoading: false };
        case 'LOGOUT':
            return { user: null, isLoading: false };
        default:
            return state;
    }
}
// Créer le contexte
const AuthContext = createContext<AuthContextType | null>(null);
/**
 * Provider d'authentification
 * Gère l'état de connexion et les infos utilisateur
 * Initialise depuis le token JWT existant en sessionStorage
 */
export function AuthProvider({ children }: { children: ReactNode }) {
    const [state, dispatch] = useReducer(authReducer, {
        user: null,
        isLoading: true,
    });
    useEffect(() => {
        let cancelled = false;

        async function restoreSession(): Promise<void> {
            try {
                if (!sessionStorage.getItem('access_token')) {
                    await refreshAccessToken();
                }

                const response = await api.get<AuthUser>('/users/');

                if (!cancelled) {
                    dispatch({ type: 'LOGIN', payload: response.data });
                }
            } catch (error) {
                const status = axios.isAxiosError(error)
                    ? error.response?.status
                    : undefined;

                if (status === 401 || status === 403) {
                    sessionStorage.removeItem('access_token');
                }

                if (!cancelled) {
                    dispatch({ type: 'LOGOUT' });
                }
            }
        }

        restoreSession();

        return () => {
            cancelled = true;
        };
    }, []);
    return (
        <AuthContext.Provider value={{ state, dispatch }}>
            {children}
        </AuthContext.Provider>
    );
}
/**
 * Hook personnalisé pour consommer le contexte d'authentification
 * @returns { state, dispatch }
 */
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextType {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth doit être utilisé dans un AuthProvider');
    }
    return context;
}