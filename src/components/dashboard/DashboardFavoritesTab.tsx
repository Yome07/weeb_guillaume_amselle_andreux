import { Link } from 'react-router-dom';

import type { Translations } from '../../context/LanguageContext';
import type { Article } from '../../services/blogService';

interface DashboardFavoritesTabProps {
    favorites: Article[];
    loadingFavorites: boolean;
    favoritesError: boolean;
    language: 'fr' | 'en';
    t: Translations;
}

export function DashboardFavoritesTab({
    favorites,
    loadingFavorites,
    favoritesError,
    language,
    t,
    }: DashboardFavoritesTabProps) {
    return (
        <div className="max-w-4xl mx-auto flex flex-col gap-4">
            {favoritesError && (
                <p className="text-red-400 text-center">
                    {t.dashboard.favoritesError}
                </p>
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

            {!loadingFavorites &&
                !favoritesError &&
                favorites.map((favorite) => (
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
                            {t.common.by} {favorite.author.first_name}{' '}
                            {favorite.author.last_name}
                        </p>

                        <p className="text-gray-400 text-sm mb-2">
                            {new Date(favorite.created_at).toLocaleDateString(
                                language === 'fr' ? 'fr-FR' : 'en-GB',
                                {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric',
                                },
                            )}
                        </p>

                        <p className="text-gray-300 line-clamp-2">
                            {favorite.content}
                        </p>
                    </div>
                ))}
        </div>
    );
}
