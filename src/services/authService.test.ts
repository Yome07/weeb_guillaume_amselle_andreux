import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
    confirmTwoFactor,
    disableTwoFactor,
    login,
    setupTwoFactor,
    verifyTwoFactorLogin,
} from './authService';

const mocks = vi.hoisted(() => ({
    privatePost: vi.fn(),
    privatePatch: vi.fn(),
    publicPost: vi.fn(),
}));

vi.mock('./api', () => ({
    default: {
        post: mocks.privatePost,
        patch: mocks.privatePatch,
    },
    publicApi: {
        post: mocks.publicPost,
    },
}));

const userWithoutTwoFactor = {
    id: 'user-123',
    first_name: 'Ada',
    last_name: 'Lovelace',
    email: 'ada@example.com',
    is_staff: false,
    is_active: true,
    is_two_factor_enabled: false,
};

const userWithTwoFactor = {
    ...userWithoutTwoFactor,
    is_two_factor_enabled: true,
};

describe('authService — authentification à deux facteurs', () => {
    beforeEach(() => {
        vi.resetAllMocks();
        sessionStorage.clear();
    });

    it('enregistre le token après une connexion classique', async () => {
        const responseData = {
            message: 'Connexion réussie',
            access: 'access-token',
            user: userWithoutTwoFactor,
        };

        mocks.publicPost.mockResolvedValue({ data: responseData });

        const result = await login({
            email: 'ada@example.com',
            password: 'mot-de-passe',
        });

        expect(mocks.publicPost).toHaveBeenCalledWith(
            '/users/login/',
            {
                email: 'ada@example.com',
                password: 'mot-de-passe',
            },
        );
        expect(mocks.privatePost).not.toHaveBeenCalled();
        expect(result).toEqual(responseData);
        expect(sessionStorage.getItem('access_token')).toBe('access-token');
    });

    it('ne stocke pas de token quand le back demande le code 2FA', async () => {
        const responseData = {
            message: 'Code 2FA requis',
            requires_2fa: true as const,
            two_factor_token: 'temporary-2fa-token',
            user: userWithTwoFactor,
        };

        mocks.publicPost.mockResolvedValue({ data: responseData });

        const result = await login({
            email: 'ada@example.com',
            password: 'mot-de-passe',
        });

        expect(mocks.publicPost).toHaveBeenCalledWith(
            '/users/login/',
            {
                email: 'ada@example.com',
                password: 'mot-de-passe',
            },
        );
        expect(result).toEqual(responseData);
        expect(sessionStorage.getItem('access_token')).toBeNull();
    });

    it('initialise la configuration 2FA avec l’API privée', async () => {
        const responseData = {
            message: 'Configuration 2FA initialisée',
            secret: 'BASE32SECRET',
            provisioning_uri:
                'otpauth://totp/Weeb:ada@example.com?secret=BASE32SECRET&issuer=Weeb',
        };

        mocks.privatePost.mockResolvedValue({ data: responseData });

        await expect(setupTwoFactor()).resolves.toEqual(responseData);

        expect(mocks.privatePost).toHaveBeenCalledWith(
            '/users/2fa/setup/',
        );
        expect(mocks.publicPost).not.toHaveBeenCalled();
    });

    it('confirme le code avec l’API privée', async () => {
        const responseData = {
            message: 'Double authentification activée',
            user: userWithTwoFactor,
        };

        mocks.privatePost.mockResolvedValue({ data: responseData });

        await expect(confirmTwoFactor('123456')).resolves.toEqual(responseData);

        expect(mocks.privatePost).toHaveBeenCalledWith(
            '/users/2fa/confirm/',
            { code: '123456' },
        );
        expect(mocks.publicPost).not.toHaveBeenCalled();
    });

    it('désactive la 2FA avec l’API privée et le code fourni', async () => {
        const responseData = {
            message: 'Double authentification désactivée',
            user: userWithoutTwoFactor,
        };

        mocks.privatePost.mockResolvedValue({ data: responseData });

        await expect(disableTwoFactor('654321')).resolves.toEqual(responseData);

        expect(mocks.privatePost).toHaveBeenCalledWith(
            '/users/2fa/disable/',
            { code: '654321' },
        );
        expect(mocks.publicPost).not.toHaveBeenCalled();
    });

    it('termine la connexion avec l’API publique puis enregistre le token', async () => {
        const responseData = {
            message: 'Connexion réussie',
            access: 'verified-access-token',
            user: userWithTwoFactor,
        };

        mocks.publicPost.mockResolvedValue({ data: responseData });

        const result = await verifyTwoFactorLogin(
            'temporary-2fa-token',
            '123456',
        );

        expect(mocks.publicPost).toHaveBeenCalledWith(
            '/users/2fa/verify-login/',
            {
                two_factor_token: 'temporary-2fa-token',
                code: '123456',
            },
        );
        expect(mocks.privatePost).not.toHaveBeenCalled();
        expect(result).toEqual(responseData);
        expect(sessionStorage.getItem('access_token')).toBe(
            'verified-access-token',
        );
    });

    it('ne stocke pas de token si la vérification 2FA échoue', async () => {
        mocks.publicPost.mockRejectedValue(new Error('Code invalide'));

        await expect(
            verifyTwoFactorLogin('temporary-2fa-token', '000000'),
        ).rejects.toThrow('Code invalide');

        expect(sessionStorage.getItem('access_token')).toBeNull();
    });
});