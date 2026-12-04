import { useParams, Link, useLocation } from 'react-router-dom';
import { useArticleDetail } from '../hooks/useArticleDetail';
import { useArticleActions } from '../hooks/useArticleActions';
import ConfirmModal from '../components/ui/ConfirmModal';
import ArticleForm from '../components/ui/ArticleForm';
import { useAuth } from '../context/AuthContext';
import { FaHeart, FaRegHeart } from 'react-icons/fa';
import { useLanguage } from '../context/LanguageContext';

/**
 * Page détail d'un article (publique)
 * Affiche le contenu complet d'un article avec auteur et dates
 */
function ArticleDetail() {
    const { t, language } = useLanguage();
    const { slug } = useParams<{ slug: string }>();
    const { state } = useAuth();
    const isAuthenticated = Boolean(state.user?.is_active);
    const { article, isLoading, error } = useArticleDetail(slug ?? '', isAuthenticated,);

    const {
        isDeleting,
        deleteError,
        successMessage,
        isModalOpen,
        setIsModalOpen,
        handleDelete,
        isEditing,
        editTitle,
        editContent,
        isSaving,
        editError,
        editErrors,
        setEditTitle,
        setEditContent,
        setIsEditing,
        handleEditStart,
        handleEditSave,
        displayArticle,
        canManageArticle,
        isUpdatingFavorite,
        favoriteError,
        handleToggleFavorite,
    } = useArticleActions({ slug: slug ?? '', article, t });

    const location = useLocation();

    return (
        <>
            {/* Modale de confirmation suppression */}
            <ConfirmModal
                isOpen={isModalOpen}
                title={t.articleDetail.deleteTitle}
                message={t.articleDetail.deleteConfirm}
                confirmLabel={t.articleDetail.delete}
                cancelLabel={t.common.cancel}
                onConfirm={handleDelete}
                onCancel={() => setIsModalOpen(false)}
            />

            {/* Lien retour */}
            <div className="max-w-4xl mx-auto mb-6">
                <Link to="/blog" className="text-purple-light hover:underline text-sm">
                    ← {t.common.backToArticles}
                </Link>
            </div>

            {/* État chargement */}
            {isLoading && (
                    <p className="text-white text-center">{t.articleDetail.loading}</p>
            )}

            {/* Erreur */}
            {error && (
                <p className="text-red-400 text-center">{t.articleDetail.loadError}</p>
            )}

            {/* Message de succès suppression */}
            {successMessage && (
                <div className="w-full max-w-4xl mx-auto p-8 border-2 border-purple-light rounded-3xl bg-purple-dark text-center">
                    <p className="text-green-400 text-lg font-medium mb-6">✓ {t.articleDetail.deleteSuccess}</p>
                    <Link to="/blog" className="text-purple-light hover:underline text-sm">
                        {t.common.backToArticles}
                    </Link>
                </div>
            )}

            {/* Contenu de l'article */}
            {!isLoading && !error && displayArticle && !successMessage && (
                <div className="w-full max-w-4xl mx-auto p-8 lg:p-12 border-2 border-purple-light rounded-3xl bg-purple-dark">

                    {isEditing ? (
                        /* ===== MODE ÉDITION ===== */
                        <ArticleForm
                            title={editTitle}
                            content={editContent}
                            errors={editErrors}
                            apiError={editError}
                            isLoading={isSaving}
                            submitLabel={t.articleForm.save}
                            labels={t.articleForm}
                            onTitleChange={setEditTitle}
                            onContentChange={setEditContent}
                            onSubmit={handleEditSave}
                            onCancel={() => setIsEditing(false)}
                        />
                    ) : (
                        /* ===== MODE LECTURE ===== */
                        <>
                            {/* Titre et actions de l’article */}
                            <div className="mb-6 flex flex-col gap-3">
                                <h1 className="wrap-break-word text-white font-extrabold text-3xl lg:text-5xl">
                                    {displayArticle.title}
                                </h1>

                                {/* Ligne favoris */}
                                <div className="flex items-center gap-3">
                                    {isAuthenticated ? (
                                        <button
                                            type="button"
                                            onClick={handleToggleFavorite}
                                            disabled={isUpdatingFavorite}
                                            aria-pressed={displayArticle.is_favorite}
                                            aria-label={
                                                isUpdatingFavorite
                                                    ? t.articleDetail.favoriteUpdating
                                                    : displayArticle.is_favorite
                                                        ? `${t.articleDetail.removeFavorite} (${displayArticle.favorites_count})`
                                                        : `${t.articleDetail.addFavorite} (${displayArticle.favorites_count})`
                                            }
                                            title={
                                                displayArticle.is_favorite
                                                ? t.articleDetail.removeFavorite
                                                    : t.articleDetail.addFavorite
                                            }
                                            className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-sm font-medium transition
                    disabled:cursor-not-allowed disabled:opacity-50
                    ${
                                                displayArticle.is_favorite
                                                    ? 'border-rose-400/40 bg-rose-400/10 text-rose-300 hover:bg-rose-400/20'
                                                    : 'border-purple-light text-purple-light hover:bg-purple-light hover:text-blue-gray-900'
                                            }`}
                                        >
                                            {isUpdatingFavorite ? (
                                                <span aria-hidden="true">…</span>
                                            ) : displayArticle.is_favorite ? (
                                                <FaHeart aria-hidden="true" />
                                            ) : (
                                                <FaRegHeart aria-hidden="true" />
                                            )}

                                            <span
                                                aria-hidden="true"
                                                className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-white/10 px-1 text-xs"
                                            >
                    {displayArticle.favorites_count}
                </span>
                                        </button>
                                    ) : (
                                        !state.isLoading && (
                                            <Link
                                                to="/login"
                                                state={{
                                                    returnTo: `${location.pathname}${location.search}`
                                                }}
                                                className="text-sm text-purple-light underline underline-offset-4 transition hover:text-white"
                                            >
                                                {t.articleDetail.loginToFavorite}
                                            </Link>
                                        )
                                    )}
                                </div>

                                {/* Ligne Modifier / Supprimer */}
                                {canManageArticle && (
                                    <div className="flex items-center gap-4">
                                        <button
                                            type="button"
                                            onClick={handleEditStart}
                                            className="text-purple-light hover:text-white text-sm font-medium transition"
                                        >
                                            {t.articleDetail.edit}
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => setIsModalOpen(true)}
                                            disabled={isDeleting}
                                            className="text-red-400 hover:text-red-300 text-sm font-medium transition disabled:opacity-50"
                                        >
                                            {isDeleting ? t.articleDetail.deleting : t.articleDetail.delete}
                                        </button>
                                    </div>
                                )}

                                {favoriteError && (
                                    <p role="alert" className="text-sm text-red-400">
                                        {favoriteError}
                                    </p>
                                )}
                            </div>

                            {/* Méta : auteur + dates */}
                            <div className="flex flex-col gap-1 mb-8 text-sm text-gray-400">
                                <p>
                                    {t.common.by}{' '}
                                    <span className="text-purple-light font-medium">
                                        {displayArticle.author.first_name} {displayArticle.author.last_name}
                                    </span>
                                </p>
                                <p>
                                    {t.articleDetail.publishedOn}{' '}
                                    {new Date(displayArticle.created_at).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-GB', {
                                        year: 'numeric', month: 'long', day: 'numeric',
                                    })}
                                    {displayArticle.updated_at !== displayArticle.created_at && (
                                        <span>
                                            {' '}· {t.articleDetail.updatedOn}{' '}
                                            {new Date(displayArticle.updated_at).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-GB', {
                                                year: 'numeric', month: 'long', day: 'numeric',
                                            })}
                                        </span>
                                    )}
                                </p>
                            </div>

                            {/* Erreur suppression */}
                            {deleteError && (
                                <p className="text-red-400 text-sm mb-4">{deleteError}</p>
                            )}

                            {/* Séparateur */}
                            <hr className="border-purple-light mb-8 opacity-30" />

                            {/* Contenu */}
                            <div className="text-gray-200 leading-relaxed whitespace-pre-wrap">
                                {displayArticle.content}
                            </div>
                        </>
                    )}
                </div>
            )}
        </>
    );
}

export default ArticleDetail;
