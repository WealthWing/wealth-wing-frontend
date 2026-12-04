import type { TransactionLedgerSummaryRequest, TransactionsAllRequest } from 'data/api-definitions';
import { endOfMonth, format, isValid, parseISO, startOfMonth, subMonths } from 'date-fns';

export const TRANSACTIONS_PAGE_SIZE = 25;

export type TransactionDateRange = { from: string; to: string };
export type TransactionSort = 'asc' | 'desc';

export type TransactionCriteria = TransactionDateRange & {
	search: string;
	accountId: string;
	categoryId: string;
	sort: TransactionSort;
};

const datePattern = /^\d{4}-\d{2}-\d{2}$/;
export const transactionIdPattern = /^[a-f\d]{8}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{12}$/i;
export const isTransactionPermissionError = (error: unknown) =>
	Boolean(
		error &&
			typeof error === 'object' &&
			'status' in error &&
			(error.status === 401 || error.status === 403)
	);
const displayDate = new Intl.DateTimeFormat('en-US', {
	month: 'short',
	day: 'numeric',
	year: 'numeric'
});

export const formatTransactionDate = (date: Date) => format(date, 'yyyy-MM-dd');

export const isTransactionDate = (value: string) =>
	datePattern.test(value) && !value.startsWith('0000') && isValid(parseISO(value));

export const describeTransactionRange = ({ from, to }: TransactionDateRange) =>
	displayDate.formatRange(parseISO(from), parseISO(to));

export const currentTransactionMonth = (today = new Date()): TransactionDateRange => ({
	from: formatTransactionDate(startOfMonth(today)),
	to: formatTransactionDate(today)
});

export const previousTransactionMonth = (today = new Date()): TransactionDateRange => {
	const previousMonth = subMonths(today, 1);
	return {
		from: formatTransactionDate(startOfMonth(previousMonth)),
		to: formatTransactionDate(endOfMonth(previousMonth))
	};
};

export const readTransactionsPage = (value: string | null) => {
	if (!value || !/^[1-9]\d*$/.test(value)) return 1;
	const page = Number(value);
	return Number.isSafeInteger(page) ? page : 1;
};

export const readTransactionCriteria = (
	params: URLSearchParams,
	today = new Date()
): TransactionCriteria => {
	const from = params.get('from') ?? '';
	const to = params.get('to') ?? '';
	const range =
		isTransactionDate(from) && isTransactionDate(to) && from <= to
			? { from, to }
			: {
					from: formatTransactionDate(subMonths(today, 6)),
					to: formatTransactionDate(today)
			  };

	return {
		...range,
		search: params.get('q')?.trim() ?? '',
		accountId: params.get('account')?.trim().toLowerCase() ?? '',
		categoryId: params.get('category')?.trim().toLowerCase() ?? '',
		sort: params.get('sort') === 'asc' ? 'asc' : 'desc'
	};
};

export const transactionsSearch = (
	{ from, to, search, accountId, categoryId, sort }: TransactionCriteria,
	page = 1
) => {
	const params = new URLSearchParams({ from, to });
	if (search) params.set('q', search);
	if (accountId) params.set('account', accountId);
	if (categoryId) params.set('category', categoryId);
	if (sort === 'asc') params.set('sort', sort);
	if (page > 1) params.set('page', String(page));
	return params.toString();
};

export const transactionsRequest = (
	{ from, to, search, accountId, categoryId, sort }: TransactionCriteria,
	page: number
): TransactionsAllRequest => ({
	// The list endpoint uses inclusive timestamp bounds with PostgreSQL microsecond precision.
	from_date: `${from}T00:00:00Z`,
	to_date: `${to}T23:59:59.999999Z`,
	search: search || undefined,
	account_ids: accountId ? [accountId] : undefined,
	category_ids: categoryId ? [categoryId] : undefined,
	page,
	page_size: TRANSACTIONS_PAGE_SIZE,
	sort_by: 'date',
	sort_order: sort
});

export const transactionSummaryRequest = ({
	from,
	to,
	accountId
}: TransactionCriteria): TransactionLedgerSummaryRequest => ({
	from_date: from,
	to_date: to,
	account_id: accountId || undefined
});
