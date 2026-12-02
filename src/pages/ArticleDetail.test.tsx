import { fireEvent, render, screen } from '@testing-library/react';
import {
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';
import {
    MemoryRouter,
    Route,
    Routes,
} from 'react-router-dom';

import type { Article } from '../services/blogService';
import { LanguageProvider } from '../context/LanguageContext';
import ArticleDetail from './ArticleDetail';

const mocks = vi.hoisted(() => ({
    getArticle: vi.fn(),
    addArticleFavorite: vi.fn(),
    removeArticleFavorite: vi.fn(),
    deleteArticle: vi.fn(),
    updateArticle: vi.fn(),
    dispatch: vi.fn(),
    authState: {
        user: {
            id: 'current-user',
            first_name: 'Camille',
            last_name: 'Martin',
            email: 'camille@example.com',
            is_staff: false,
            is_active: true,
        },
        isLoading: false,
    },
}));

vi.mock('../services/blogService', () => ({
    getArticle: mocks.getArticle,
    addArticleFavorite: mocks.addArticleFavorite,
    removeArticleFavorite: mocks.removeArticleFavorite,
    deleteArticle: mocks.deleteArticle,
    updateArticle: mocks.updateArticle,
}));

vi.mock('../context/AuthContext', () => ({
    useAuth: () => ({
        state: mocks.authState,
        dispatch: mocks.dispatch,
    }),
}));

const article: Article = {
    author: {
        id: 'author-456',
        first_name: 'Ada',
        last_name: 'Lovelace',
    },
    title: 'Un article à mettre en favori',
    content: 'Contenu de test.',
    slug: 'article-favori-test',
    favorites_count: 2,
    is_favorite: false,
    created_at: '2026-11-22T10:00:00Z',
    updated_at: '2026-11-22T10:00:00Z',
};

function renderArticleDetail() {
    return render(
        <MemoryRouter initialEntries={['/blog/article-favori-test']}>
            <LanguageProvider>
                <Routes>
                    <Route
                        path="/blog/:slug"
                        element={<ArticleDetail />}
                    />
                </Routes>
            </LanguageProvider>
        </MemoryRouter>,
    );
}

describe('ArticleDetail — bouton Favori', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mocks.getArticle.mockResolvedValue(article);
    });

    it('ajoute puis retire l’article des favoris et met à jour le bouton', async () => {
        mocks.addArticleFavorite.mockResolvedValue({
            message: 'Article ajouté aux favoris',
            is_favorite: true,
            favorites_count: 3,
        });

        mocks.removeArticleFavorite.mockResolvedValue({
            message: 'Article retiré des favoris',
            is_favorite: false,
            favorites_count: 2,
        });

        renderArticleDetail();

        const addButton = await screen.findByRole('button', {
            name: 'Ajouter aux favoris (2)',
        });

        expect(addButton.getAttribute('aria-pressed')).toBe('false');

        fireEvent.click(addButton);

        const removeButton = await screen.findByRole('button', {
            name: 'Retirer des favoris (3)',
        });

        expect(mocks.addArticleFavorite).toHaveBeenCalledWith(
            'article-favori-test',
        );

        expect(removeButton.getAttribute('aria-pressed')).toBe('true');

        fireEvent.click(removeButton);

        const updatedAddButton = await screen.findByRole('button', {
            name: 'Ajouter aux favoris (2)',
        });

        expect(mocks.removeArticleFavorite).toHaveBeenCalledWith(
            'article-favori-test',
        );
        expect(updatedAddButton.getAttribute('aria-pressed')).toBe('false');
    });

    it('affiche un message si l’ajout aux favoris échoue', async () => {
        mocks.addArticleFavorite.mockRejectedValue(
            new Error('Erreur réseau'),
        );

        renderArticleDetail();

        fireEvent.click(
            await screen.findByRole('button', {
                name: 'Ajouter aux favoris (2)',
            }),
        );

        expect(
            (await screen.findByRole('alert')).textContent,
        ).toContain(
            'Une erreur est survenue lors de la mise à jour des favoris',
        );
    });
});
