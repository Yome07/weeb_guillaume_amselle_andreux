import { useState, FormEvent } from 'react';
import { requestPasswordReset } from '../services/authService';
import type { Translations } from '../context/LanguageContext';

interface UseForgotPasswordFormReturn {
    email: string;
    isLoading: boolean;
    successMessage: string | null;
    apiError: string | null;
    setEmail: (value: string) => void;
    handleSubmit: (e: FormEvent<HTMLFormElement>, t: Translations) => Promise<void>;
}

/**
 * Hook pour gérer la logique du formulaire de demande de reset password
 * Envoie l'email et affiche un message générique (sécurité : ne révèle pas si l'email existe)
 */
export function useForgotPasswordForm(): UseForgotPasswordFormReturn {
    const [email, setEmail] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [apiError, setApiError] = useState<string | null>(null);

    const handleSubmit = async (e: FormEvent<HTMLFormElement>, t: Translations): Promise<void> => {
        e.preventDefault();
        setApiError(null);
        setSuccessMessage(null);

        if (!email.trim()) {
            setApiError(t.forgotPassword.validation.emailRequired);
            return;
        }

        setIsLoading(true);
        try {
            await requestPasswordReset(email);
            setSuccessMessage(
                t.forgotPassword.successMessage
            );
            setEmail('');
        } catch {
            setApiError(
                t.forgotPassword.errors.default
            );
        } finally {
            setIsLoading(false);
        }
    };

    return {
        email,
        isLoading,
        successMessage,
        apiError,
        setEmail,
        handleSubmit,
    };
}
