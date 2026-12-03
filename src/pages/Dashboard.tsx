import {useAuth} from "../context/AuthContext.tsx";
import {useState} from "react";
import ConfirmModal from "../components/ui/ConfirmModal.tsx";
import {Link} from "react-router-dom";
import {useUserArticles} from "../hooks/useUserArticles.ts";
import {useUserProfile} from "../hooks/useUserProfile.ts";
import {useUserFavorites} from "../hooks/useUserFavorites.ts";
import { useLanguage } from "../context/LanguageContext.tsx";
import { useTwoFactorSettings } from '../hooks/useTwoFactorSettings.ts';
import { QRCodeSVG } from 'qrcode.react';

type DashboardTab = 'articles' | 'favorites' | 'informations';

function Dashboard()
    {
        const { state, dispatch } = useAuth();
        const { t, language } = useLanguage();
        const [activeTab, setActiveTab] = useState<DashboardTab>('articles');

        const {
            articles,
            loadingArticles,
            articlesError,
            deletingSlug,
            articleToDelete,
            articleActionMessage,
            setArticleToDelete,
            handleDeleteArticle,
        } = useUserArticles();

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
        } = useUserProfile(state.user, dispatch, t.dashboard);

        const {
            favorites,
            loadingFavorites,
            favoritesError,
        } = useUserFavorites();

        const {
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
        } = useTwoFactorSettings(
            state.user,
            dispatch,
            t.dashboard.security,
        );

        const tabClass = (tab: DashboardTab) =>
            `px-6 py-2 rounded-xl text-sm font-medium transition ${
                activeTab === tab
                    ? 'bg-purple-600 text-white'
                    : 'border-2 border-purple-light text-white hover:bg-purple-light hover:text-blue-gray-900'
            }`;

        return (
            <>
                {/* Modale confirmation suppression article */}
                <ConfirmModal
                    isOpen={!!articleToDelete}
                    title={t.dashboard.deleteTitle}
                    message={t.dashboard.deleteConfirm}
                    confirmLabel={t.dashboard.delete}
                    cancelLabel={t.common.cancel}
                    onConfirm={handleDeleteArticle}
                    onCancel={() => setArticleToDelete(null)}
                />

                {/* En-tête */}
                <div className="text-center mb-8 lg:mb-12 max-w-4xl mx-auto">
                    <h1 className="text-white font-extrabold text-4xl mb-6 lg:text-6xl">
                        {t.dashboard.title}
                    </h1>
                    <p className="text-white lg:text-lg">
                        {t.dashboard.welcome} {state.user?.first_name} — {t.dashboard.description}
                    </p>
                </div>

                {/* Statistiques */}
                {/*<div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                    <div className="p-6 border-2 border-purple-light rounded-3xl bg-purple-dark text-center">
                        <p className="text-gray-400 text-sm mb-2">Mes articles</p>
                        <p className="text-white font-extrabold text-4xl">{articles.length}</p>
                    </div>
                    <div className="p-6 border-2 border-purple-light rounded-3xl bg-purple-dark text-center">
                        <p className="text-gray-400 text-sm mb-2">Inscrit depuis</p>
                        <p className="text-white font-extrabold text-lg">
                            {state.user ? new Date(state.user.date_joined || Date.now()).toLocaleDateString('fr-FR', {
                                year: 'numeric', month: 'long', day: 'numeric',
                            }) : '-'}
                        </p>
                    </div>
                </div>*/}

                {/* Onglets */}
                <div className="max-w-4xl mx-auto flex gap-4 mb-8">
                    <button className={tabClass('articles')} onClick={() => setActiveTab('articles')}>
                        {t.dashboard.articlesTab}
                    </button>
                    <button className={tabClass('favorites')} onClick={() => setActiveTab('favorites')}>
                        {t.dashboard.favoritesTab}
                    </button>
                    <button className={tabClass('informations')} onClick={() => setActiveTab('informations')}>
                        {t.dashboard.informationTab}
                    </button>
                </div>

                {/* ===== ONGLET ARTICLES ===== */}
                {activeTab === 'articles' && (
                    <div className="max-w-4xl mx-auto flex flex-col gap-4">
                        {articleActionMessage && (
                            <p className="text-green-400 text-sm text-center">{t.dashboard.deleteSuccess}</p>
                        )}
                        {articlesError && (
                            <p className="text-red-400 text-center">{articlesError === 'load' ? t.dashboard.articlesError : t.dashboard.deleteError}</p>
                        )}
                        {loadingArticles && (
                            <p className="text-white text-center">{t.dashboard.loadingArticles}</p>
                        )}
                        {!loadingArticles && !articlesError && articles.length === 0 && (
                            <p className="text-white text-center">{t.dashboard.emptyArticles} <Link to="/blog/new" className="text-purple-light hover:text-white">{t.dashboard.createArticle}</Link></p>
                        )}
                        {articles.map((article) => (
                            <div
                                key={article.slug}
                                className="p-6 border-2 border-purple-light rounded-3xl bg-purple-dark"
                            >
                                <div className="flex justify-between items-start gap-4 mb-2">
                                    <h2 className="text-white font-bold text-lg">{article.title}</h2>
                                    <div className="flex items-center gap-4 shrink-0">
                                        <Link
                                            to={`/blog/${article.slug}`}
                                            className="text-purple-light hover:text-white text-sm transition"
                                        >
                                            {t.dashboard.view}
                                        </Link>
                                        <button
                                            onClick={() => setArticleToDelete(article.slug)}
                                            disabled={deletingSlug === article.slug}
                                            className="text-red-400 hover:text-red-300 text-sm transition disabled:opacity-50"
                                        >
                                            {deletingSlug === article.slug ? t.common.deleting : t.dashboard.delete}
                                        </button>
                                    </div>
                                </div>
                                <p className="text-gray-400 text-sm mb-2">
                                    {new Date(article.created_at).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-GB', {
                                        year: 'numeric', month: 'long', day: 'numeric',
                                    })}
                                </p>
                                <p className="text-gray-300 line-clamp-2">{article.content}</p>
                            </div>
                        ))}
                    </div>
                )}

                {/* ===== ONGLET FAVORIS ===== */}
                {activeTab === 'favorites' && (
                    <div className="max-w-4xl mx-auto flex flex-col gap-4">
                        {favoritesError && (
                            <p className="text-red-400 text-center">{t.dashboard.favoritesError}</p>
                        )}

                        {loadingFavorites && (
                            <p className="text-white text-center">
                            {t.dashboard.loadingFavorites}
                            </p>
                            )}

                        {!loadingFavorites && !favoritesError && favorites.length === 0 && (
                            <p className="text-white text-center">
                            {t.dashboard.emptyFavorites}
                            </p>
                            )}

                        {!loadingFavorites && !favoritesError && favorites.map((favorite) => (
                            <div
                                key={favorite.slug}
                                className="bg-white/10 border border-white/10 rounded-xl p-6 hover:border-purple-light/50 transition"
                            >
                                <h3 className="text-xl font-semibold text-white mb-2">
                                    <Link
                                        to={`/blog/${favorite.slug}`}
                                        className="hover:text-purple-light transition"
                                    >
                                        {favorite.title}
                                    </Link>
                                </h3>

                                <p className="text-gray-400 text-sm mb-2">
                                    {t.common.by} {favorite.author.first_name} {favorite.author.last_name}
                                </p>

                                <p className="text-gray-400 text-sm mb-2">
                                    {new Date(favorite.created_at).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-GB', {
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric',
                                    })}
                                </p>

                                <p className="text-gray-300 line-clamp-2">
                                    {favorite.content}
                                </p>
                            </div>
                        ))}
                    </div>
                )}

                {/* ===== ONGLET INFORMATIONS ===== */}
                {activeTab === 'informations' && (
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
                        <div className="p-6 border-2 border-purple-light rounded-3xl bg-purple-dark">
                            <h2 className="text-white font-bold text-lg mb-4">
                                {t.dashboard.security.title}
                            </h2>

                            <p className="text-white mb-4">
                                {state.user?.is_two_factor_enabled
                                    ? t.dashboard.security.enabled
                                    : t.dashboard.security.disabled}
                            </p>

                            {message && (
                                <p className="text-green-400 text-sm mb-4" role="status">
                                    {message}
                                </p>
                            )}

                            {error && (
                                <p className="text-red-400 text-sm mb-4" role="alert">
                                    {error}
                                </p>
                            )}

                            {state.user?.is_two_factor_enabled ? (
                                // Formulaire de désactivation
                                <form
                                    onSubmit={handleDisable}
                                    noValidate
                                    className="space-y-4"
                                >
                                    <div>
                                        <label
                                            htmlFor="two-factor-disable-code"
                                            className="block text-gray-400 text-sm mb-1"
                                        >
                                            {t.dashboard.security.codeLabel}
                                        </label>

                                        <input
                                            id="two-factor-disable-code"
                                            type="text"
                                            inputMode="numeric"
                                            autoComplete="one-time-code"
                                            maxLength={6}
                                            value={code}
                                            onChange={(event) => setCode(event.target.value)}
                                            aria-invalid={Boolean(error)}
                                            className="w-full bg-blue-gray-900 border border-purple-light rounded-xl px-4 py-2 text-white focus:outline-none focus:border-purple-600"
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={isLoading}
                                        className="px-6 py-2 rounded-xl text-sm font-medium bg-red-600 text-white hover:bg-red-700 transition disabled:opacity-50"
                                    >
                                        {isLoading
                                            ? t.dashboard.security.disabling
                                            : t.dashboard.security.confirmDisable}
                                    </button>
                                </form>
                            ) : setupData ? (
                                // QR code, secret et formulaire de confirmation
                                <div className="space-y-4">
                                    <p className="text-white">
                                        {t.dashboard.security.setupInstructions}
                                    </p>

                                    <div className="inline-block rounded-xl bg-white p-4">
                                        <QRCodeSVG
                                            value={setupData.provisioning_uri}
                                            size={260}
                                            title={t.dashboard.security.qrTitle}
                                        />
                                    </div>

                                    <p className="text-white">
                                        {t.dashboard.security.manualKey}
                                    </p>

                                    <code className="block break-all text-white">
                                        {setupData.secret}
                                    </code>

                                    <form
                                        onSubmit={handleConfirmSetup}
                                        noValidate
                                        className="space-y-4"
                                    >
                                        <div>
                                            <label
                                                htmlFor="two-factor-setup-code"
                                                className="block text-gray-400 text-sm mb-1"
                                            >
                                                {t.dashboard.security.codeLabel}
                                            </label>

                                            <input
                                                id="two-factor-setup-code"
                                                type="text"
                                                inputMode="numeric"
                                                autoComplete="one-time-code"
                                                maxLength={6}
                                                value={code}
                                                onChange={(event) => setCode(event.target.value)}
                                                aria-invalid={Boolean(error)}
                                                className="w-full bg-blue-gray-900 border border-purple-light rounded-xl px-4 py-2 text-white focus:outline-none focus:border-purple-600"
                                            />
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={isLoading}
                                            className="px-6 py-2 rounded-xl text-sm font-medium bg-purple-600 text-white hover:bg-purple-700 transition disabled:opacity-50"
                                        >
                                            {isLoading
                                                ? t.dashboard.security.confirming
                                                : t.dashboard.security.confirmEnable}
                                        </button>

                                        <button
                                            type="button"
                                            onClick={cancelSetup}
                                            disabled={isLoading}
                                            className="ml-3 text-white underline disabled:opacity-50"
                                        >
                                            {t.dashboard.security.cancel}
                                        </button>
                                    </form>
                                </div>
                            ) : (
                                // Bouton pour démarrer la configuration
                                <button
                                    type="button"
                                    onClick={handleStartSetup}
                                    disabled={isLoading}
                                    className="px-6 py-2 rounded-xl text-sm font-medium bg-purple-600 text-white hover:bg-purple-700 transition disabled:opacity-50"
                                >
                                    {isLoading
                                        ? t.dashboard.security.settingUp
                                        : t.dashboard.security.enable}
                                </button>
                            )}
                        </div>
                    </div>
                )}
            </>
        );

    }
export default Dashboard;
