import { renderHook, waitFor } from '@testing-library/react';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import {
    getMyFavorites,
    type Article,
} from '../services/blogService';
import { useUserFavorites } from './useUserFavorites';

vi.mock('../services/blogService', () => ({
    getMyFavorites: vi.fn(),
}));

const mockGetMyFavorites = vi.mocked(getMyFavorites);

const favorite: Article = {
    author: {
        id: 'user-123',
        first_name: 'Ada',
        last_name: 'Lovelace',
    },
    title: 'Un article favori',
    content: 'Contenu de test.',
    slug: 'un-article-favori',
    favorites_count: 1,
    is_favorite: true,
    created_at: '2026-11-22T10:00:00Z',
    updated_at: '2026-11-22T10:00:00Z',
};

describe('useUserFavorites', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('charge et expose les favoris renvoyés par le service', async () => {
        mockGetMyFavorites.mockResolvedValue([favorite]);

        const { result } = renderHook(() => useUserFavorites());

        // Au premier rendu, l'effet n'a pas encore reçu la réponse.
        expect(result.current.loadingFavorites).toBe(true);
        expect(result.current.favorites).toEqual([]);

        await waitFor(() => {
            expect(result.current.loadingFavorites).toBe(false);
        });

        expect(mockGetMyFavorites).toHaveBeenCalledTimes(1);
        expect(result.current.favorites).toEqual([favorite]);
        expect(result.current.favoritesError).toBeNull();
    });

    it('expose une erreur si le chargement échoue', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
        mockGetMyFavorites.mockRejectedValue(new Error('Erreur réseau'));

        const { result } = renderHook(() => useUserFavorites());

        await waitFor(() => {
            expect(result.current.loadingFavorites).toBe(false);
        });

        expect(result.current.favorites).toEqual([]);
        expect(result.current.favoritesError).toBe(
            'Erreur lors du chargement des favoris',
        );
    });
});