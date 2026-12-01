import { useState } from 'react';
import type { Dispatch, FormEvent, SetStateAction } from 'react';
import * as authService from '../services/authService';
import type { AuthAction, AuthUser } from '../context/AuthContext';

interface UseUserProfileReturn {
    profile: { firstname: string; lastname: string; email: string };
    loadingProfile: boolean;
    profileError: string | null;
    profileActionMessage: string | null;
    updatingProfile: boolean;
    setProfile: Dispatch<SetStateAction<{ firstname: string; lastname: string; email: string }>>;
    handleUpdateProfile: (e: FormEvent) => Promise<void>;
    handleChangePassword: (e: FormEvent) => Promise<void>;
    oldPassword: string;
    setOldPassword: Dispatch<SetStateAction<string>>;
    newPassword: string;
    setNewPassword: Dispatch<SetStateAction<string>>;
    confirmPassword: string;
    setConfirmPassword: Dispatch<SetStateAction<string>>;
    updatingPassword: boolean;
    passwordMessage: string | null;
}

export function useUserProfile(
    user: AuthUser | null,
    dispatch: Dispatch<AuthAction>
): UseUserProfileReturn {
    const [profile, setProfile] = useState({
        firstname: user?.first_name || '',
        lastname: user?.last_name || '',
        email: user?.email || '',
    });
    const [loadingProfile] = useState(false);
    const [profileError, setProfileError] = useState<string | null>(null);
    const [profileActionMessage, setProfileActionMessage] = useState<string | null>(null);
    const [updatingProfile, setUpdatingProfile] = useState(false);

    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [updatingPassword, setUpdatingPassword] = useState(false);
    const [passwordMessage, setPasswordMessage] = useState<string | null>(null);

    const handleUpdateProfile = async (e: FormEvent) => {
        e.preventDefault();
        setProfileError(null);
        setProfileActionMessage(null);
        setUpdatingProfile(true);

        try {
            const updated = await authService.updateProfile({
                first_name: profile.firstname,
                last_name: profile.lastname,
            });

            // Mettre à jour AuthContext
            if (user) {
                dispatch({
                    type: 'LOGIN',
                    payload: {
                        ...user,
                        first_name: updated.first_name,
                        last_name: updated.last_name,
                    },
                });
            }

            setProfileActionMessage('Profil mis à jour avec succès.');
        } catch (error) {
            setProfileError('Erreur lors de la mise à jour du profil');
            console.error(error);
        } finally {
            setUpdatingProfile(false);
        }
    };

    const handleChangePassword = async (e: FormEvent) => {
        e.preventDefault();
        setPasswordMessage(null);

        if (newPassword !== confirmPassword) {
            setPasswordMessage('Les mots de passe ne correspondent pas.');
            return;
        }

        if (newPassword.length < 8) {
            setPasswordMessage('Le mot de passe doit contenir au moins 8 caractères.');
            return;
        }

        setUpdatingPassword(true);

        try {
            await authService.changePassword({
                current_password: oldPassword,
                password: newPassword,
                password_confirm: confirmPassword,
            });

            setOldPassword('');
            setNewPassword('');
            setConfirmPassword('');
            setPasswordMessage('Mot de passe changé avec succès.');
        } catch (error) {
            setPasswordMessage('Erreur lors du changement de mot de passe');
            console.error(error);
        } finally {
            setUpdatingPassword(false);
        }
    };

    return {
        profile,
        loadingProfile,
        profileError,
        profileActionMessage,
        updatingProfile,
        setProfile,
        handleUpdateProfile,
        handleChangePassword,
        oldPassword,
        setOldPassword,
        newPassword,
        setNewPassword,
        confirmPassword,
        setConfirmPassword,
        updatingPassword,
        passwordMessage,
    };
}