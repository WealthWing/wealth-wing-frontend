import { configureStore } from '@reduxjs/toolkit';
import type { TransactionsByNameResponse } from 'data/api-definitions';
import {
	isCompleteMerchantOverview,
	merchantCurrency,
	merchantHistoryPeriods,
	merchantOverviewRequest,
	merchantYearComparison
} from 'router/transactions/merchant-history-query';
import {
	readTransactionCriteria,
	readTransactionsPage,
	transactionsRequest,
	transactionsSearch,
	transactionSummaryRequest
} from 'router/transactions/transactions-query';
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

const fetchMock = vi.fn<[Request], Promise<Response>>(async () => Response.json(response));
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

	it('combines ledger search and account filters before requesting a page', async () => {
		const store = configureStore({
			reducer: { [transactionsApi.reducerPath]: transactionsApi.reducer },
			middleware: (getDefaultMiddleware) =>
				getDefaultMiddleware().concat(transactionsApi.middleware)
		});
		const accountId = '11111111-2222-4333-8444-555555555555';
		const categoryId = 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee';
		const criteria = readTransactionCriteria(
			new URLSearchParams({
				q: 'Coffee & tea',
				account: accountId,
				category: categoryId,
				from: '2026-11-01',
				to: '2026-11-30',
				sort: 'asc'
			})
		);
		const result = await store.dispatch(
			transactionsApi.endpoints.getAllTransactions.initiate(transactionsRequest(criteria, 2))
		);

		expect(result.data).toEqual(response);
		expect(fetchMock).toHaveBeenCalledOnce();
		const { searchParams } = new URL(fetchMock.mock.calls[0][0].url);
		expect(searchParams.get('search')).toBe('Coffee & tea');
		expect(searchParams.getAll('account_ids')).toEqual([accountId]);
		expect(searchParams.getAll('category_ids')).toEqual([categoryId]);
		expect(searchParams.get('from_date')).toBe('2026-11-01T00:00:00Z');
		expect(searchParams.get('to_date')).toBe('2026-11-30T23:59:59.999999Z');
		expect(searchParams.get('page')).toBe('2');
		expect(searchParams.get('page_size')).toBe('25');
		expect(searchParams.get('sort_by')).toBe('date');
		expect(searchParams.get('sort_order')).toBe('asc');
		const shareable = new URLSearchParams(transactionsSearch(criteria, 2));
		expect(readTransactionCriteria(shareable)).toEqual(criteria);
		expect(readTransactionsPage(shareable.get('page'))).toBe(2);
	});
});

it('defaults invalid or absent date ranges to the last six months', () => {
	const today = new Date(2026, 11, 3);
	const invalidRanges = [
		'',
		'from=2026-11-01',
		'from=2026-11-31&to=2026-12-12',
		'from=2026-12-03&to=2026-12-01'
	];
	invalidRanges.forEach((search) => {
		const criteria = readTransactionCriteria(new URLSearchParams(search), today);
		expect(criteria).toMatchObject({ from: '2026-06-03', to: '2026-12-03', sort: 'desc' });
	});
});

it('clamps the six-month default to the last day of a shorter month', () => {
	const criteria = readTransactionCriteria(new URLSearchParams(), new Date(2024, 7, 31));
	expect(criteria).toMatchObject({ from: '2024-02-29', to: '2024-08-31' });
	expect(transactionsRequest(criteria, 1)).toMatchObject({
		from_date: '2024-02-29T00:00:00Z',
		to_date: '2024-08-31T23:59:59.999999Z'
	});
	expect(transactionSummaryRequest(criteria)).toMatchObject({
		from_date: '2024-02-29',
		to_date: '2024-08-31'
	});
});

it('requests KPI totals using the date and account scope', async () => {
	const store = configureStore({
		reducer: { [transactionsApi.reducerPath]: transactionsApi.reducer },
		middleware: (getDefaultMiddleware) =>
			getDefaultMiddleware().concat(transactionsApi.middleware)
	});
	const criteria = readTransactionCriteria(
		new URLSearchParams(
			'from=2026-11-01&to=2026-11-30&account=11111111-2222-4333-8444-555555555555&q=Coffee&category=category&sort=asc'
		)
	);
	await store.dispatch(
		transactionsApi.endpoints.getTransactionLedgerSummary.initiate(
			transactionSummaryRequest(criteria)
		)
	);
	expect(fetchMock).toHaveBeenCalledOnce();
	const url = new URL(fetchMock.mock.calls[0][0].url);
	expect(url.pathname).toBe('/transaction/ledger-summary');
	expect(Object.fromEntries(url.searchParams.entries())).toEqual({
		from_date: '2026-11-01',
		to_date: '2026-11-30',
		account_id: '11111111-2222-4333-8444-555555555555'
	});
});

