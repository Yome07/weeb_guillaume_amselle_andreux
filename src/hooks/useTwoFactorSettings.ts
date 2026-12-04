import { useState } from 'react';
import type {
    Dispatch,
    FormEvent,
    SetStateAction,
} from 'react';

import {
    confirmTwoFactor,
    disableTwoFactor,
    setupTwoFactor,
} from '../services/authService';

import type {
    AuthAction,
    AuthUser,
} from '../context/AuthContext';

import type { Translations } from '../context/LanguageContext';
import axios from 'axios';

type TwoFactorSetupData =
    Awaited<ReturnType<typeof setupTwoFactor>>;

export interface UseTwoFactorSettingsReturn {
    setupData: TwoFactorSetupData | null;

    code: string;
    setCode: Dispatch<SetStateAction<string>>;

    isLoading: boolean;
    error: string | null;
    message: string | null;

    handleStartSetup: () => Promise<void>;
    handleConfirmSetup: (
        event: FormEvent<HTMLFormElement>
    ) => Promise<void>;
    handleDisable: (
        event: FormEvent<HTMLFormElement>
    ) => Promise<void>;

    cancelSetup: () => void;
}

export function useTwoFactorSettings(
    user: AuthUser | null,
    dispatch: Dispatch<AuthAction>,
    t: Translations['dashboard']['security'],
): UseTwoFactorSettingsReturn {
    const [setupData, setSetupData] =
        useState<TwoFactorSetupData | null>(null);

    const [code, setCode] = useState('');

    const [isLoading, setIsLoading] = useState(false);

    const [error, setError] = useState<string | null>(null);

    const [message, setMessage] = useState<string | null>(null);

    const handleStartSetup = async (): Promise<void> => {
        if (isLoading) {
            return;
        }

        setError(null);
        setMessage(null);
        setCode('');
        setSetupData(null);

        if (!user) {
            setError(t.errors.generic);
            return;
        }

        if (user.is_two_factor_enabled) {
            setError(t.errors.alreadyEnabled);
            return;
        }

        setIsLoading(true);

        try {
            const data = await setupTwoFactor();

            setSetupData(data);
            setMessage(t.setupStarted);
        } catch (error: unknown) {
            const errorCode = axios.isAxiosError<{ error_code?: string }>(error)
                ? error.response?.data?.error_code
                : undefined;

            if (errorCode === 'TWO_FACTOR_ALREADY_ENABLED') {
                setError(t.errors.alreadyEnabled);
            } else {
                setError(t.errors.generic);
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleConfirmSetup = async (
        event: FormEvent<HTMLFormElement>,
    ): Promise<void> => {
        event.preventDefault();
        setError(null);
        setMessage(null);

        if (!setupData) {
            setError(t.errors.setupRequired);
            return;
        }

        if (!/^\d{6}$/.test(code)) {
            setError(t.errors.invalidFormat);
            return;
        }

        if (isLoading) {
            return;
        }

        setIsLoading(true);

        try {
            const response = await confirmTwoFactor(code);

            dispatch({
                type: 'LOGIN',
                payload: response.user,
            });

            setSetupData(null);
            setCode('');
            setMessage(t.enabledSuccess);
        } catch (error: unknown) {
            const errorCode = axios.isAxiosError<{ error_code?: string }>(error)
                ? error.response?.data?.error_code
                : undefined;

            if (errorCode === 'INVALID_TWO_FACTOR_CODE') {
                setCode('');
                setError(t.errors.invalidCode);
            } else if (errorCode === 'TWO_FACTOR_ALREADY_ENABLED') {
                setError(t.errors.alreadyEnabled);
            } else if (errorCode === 'TWO_FACTOR_SETUP_REQUIRED') {
                setSetupData(null);
                setCode('');
                setError(t.errors.setupRequired);
            } else {
                setError(t.errors.generic);
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleDisable = async (
        event: FormEvent<HTMLFormElement>,
    ): Promise<void> => {
        event.preventDefault();
        setError(null);
        setMessage(null);

        if (!user) {
            setError(t.errors.generic);
            return;
        }

        if (!user.is_two_factor_enabled) {
            setError(t.errors.notEnabled);
            return;
        }

        if (!/^\d{6}$/.test(code)) {
            setError(t.errors.invalidFormat);
            return;
        }

        if (isLoading) {
            return;
        }

        setIsLoading(true);

        try {
            const response = await disableTwoFactor(code);

            dispatch({
                type: 'LOGIN',
                payload: response.user,
            });

            setCode('');
            setSetupData(null);
            setMessage(t.disabledSuccess);
        } catch (error: unknown) {
            const errorCode = axios.isAxiosError<{ error_code?: string }>(error)
                ? error.response?.data?.error_code
                : undefined;

            if (errorCode === 'INVALID_TWO_FACTOR_CODE') {
                setCode('');
                setError(t.errors.invalidCode);
            } else if (errorCode === 'TWO_FACTOR_NOT_ENABLED') {
                setError(t.errors.notEnabled);
            } else {
                setError(t.errors.generic);
            }
        } finally {
            setIsLoading(false);
        }
    };

    const cancelSetup = (): void => {
        setSetupData(null);
        setCode('');
        setError(null);
        setMessage(null);
    };

    return {
        setupData,
        code,
        setCode,
        isLoading,
        error,
        message,
        handleStartSetup,
        handleConfirmSetup,
        handleDisable,
        cancelSetup,
    };
}
