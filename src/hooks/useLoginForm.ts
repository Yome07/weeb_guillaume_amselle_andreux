import { useState, type FormEvent } from 'react';
import { useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import { login, verifyTwoFactorLogin } from '../services/authService';
import {useAuth} from "../context/AuthContext";
import type { Translations } from '../context/LanguageContext';

interface UseLoginFormReturn {
  email: string;
  password: string;
  error: string | null;
  isLoading: boolean;

  requiresTwoFactor: boolean;
  twoFactorCode: string;

  setEmail: (value: string) => void;
  setPassword: (value: string) => void;
  setTwoFactorCode: (value: string) => void;

  handleSubmit: (e: FormEvent<HTMLFormElement>, t: Translations) => Promise<void>;
  handleVerifyTwoFactor: (e: FormEvent<HTMLFormElement>, t: Translations) => Promise<void>;
  cancelTwoFactor: () => void;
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

  // Ce token temporaire ne vit que dans la mémoire du hook.
  const [twoFactorToken, setTwoFactorToken] = useState<string | null>(null);
  const [twoFactorCode, setTwoFactorCode] = useState<string>('');

  const requiresTwoFactor = twoFactorToken !== null;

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

      if ('requires_2fa' in data && data.requires_2fa) {
        // Le mot de passe n'est plus nécessaire pendant le défi 2FA.
        setPassword('');
        setTwoFactorCode('');
        setTwoFactorToken(data.two_factor_token);

        // On s'arrête ici : aucun LOGIN et aucune navigation avant
        // la validation du code.
        return;
      }

      // Cette branche correspond à une connexion sans défi 2FA.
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

  const handleVerifyTwoFactor = async (
      e: FormEvent<HTMLFormElement>,
      t: Translations,
  ): Promise<void> => {
    e.preventDefault();
    setError(null);

    if (!twoFactorToken) {
      setError(t.login.twoFactor.errors.restart);
      return;
    }

    // Le code est du texte pour conserver les éventuels zéros au début.
    if (!/^\d{6}$/.test(twoFactorCode)) {
      setError(t.login.twoFactor.errors.invalidFormat);
      return;
    }

    setIsLoading(true);

    try {
      const data = await verifyTwoFactorLogin(
          twoFactorToken,
          twoFactorCode,
      );

      // Le service a maintenant reçu et stocké le véritable access token.
      dispatch({
        type: 'LOGIN',
        payload: data.user,
      });

      setTwoFactorToken(null);
      setTwoFactorCode('');
      navigate(destination, { replace: true });
    } catch (err: any) {
      const errorCode = err?.response?.data?.error_code;

      if (
          errorCode === 'TWO_FACTOR_TOKEN_EXPIRED' ||
          errorCode === 'INVALID_TWO_FACTOR_TOKEN'
      ) {
        // Le défi n'est plus utilisable : retour au formulaire login.
        setTwoFactorToken(null);
        setTwoFactorCode('');
        setError(t.login.twoFactor.errors.expired);
      } else if (errorCode === 'INVALID_TWO_FACTOR_CODE') {
        // On garde le token temporaire pour permettre une nouvelle saisie.
        setTwoFactorCode('');
        setError(t.login.twoFactor.errors.invalidCode);
      } else {
        setError(t.login.twoFactor.errors.generic);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const cancelTwoFactor = (): void => {
    setTwoFactorToken(null);
    setTwoFactorCode('');
    setError(null);
  };

  return {
    // États
    email,
    password,
    error,
    isLoading,

    requiresTwoFactor,
    twoFactorCode,

    // Setters
    setEmail,
    setPassword,
    setTwoFactorCode,

    // Fonctions
    handleSubmit,
    handleVerifyTwoFactor,
    cancelTwoFactor,
  };
}

