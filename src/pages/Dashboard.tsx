import {useAuth} from "../context/AuthContext.tsx";
import {useState} from "react";
import ConfirmModal from "../components/ui/ConfirmModal.tsx";
import {useUserArticles} from "../hooks/useUserArticles.ts";
import {useUserProfile} from "../hooks/useUserProfile.ts";
import {useUserFavorites} from "../hooks/useUserFavorites.ts";
import { useLanguage } from "../context/LanguageContext.tsx";
import { useTwoFactorSettings } from '../hooks/useTwoFactorSettings.ts';
import { DashboardArticlesTab } from '../components/dashboard/DashboardArticlesTab.tsx';
import { DashboardFavoritesTab } from '../components/dashboard/DashboardFavoritesTab.tsx';
import {DashboardInformationTab} from "../components/dashboard/DashboardInformationTab.tsx";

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

        const profileSettings = useUserProfile(
            state.user,
            dispatch,
            t.dashboard,
        );

        const {
            favorites,
            loadingFavorites,
            favoritesError,
        } = useUserFavorites();

        const twoFactorSettings = useTwoFactorSettings(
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
                    <DashboardArticlesTab
                        articles={articles}
                        loadingArticles={loadingArticles}
                        articlesError={articlesError}
                        deletingSlug={deletingSlug}
                        articleActionMessage={articleActionMessage}
                        onRequestDelete={setArticleToDelete}
                        language={language}
                        t={t}
                    />
                )}

                {/* ===== ONGLET FAVORIS ===== */}
                {activeTab === 'favorites' && (
                    <DashboardFavoritesTab
                        favorites={favorites}
                        loadingFavorites={loadingFavorites}
                        favoritesError={favoritesError}
                        language={language}
                        t={t}
                    />
                )}

                {/* ===== ONGLET INFORMATIONS ===== */}
                {activeTab === 'informations' && (
                    <DashboardInformationTab
                        user={state.user}
                        profileSettings={profileSettings}
                        twoFactorSettings={twoFactorSettings}
                        t={t}
                    />
                )}
            </>
        );

    }
export default Dashboard;
