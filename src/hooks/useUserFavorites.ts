import { useState, useEffect } from 'react';
import { Article, getMyFavorites } from '../services/blogService';

interface UseUserFavoritesReturn {
    favorites: Article[];
    loadingFavorites: boolean;
    favoritesError: string | null;
}

export function useUserFavorites(): UseUserFavoritesReturn {
    const [favorites, setFavorites] = useState<Article[]>([]);
    const [loadingFavorites, setLoadingFavorites] = useState<boolean>(true);
    const [favoritesError, setFavoritesError] = useState<string | null>(null);

    // charger les favoris au montage
    useEffect(() => {
        let cancelled: boolean = false;

        getMyFavorites()
            .then((userFavorites) => {
                if (cancelled) return;
                setFavorites(userFavorites);
            })
            .catch((error) => {
                if (cancelled) return;
                setFavoritesError('Erreur lors du chargement des favoris');
                console.error(error);
            })
            .finally(() => {
                if (cancelled) return;
                setLoadingFavorites(false);
            });

        return () => {
            cancelled = true;
        };
    }, []);

    return {
        favorites,
        loadingFavorites,
        favoritesError,
    };
}