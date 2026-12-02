import { useState, useEffect } from 'react';
import { getArticle, Article } from '../services/blogService';

interface UseArticleDetailReturn {
    article: Article | null;
    isLoading: boolean;
    error: string | null;
}

interface ArticleDetailResult {
    slug: string;
    isAuthenticated: boolean;
    article: Article | null;
    error: string | null;
}

/**
 * Hook pour récupérer le détail d'un article par son id
 *
 * @returns {UseArticleDetailReturn} - État et fonctions pour gérer le détail de l'article
 */
export function useArticleDetail(slug: string, isAuthenticated: boolean): UseArticleDetailReturn {
    const [result, setResult] = useState<ArticleDetailResult | null>(null);

    useEffect(() => {
        if (!slug) return;
        let cancelled = false;

        getArticle(slug, isAuthenticated)
            .then((data) => {
                if (cancelled) return;
                setResult({
                    slug,
                    isAuthenticated,
                    article: data,
                    error: null,
                });
            })
            .catch((err) => {
                if (cancelled) return;

                setResult({
                    slug,
                    isAuthenticated,
                    article: null,
                    error: err.message,
                });
            });

        return () => { cancelled = true; };
    }, [slug, isAuthenticated]);

    const hasCurrentResult =
        result?.slug === slug &&
        result.isAuthenticated === isAuthenticated;

    return {
        article: hasCurrentResult ? result.article : null,
        error: hasCurrentResult ? result.error : null,
        isLoading: Boolean(slug) && !hasCurrentResult,
    };
}