const namedHistory = (
	title: string,
	currencies: Array<string | null>
): TransactionsByNameResponse => ({
	meta: { title, period: {}, total_transactions: currencies.length },
	stats: {
		total_spent: 12 * currencies.length,
		average_per_month: currencies.length,
		min_single_charge: 12,
		max_single_charge: 12
	},
	transactions: currencies.map((currency, index) => ({
		uuid: String(index),
		title,
		amount: -1200,
		currency,
		category_id: 'category',
		type: 'expense',
		subscription_candidate: false,
		user_id: 'user'
	}))
});

it('requests a bounded by-name overview and paginates the full history independently', async () => {
	const store = configureStore({
		reducer: { [transactionsApi.reducerPath]: transactionsApi.reducer },
		middleware: (getDefaultMiddleware) =>
			getDefaultMiddleware().concat(transactionsApi.middleware)
	});
	const title = 'Music & Audio';
	const { current } = merchantHistoryPeriods('2026-11-30T00:00:00Z');
	fetchMock
		.mockResolvedValueOnce(Response.json(namedHistory(title, ['USD'])))
		.mockResolvedValueOnce(Response.json(namedHistory(title, Array<string>(25).fill('USD'))))
		.mockResolvedValueOnce(Response.json(namedHistory(title, ['USD'])));

	await store.dispatch(
		transactionsApi.endpoints.getTransactionsByName.initiate(
			merchantOverviewRequest(title, current, true)
		)
	);
	await store.dispatch(transactionsApi.endpoints.getTransactionHistory.initiate(title));
	const second = await store.dispatch(
		transactionsApi.endpoints.getTransactionHistory.initiate(title, { direction: 'forward' })
	);

	const queries = fetchMock.mock.calls.map(([request]) => new URL(request.url));
	expect(queries.map((url) => url.pathname)).toEqual(
		Array<string>(3).fill('/transaction/by-name')
	);
	expect(Object.fromEntries(queries[0].searchParams)).toEqual({
		title,
		from_date: '2025-12-01T00:00:00Z',
		to_date: '2026-11-30T23:59:59.999999Z',
		page: '1',
		page_size: '500',
		sort_by: 'date',
		sort_order: 'desc',
		include_year_comparison: 'true'
	});
	expect(queries[1].searchParams.has('from_date')).toBe(false);
	expect(queries[1].searchParams.get('include_year_comparison')).toBe('false');
	expect(queries[2].searchParams.get('page')).toBe('2');
	expect(second.data?.pages.map((page) => page.transactions.length)).toEqual([25, 1]);
	expect(second.hasNextPage).toBe(false);
});

it('avoids server leap-day comparisons and aggregates complete single-currency periods', () => {
	const { current, previous } = merchantHistoryPeriods('2024-02-29T00:00:00Z');
	expect(current).toEqual({ from: '2023-03-01', to: '2024-02-29' });
	expect(previous).toEqual({ from: '2022-03-01', to: '2023-02-28' });
	expect(merchantOverviewRequest('Music', current, true).include_year_comparison).toBe(false);

	const currentPeriod = namedHistory('Music', ['USD', 'USD']);
	const priorPeriod = namedHistory('Music', ['USD']);
	expect(merchantCurrency(currentPeriod)).toBe('USD');
	expect(merchantCurrency(namedHistory('Music', ['USD', null]))).toBeUndefined();
	expect(isCompleteMerchantOverview(namedHistory('Music', Array<string>(500).fill('USD')))).toBe(
		false
	);
	expect(merchantYearComparison(currentPeriod, priorPeriod, 'USD')).toMatchObject({
		difference: 12,
		percentage_change: 100
	});
	expect(
		merchantYearComparison(currentPeriod, namedHistory('Music', ['EUR']), 'USD')
	).toBeUndefined();
});
