import { act, renderHook } from '@testing-library/react';
import {
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import type { FormEvent } from 'react';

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
import { useTwoFactorSettings } from './useTwoFactorSettings';

vi.mock('../services/authService', () => ({
    confirmTwoFactor: vi.fn(),
    disableTwoFactor: vi.fn(),
    setupTwoFactor: vi.fn(),
}));

const mockConfirmTwoFactor = vi.mocked(confirmTwoFactor);
const mockDisableTwoFactor = vi.mocked(disableTwoFactor);
const mockSetupTwoFactor = vi.mocked(setupTwoFactor);

const userWithoutTwoFactor: AuthUser = {
    id: 'user-123',
    first_name: 'Ada',
    last_name: 'Lovelace',
    email: 'ada@example.com',
    is_staff: false,
    is_active: true,
    is_two_factor_enabled: false,
};

const userWithTwoFactor: AuthUser = {
    ...userWithoutTwoFactor,
    is_two_factor_enabled: true,
};

const setupResponse = {
    message: 'Configuration 2FA initialisée',
    secret: 'SECRET_FOR_TESTS_ONLY',
    provisioning_uri:
        'otpauth://totp/Weeb:test?secret=SECRET_FOR_TESTS_ONLY',
};

const securityTranslations = {
    title: 'Sécurité',
    twoFactorTitle: 'Authentification à deux facteurs',
    enabled: 'La 2FA est activée.',
    disabled: 'La 2FA est désactivée.',
    enable: 'Activer',
    disable: 'Désactiver',
    setupInstructions: 'Scannez le QR code.',
    qrTitle: 'QR code 2FA',
    manualKey: 'Clé manuelle',
    codeLabel: 'Code',
    confirmEnable: 'Confirmer l’activation',
    confirmDisable: 'Confirmer la désactivation',
    cancel: 'Annuler',
    settingUp: 'Préparation...',
    confirming: 'Confirmation...',
    disabling: 'Désactivation...',
    setupStarted: 'Configuration prête.',
    enabledSuccess: 'La 2FA a été activée.',
    disabledSuccess: 'La 2FA a été désactivée.',
    errors: {
        invalidFormat: 'Le code doit contenir six chiffres.',
        invalidCode: 'Code incorrect.',
        alreadyEnabled: 'La 2FA est déjà activée.',
        notEnabled: 'La 2FA n’est pas activée.',
        setupRequired: 'La configuration est requise.',
        generic: 'Erreur de test.',
    },
} satisfies Translations['dashboard']['security'];

function createSubmitEvent(): FormEvent<HTMLFormElement> {
    return {
        preventDefault: vi.fn(),
    } as unknown as FormEvent<HTMLFormElement>;
}

describe('useTwoFactorSettings', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('démarre la configuration et expose le secret et le provisioning URI', async () => {
        const dispatch = vi.fn<(action: AuthAction) => void>();
        mockSetupTwoFactor.mockResolvedValue(setupResponse);

        const { result } = renderHook(() =>
            useTwoFactorSettings(
                userWithoutTwoFactor,
                dispatch,
                securityTranslations,
            ),
        );

        await act(async () => {
            await result.current.handleStartSetup();
        });

        expect(mockSetupTwoFactor).toHaveBeenCalledTimes(1);
        expect(result.current.setupData).toEqual(setupResponse);
        expect(result.current.message).toBe(
            securityTranslations.setupStarted,
        );
        expect(result.current.error).toBeNull();

        // Le contexte ne doit pas être connecté/modifié à la simple
        // création du setup : la 2FA n’est pas encore confirmée.
        expect(dispatch).not.toHaveBeenCalled();
    });

    it('confirme le setup, met à jour le contexte et efface les données temporaires', async () => {
        const dispatch = vi.fn<(action: AuthAction) => void>();

        mockSetupTwoFactor.mockResolvedValue(setupResponse);
        mockConfirmTwoFactor.mockResolvedValue({
            message: 'Double authentification activée',
            user: userWithTwoFactor,
        });

        const { result } = renderHook(() =>
            useTwoFactorSettings(
                userWithoutTwoFactor,
                dispatch,
                securityTranslations,
            ),
        );

        await act(async () => {
            await result.current.handleStartSetup();
        });

        act(() => {
            result.current.setCode('012345');
        });

        const event = createSubmitEvent();

        await act(async () => {
            await result.current.handleConfirmSetup(event);
        });

        expect(event.preventDefault).toHaveBeenCalledTimes(1);
        expect(mockConfirmTwoFactor).toHaveBeenCalledWith('012345');
        expect(dispatch).toHaveBeenCalledWith({
            type: 'LOGIN',
            payload: userWithTwoFactor,
        });
        expect(result.current.setupData).toBeNull();
        expect(result.current.code).toBe('');
        expect(result.current.message).toBe(
            securityTranslations.enabledSuccess,
        );
        expect(result.current.error).toBeNull();
    });

    it('refuse un code qui ne comporte pas six chiffres sans appeler le service', async () => {
        const dispatch = vi.fn<(action: AuthAction) => void>();
        mockSetupTwoFactor.mockResolvedValue(setupResponse);

        const { result } = renderHook(() =>
            useTwoFactorSettings(
                userWithoutTwoFactor,
                dispatch,
                securityTranslations,
            ),
        );

        await act(async () => {
            await result.current.handleStartSetup();
        });

        act(() => {
            result.current.setCode('12345');
        });

        await act(async () => {
            await result.current.handleConfirmSetup(createSubmitEvent());
        });

        expect(mockConfirmTwoFactor).not.toHaveBeenCalled();
        expect(result.current.error).toBe(
            securityTranslations.errors.invalidFormat,
        );

        // L’utilisateur peut corriger son code sans recommencer le setup.
        expect(result.current.setupData).toEqual(setupResponse);
        expect(dispatch).not.toHaveBeenCalled();
    });

    it('désactive la 2FA, met à jour le contexte et efface le code', async () => {
        const dispatch = vi.fn<(action: AuthAction) => void>();

        mockDisableTwoFactor.mockResolvedValue({
            message: 'Double authentification désactivée',
            user: userWithoutTwoFactor,
        });

        const { result } = renderHook(() =>
            useTwoFactorSettings(
                userWithTwoFactor,
                dispatch,
                securityTranslations,
            ),
        );

        act(() => {
            result.current.setCode('654321');
        });

        const event = createSubmitEvent();

        await act(async () => {
            await result.current.handleDisable(event);
        });

        expect(event.preventDefault).toHaveBeenCalledTimes(1);
        expect(mockDisableTwoFactor).toHaveBeenCalledWith('654321');
        expect(dispatch).toHaveBeenCalledWith({
            type: 'LOGIN',
            payload: userWithoutTwoFactor,
        });
        expect(result.current.code).toBe('');
        expect(result.current.message).toBe(
            securityTranslations.disabledSuccess,
        );
        expect(result.current.error).toBeNull();
    });

    it('refuse un code de désactivation mal formé sans appeler le service', async () => {
        const dispatch = vi.fn<(action: AuthAction) => void>();

        const { result } = renderHook(() =>
            useTwoFactorSettings(
                userWithTwoFactor,
                dispatch,
                securityTranslations,
            ),
        );

        act(() => {
            result.current.setCode('123');
        });

        await act(async () => {
            await result.current.handleDisable(createSubmitEvent());
        });

        expect(mockDisableTwoFactor).not.toHaveBeenCalled();
        expect(result.current.error).toBe(
            securityTranslations.errors.invalidFormat,
        );
        expect(dispatch).not.toHaveBeenCalled();
    });
});