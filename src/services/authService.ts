import api, { publicApi } from './api';

interface LoginPayload {
    email: string;
    password: string;
}

interface LoginUser {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    is_staff: boolean;
    is_active: boolean;
    is_two_factor_enabled: boolean;
}

interface LoginSuccessResponse {
    message: string;
    access: string;
    user: LoginUser;
}

interface LoginTwoFactorRequiredResponse {
    message: string;
    requires_2fa: true;
    two_factor_token: string;
    user: LoginUser;
}

type LoginResponse =
    | LoginSuccessResponse
    | LoginTwoFactorRequiredResponse;

interface  TwoFactorSetupResponse {
    message: string;
    secret: string;
    provisioning_uri: string;
}

interface TwoFactorUserResponse {
    message: string;
    user: LoginUser;
}

type TwoFactorLoginVerifyResponse = LoginSuccessResponse;

export async function setupTwoFactor(): Promise<TwoFactorSetupResponse> {
    const response = await api.post<TwoFactorSetupResponse>(
        '/users/2fa/setup/',
    );
    return response.data;
}

export async function confirmTwoFactor(code: string): Promise<TwoFactorUserResponse> {
    const response = await api.post<TwoFactorUserResponse>(
        '/users/2fa/confirm/',
        { code },
    );
    return response.data;
}

export async function disableTwoFactor(code: string): Promise<TwoFactorUserResponse> {
    const response = await api.post<TwoFactorUserResponse>(
        '/users/2fa/disable/',
        { code },
    );
    return response.data;
}

export async function verifyTwoFactorLogin(
    twoFactorToken: string,
    code: string,
): Promise<TwoFactorLoginVerifyResponse> {
    const response = await publicApi.post<TwoFactorLoginVerifyResponse>(
        '/users/2fa/verify-login/',
        {
            two_factor_token: twoFactorToken,
            code,
        },
    );

    sessionStorage.setItem('access_token', response.data.access);

    return response.data;
}

export async function login(payload: LoginPayload): Promise<LoginResponse> {
    const response = await publicApi.post<LoginResponse>('/users/login/', payload);
    const data = response.data;
    if ('access' in data) {
        sessionStorage.setItem('access_token', data.access);
    }
    return data;
}

interface ProfileUpdateResponse {
    message: string;
    user: LoginUser;
}

export async function updateProfile(
    payload: Pick<LoginUser, 'first_name' | 'last_name'>
): Promise<LoginUser> {
    const response = await api.patch<ProfileUpdateResponse>('/users/', payload);
    return response.data.user;
}

interface ChangePasswordPayload {
    current_password: string;
    password: string;
    password_confirm: string;
}

export async function changePassword(
    payload: ChangePasswordPayload
): Promise<void> {
    await api.patch('/users/', payload);
}

interface RegisterPayload {
    email: string;
    password: string;
    password_confirm: string;
    firstname: string;
    lastname: string;
}

interface RegisterResponse {
    message: string;
}

export async function register(payload: RegisterPayload): Promise<RegisterResponse> {
    // Mapper les clés camelCase en snake_case pour Django
    const djangoPayload = {
        email: payload.email,
        password: payload.password,
        password_confirm: payload.password_confirm,
        first_name: payload.firstname,
        last_name: payload.lastname,
    };
    const response = await publicApi.post<RegisterResponse>('/users/register/', djangoPayload);

    return response.data;
}

export async function logout(): Promise<void> {
    try {
        await publicApi.post('/users/logout/', {});
    } catch {
        // On nettoie quand même la session locale même si le serveur échoue
    } finally {
        sessionStorage.removeItem('access_token');
    }
}

export async function requestPasswordReset(email: string): Promise<void> {
    await publicApi.post('/users/password-reset/request/', { email });
}
