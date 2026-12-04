import { configureStore } from '@reduxjs/toolkit';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('router/auth/auth-helpers', () => ({
	getAuthTokens: async () => ({ tokenId: 'test-token' })
}));

const response = {
	transactions: [],
	has_more: true,
	total_pages: 2,
	total_count: 3
};

const fetchMock = vi.fn(async (_request: Request) => Response.json(response));
let transactionsApi: typeof import('./transactions').transactionsApi;

beforeAll(async () => {
	vi.stubEnv('VITE_API_URL', 'http://localhost:8000');
	vi.stubGlobal('fetch', fetchMock);
	({ transactionsApi } = await import('./transactions'));
});

beforeEach(() => {
	fetchMock.mockClear();
});

afterAll(() => {
	vi.unstubAllEnvs();
	vi.unstubAllGlobals();
});

describe('getAllTransactions', () => {
	it('sends filters as query parameters and returns pagination metadata', async () => {
		const store = configureStore({
			reducer: { [transactionsApi.reducerPath]: transactionsApi.reducer },
			middleware: (getDefaultMiddleware) =>
				getDefaultMiddleware().concat(transactionsApi.middleware)
		});
		const result = await store.dispatch(
			transactionsApi.endpoints.getAllTransactions.initiate({
				category_ids: ['first', 'second'],
				account_names: ['Checking & Savings'],
				merchant_search: 'Coffee shop',
				minimum_amount_cents: 0,
				maximum_amount_cents: null,
				page: 2,
				page_size: 25,
				sort_by: 'date'
			})
		);

		expect(result.data).toEqual(response);
		expect(fetchMock).toHaveBeenCalledOnce();
		const request = fetchMock.mock.calls[0][0];
		const url = new URL(request.url);
		expect(request.method).toBe('GET');
		expect(url.pathname).toBe('/transaction/all');
		expect(url.searchParams.getAll('category_ids')).toEqual(['first', 'second']);
		expect(url.searchParams.get('account_names')).toBe('Checking & Savings');
		expect(url.searchParams.get('merchant_search')).toBe('Coffee shop');
		expect(url.searchParams.get('minimum_amount_cents')).toBe('0');
		expect(url.searchParams.has('maximum_amount_cents')).toBe(false);
		expect(url.searchParams.get('page')).toBe('2');
		expect(url.searchParams.get('page_size')).toBe('25');
		expect(url.searchParams.get('sort_by')).toBe('date');
	});

	it('supports requests without filters', async () => {
		const store = configureStore({
			reducer: { [transactionsApi.reducerPath]: transactionsApi.reducer },
			middleware: (getDefaultMiddleware) =>
				getDefaultMiddleware().concat(transactionsApi.middleware)
		});
		const result = await store.dispatch(
			transactionsApi.endpoints.getAllTransactions.initiate(undefined)
		);

		expect(result.data).toEqual(response);
		const request = fetchMock.mock.calls[0][0];
		expect(new URL(request.url).search).toBe('');
	});
});
