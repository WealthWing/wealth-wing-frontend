import { apiBase } from 'data/api-base';
import type {
	TransactionLedgerSummaryRequest,
	TransactionLedgerSummaryResponse,
	TransactionResponse,
	TransactionsAllRequest,
	TransactionsAllResponse,
	TransactionsByNameRequest,
	TransactionsByNameResponse,
	TransactionSummaryRequest,
	TransactionSummaryResponse
} from 'data/api-definitions';

const historyPageSize = 25;

export const transactionsApi = apiBase.injectEndpoints({
	endpoints: (builder) => ({
		getAllTransactions: builder.query<TransactionsAllResponse, TransactionsAllRequest | void>({
			query: (params) => {
				const searchParams = new URLSearchParams();

				Object.entries(params ?? {}).forEach(([key, value]) => {
					if (value == null) return;

					if (Array.isArray(value)) {
						value.forEach((item) => searchParams.append(key, item));
					} else {
						searchParams.append(key, String(value));
					}
				});

				const search = searchParams.toString();
				return {
					url: `/transaction/all${search ? `?${search}` : ''}`,
					method: 'GET'
				};
			}
		}),
		getTransactionLedgerSummary: builder.query<
			TransactionLedgerSummaryResponse,
			TransactionLedgerSummaryRequest
		>({
			query: (params) => ({ url: '/transaction/ledger-summary', method: 'GET', params })
		}),
		getTransactionsByName: builder.query<TransactionsByNameResponse, TransactionsByNameRequest>(
			{
				query: (params) => ({ url: '/transaction/by-name', method: 'GET', params })
			}
		),
		getTransactionById: builder.query<TransactionResponse, string>({
			query: (id) => ({ url: `/transaction/${encodeURIComponent(id)}`, method: 'GET' })
		}),
		getTransactionHistory: builder.infiniteQuery<TransactionsByNameResponse, string, number>({
			infiniteQueryOptions: {
				initialPageParam: 1,
				getNextPageParam: (lastPage, _pages, lastPageNumber) =>
					lastPage.transactions.length === historyPageSize
						? lastPageNumber + 1
						: undefined
			},
			query: ({ queryArg: title, pageParam: page }) => ({
				url: '/transaction/by-name',
				method: 'GET',
				params: {
					title,
					page,
					page_size: historyPageSize,
					sort_by: 'date',
					sort_order: 'desc',
					include_year_comparison: false
				} satisfies TransactionsByNameRequest
			})
		}),
		getTransactionSummary: builder.query<TransactionSummaryResponse, TransactionSummaryRequest>(
			{
				query: (params) => ({
					url: '/transaction/summary',
					method: 'GET',
					params
				})
			}
		)
	})
});

export const {
	useGetAllTransactionsQuery,
	useLazyGetAllTransactionsQuery,
	useGetTransactionByIdQuery,
	useGetTransactionHistoryInfiniteQuery,
	useGetTransactionLedgerSummaryQuery,
	useGetTransactionsByNameQuery,
	useGetTransactionSummaryQuery,
	useLazyGetTransactionSummaryQuery
} = transactionsApi;
