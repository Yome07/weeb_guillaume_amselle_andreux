import { useState, useEffect } from 'react';
import { Article, getMyArticles, deleteArticle } from '../services/blogService';

interface UseUserArticlesReturn {
    articles: Article[];
    loadingArticles: boolean;
    articlesError: string | null;
    deletingSlug: string | null;
    articleToDelete: string | null;
    articleActionMessage: string | null;
    setArticleToDelete: (slug: string | null) => void;
    handleDeleteArticle: () => Promise<void>;
}

export function useUserArticles(): UseUserArticlesReturn {
    const [articles, setArticles] = useState<Article[]>([]);
    const [loadingArticles, setLoadingArticles] = useState(true);
    const [articlesError, setArticlesError] = useState<string | null>(null);
    const [articleActionMessage, setArticleActionMessage] = useState<string | null>(null);
    const [deletingSlug, setDeletingSlug] = useState<string | null>(null);
    const [articleToDelete, setArticleToDelete] = useState<string | null>(null);

    // Charger les articles au montage
    useEffect(() => {
        setLoadingArticles(true);
        setArticlesError(null);

        getMyArticles()
            .then((userArticles) => {
                setArticles(userArticles);
            })
            .catch((error) => {
                setArticlesError('Erreur lors du chargement des articles');
                console.error(error);
            })
            .finally(() => {
                setLoadingArticles(false);
            });
    }, []);

    const handleDeleteArticle = async () => {
        if (!articleToDelete) return;

        setDeletingSlug(articleToDelete);
        setArticleActionMessage(null);

        try {
            await deleteArticle(articleToDelete);
            setArticles(articles.filter((a) => a.slug !== articleToDelete));
            setArticleActionMessage('Article supprimé avec succès.');
            setArticleToDelete(null);
        } catch (error) {
            setArticlesError('Erreur lors de la suppression de l\'article');
            console.error(error);
        } finally {
            setDeletingSlug(null);
        }
    };

    return {
        articles,
        loadingArticles,
        articlesError,
        deletingSlug,
        articleToDelete,
        articleActionMessage,
        setArticleToDelete,
        handleDeleteArticle,
    };
}