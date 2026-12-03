import type { AuthUser } from '../../context/AuthContext';
import type { Translations } from '../../context/LanguageContext';
import type { UseUserProfileReturn } from '../../hooks/useUserProfile';
import type { UseTwoFactorSettingsReturn } from '../../hooks/useTwoFactorSettings';
import {TwoFactorSecuritySection} from "./TwoFactorSecuritySection.tsx";

interface DashboardInformationTabProps {
    user: AuthUser | null;
    profileSettings: UseUserProfileReturn;
    twoFactorSettings: UseTwoFactorSettingsReturn;
    t: Translations;
}

export function DashboardInformationTab({
    user,
    profileSettings,
    twoFactorSettings,
    t,
    }: DashboardInformationTabProps){
    const {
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
    } = profileSettings;

    return (
        <div className="max-w-4xl mx-auto flex flex-col gap-6">
            {profileActionMessage && (
                <p className="text-green-400 text-sm text-center">{profileActionMessage}</p>
            )}
            {profileError && (
                <p className="text-red-400 text-center">{profileError}</p>
            )}

            {/* Section Profil */}
            <div className="p-6 border-2 border-purple-light rounded-3xl bg-purple-dark">
                <h2 className="text-white font-bold text-lg mb-4">{t.dashboard.profileTitle}</h2>
                {loadingProfile ? (
                    <p className="text-white">{t.common.loading}</p>
                ) : (
                    <form onSubmit={handleUpdateProfile} className="space-y-4">
                        <div className="grid md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-gray-400 text-sm mb-1">{t.dashboard.firstName}</label>
                                <input
                                    type="text"
                                    value={profile.firstname}
                                    onChange={(e) =>
                                        setProfile({ ...profile, firstname: e.target.value })
                                    }
                                    className="w-full bg-blue-gray-900 border border-purple-light rounded-xl px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-purple-600"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-400 text-sm mb-1">{t.dashboard.lastName}</label>
                                <input
                                    type="text"
                                    value={profile.lastname}
                                    onChange={(e) =>
                                        setProfile({ ...profile, lastname: e.target.value })
                                    }
                                    className="w-full bg-blue-gray-900 border border-purple-light rounded-xl px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-purple-600"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-gray-400 text-sm mb-1">{t.dashboard.email}</label>
                            <input
                                type="email"
                                value={profile.email}
                                disabled
                                className="w-full bg-blue-gray-900 border border-gray-600 rounded-xl px-4 py-2 text-gray-500 cursor-not-allowed opacity-50"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={updatingProfile}
                            className="px-6 py-2 rounded-xl text-sm font-medium bg-purple-600 text-white hover:bg-purple-700 transition disabled:opacity-50"
                        >
                            {updatingProfile ? t.dashboard.updating : t.dashboard.saveChanges}
                        </button>
                    </form>
                )}
            </div>

            {/* Section Mot de passe */}
            <div className="p-6 border-2 border-purple-light rounded-3xl bg-purple-dark">
                <h2 className="text-white font-bold text-lg mb-4">{t.dashboard.changingPassword}</h2>
                {passwordMessage && (
                    <p className={`text-sm text-center mb-4 ${
                        passwordMessage === t.dashboard.passwordSuccess ? 'text-green-400' : 'text-red-400'
                    }`}>
                        {passwordMessage}
                    </p>
                )}
                <form onSubmit={handleChangePassword} className="space-y-4">
                    <div>
                        <label className="block text-gray-400 text-sm mb-1">{t.dashboard.currentPassword}</label>
                        <input
                            type="password"
                            value={oldPassword}
                            onChange={(e) => setOldPassword(e.target.value)}
                            className="w-full bg-blue-gray-900 border border-purple-light rounded-xl px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-purple-600"
                        />
                    </div>
                    <div>
                        <label className="block text-gray-400 text-sm mb-1">{t.dashboard.newPassword}</label>
                        <input
                            type="password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            className="w-full bg-blue-gray-900 border border-purple-light rounded-xl px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-purple-600"
                        />
                    </div>
                    <div>
                        <label className="block text-gray-400 text-sm mb-1">{t.dashboard.confirmPassword}</label>
                        <input
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="w-full bg-blue-gray-900 border border-purple-light rounded-xl px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-purple-600"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={updatingPassword}
                        className="px-6 py-2 rounded-xl text-sm font-medium bg-green-600 text-white hover:bg-green-700 transition disabled:opacity-50"
                    >
                        {updatingPassword ? t.dashboard.changing : t.dashboard.changePassword}
                    </button>
                </form>
            </div>
            <TwoFactorSecuritySection
                user={user}
                settings={twoFactorSettings}
                t={t.dashboard.security}
            />
        </div>
    );
}
