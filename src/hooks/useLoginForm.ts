import { useState, FormEvent } from 'react';
import { useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import { login } from '../services/authService';
import {useAuth} from "../context/AuthContext";
import type { Translations } from '../context/LanguageContext';

interface UseLoginFormReturn {
  email: string;
  password: string;
  error: string | null;
  isLoading: boolean;
  setEmail: (value: string) => void;
  setPassword: (value: string) => void;
  handleSubmit: (e: FormEvent<HTMLFormElement>, t: Translations) => void;
}

interface LoginNavigationState {
  returnTo?: string;
}

/**
 * Hook personnalisé pour gérer la logique du formulaire de connexion
 * Gère l'état des champs email et password
 * Récupère l'email depuis l'URL si présent
 *
 * @returns {UseLoginFormReturn} - État et fonctions pour gérer le formulaire
 */
export function useLoginForm(): UseLoginFormReturn {
  const { dispatch } = useAuth();
  const [searchParams] = useSearchParams(); // Pour récupérer l'email de l'URL
  const navigate = useNavigate();

  const location = useLocation();
  const navigationState = location.state as LoginNavigationState | null;
  const requestedDestination = navigationState?.returnTo;

  const destination =
      typeof requestedDestination === 'string'  &&
      requestedDestination.startsWith('/') &&
      !requestedDestination.startsWith('//')
        ? requestedDestination
        : '/';

  // Récupérer l'email depuis l'URL
  const emailFromUrl = searchParams.get('email') || '';

  // États pour gérer les valeurs des champs du formulaire
  const [email, setEmail] = useState<string>(emailFromUrl);
  const [password, setPassword] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  /**
   * Gère l'envoi du formulaire
   * @param {FormEvent} e - événement d'envoi du formulaire
   * @param t
   */
  const handleSubmit = async (e: FormEvent<HTMLFormElement>, t: Translations): Promise<void> => {
    e.preventDefault(); // Empêche le rechargement de la page
    setError(null);
    setIsLoading(true);

    try {
      const data = await login({ email, password });

      dispatch({
        type: 'LOGIN',
        payload: data.user,
      });

      // Rediriger vers la page d'accueil ou la page de l’article après connexion
      navigate(destination, {replace: true});
    } catch (err: any) {
      const errorCode = err?.response?.data?.error_code;
      const errorMessage = err?.response?.data?.message;
      setError(errorMessage || (errorCode ? errorCode : t.login.errors.credentials));
    } finally {
      setIsLoading(false);
    }

  };

  return {
    // États
    email,
    password,
    error,
    isLoading,

    // Setters
    setEmail,
    setPassword,

    // Fonctions
    handleSubmit,
  };
}

