import { apiBase } from 'data/api-base';
import type {
	TransactionSummaryRequest,
	TransactionSummaryResponse,
	TransactionsAllRequest,
	TransactionsAllResponse
} from 'data/api-definitions';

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
	useGetTransactionSummaryQuery,
	useLazyGetTransactionSummaryQuery
} = transactionsApi;
