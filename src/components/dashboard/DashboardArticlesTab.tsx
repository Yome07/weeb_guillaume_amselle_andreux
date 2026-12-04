import type { Article } from '../../services/blogService';
import type { Translations } from '../../context/LanguageContext';
import {Link} from "react-router-dom";

interface DashboardArticlesTabProps {
    articles: Article[];
    loadingArticles: boolean;
    articlesError: 'load' | 'delete' | null;
    deletingSlug: string | null;
    articleActionMessage: 'deleted' | null;
    onRequestDelete: (slug: string) => void;
    language: 'fr' | 'en';
    t: Translations;
}

export function DashboardArticlesTab({
     articles,
     loadingArticles,
     articlesError,
     deletingSlug,
     articleActionMessage,
     onRequestDelete,
     language,
     t,
     }: DashboardArticlesTabProps) {
    return (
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
                                onClick={() => onRequestDelete(article.slug)}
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
    );
}
