import { act, renderHook, waitFor } from '@testing-library/react';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import {
    deleteArticle,
    getMyArticles,
    type Article,
} from '../services/blogService';
import { useUserArticles } from './useUserArticles';

vi.mock('../services/blogService', () => ({
    getMyArticles: vi.fn(),
    deleteArticle: vi.fn(),
}));

const mockGetMyArticles = vi.mocked(getMyArticles);
const mockDeleteArticle = vi.mocked(deleteArticle);

const article: Article = {
    author: {
        id: 'user-123',
        first_name: 'Ada',
        last_name: 'Lovelace',
    },
    title: 'Mon article de test',
    content: 'Contenu de test.',
    slug: 'mon-article-de-test',
    favorites_count: 0,
    is_favorite: false,
    created_at: '2026-11-22T10:00:00Z',
    updated_at: '2026-11-22T10:00:00Z',
};

describe('useUserArticles', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('charge et expose les articles renvoyés par le service', async () => {
        let resolveArticles!: (articles: Article[]) => void;

        mockGetMyArticles.mockImplementation(
            () =>
                new Promise<Article[]>((resolve) => {
                    resolveArticles = resolve;
                }),
        );

        const { result } = renderHook(() => useUserArticles());

        expect(result.current.loadingArticles).toBe(true);
        expect(mockGetMyArticles).toHaveBeenCalledTimes(1);

        await act(async () => {
            resolveArticles([article]);
        });

        await waitFor(() => {
            expect(result.current.loadingArticles).toBe(false);
        });

        expect(result.current.articles).toEqual([article]);
        expect(result.current.articlesError).toBeNull();
    });

    it('expose une erreur si le chargement échoue', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
        mockGetMyArticles.mockRejectedValue(new Error('Erreur réseau'));

        const { result } = renderHook(() => useUserArticles());

        await waitFor(() => {
            expect(result.current.loadingArticles).toBe(false);
        });

        expect(result.current.articles).toEqual([]);
        expect(result.current.articlesError).toBe(
            'Erreur lors du chargement des articles',
        );
    });

    it('retire localement un article après sa suppression', async () => {
        mockGetMyArticles.mockResolvedValue([article]);
        mockDeleteArticle.mockResolvedValue(undefined);

        const { result } = renderHook(() => useUserArticles());

        await waitFor(() => {
            expect(result.current.articles).toEqual([article]);
        });

        act(() => {
            result.current.setArticleToDelete(article.slug);
        });

        await act(async () => {
            await result.current.handleDeleteArticle();
        });

        expect(mockDeleteArticle).toHaveBeenCalledWith(article.slug);
        expect(result.current.articles).toEqual([]);
        expect(result.current.articleActionMessage).toBe(
            'Article supprimé avec succès.',
        );
        expect(result.current.articleToDelete).toBeNull();
    });
});