import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getMyArticles } from './blogService';

const { mockGet } = vi.hoisted(() => ({
    mockGet: vi.fn(),
}));

vi.mock('./api', () => ({
    default: {
        get: mockGet,
    },
    publicApi: {
        get: vi.fn(),
    },
}));

describe('getMyArticles', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('appelle la route du profil et renvoie les articles reçus', async () => {
        const articles = [{ slug: 'mon-article' }];

        mockGet.mockResolvedValue({ data: articles });

        await expect(getMyArticles()).resolves.toEqual(articles);
        expect(mockGet).toHaveBeenCalledWith('/users/me/articles/');
    });
});