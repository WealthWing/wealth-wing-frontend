import type { TransactionsAllRequest } from 'data/api-definitions';

export const TRANSACTIONS_PAGE_SIZE = 25;

export type TransactionCriteria = {
	search: string;
	accountId: string;
};

export const readTransactionsPage = (value: string | null) => {
	if (!value || !/^[1-9]\d*$/.test(value)) return 1;
	const page = Number(value);
	return Number.isSafeInteger(page) ? page : 1;
};

export const transactionsSearch = ({ search, accountId }: TransactionCriteria, page = 1) => {
	const params = new URLSearchParams();
	if (search) params.set('q', search);
	if (accountId) params.set('account', accountId);
	if (page > 1) params.set('page', String(page));
	return params.toString();
};

export const transactionsRequest = (
	{ search, accountId }: TransactionCriteria,
	page: number
): TransactionsAllRequest => ({
	search: search || undefined,
	account_ids: accountId ? [accountId] : undefined,
	page,
	page_size: TRANSACTIONS_PAGE_SIZE,
	sort_by: 'date',
	sort_order: 'desc'
});
