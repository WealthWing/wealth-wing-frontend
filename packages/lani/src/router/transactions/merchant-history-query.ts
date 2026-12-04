import type { TransactionsByNameRequest, TransactionsByNameResponse } from 'data/api-definitions';
import { addDays, parseISO, subYears } from 'date-fns';
import type { TransactionDateRange } from 'router/transactions/transactions-query';
import { formatTransactionDate, isTransactionDate } from 'router/transactions/transactions-query';

const overviewPageSize = 500;
const currencies =
	typeof Intl.supportedValuesOf === 'function'
		? new Set(Intl.supportedValuesOf('currency'))
		: undefined;

export const merchantHistoryPeriods = (
	transactionDate: string | null | undefined,
	today = new Date()
) => {
	const date = transactionDate?.slice(0, 10) ?? '';
	const end = isTransactionDate(date) ? parseISO(date) : today;
	const previousEnd = subYears(end, 1);
	const start = addDays(previousEnd, 1);
	return {
		current: { from: formatTransactionDate(start), to: formatTransactionDate(end) },
		previous: {
			from: formatTransactionDate(subYears(start, 1)),
			to: formatTransactionDate(previousEnd)
		}
	};
};

export const merchantOverviewRequest = (
	title: string,
	{ from, to }: TransactionDateRange,
	compare: boolean
): TransactionsByNameRequest => ({
	title,
	from_date: `${from}T00:00:00Z`,
	to_date: `${to}T23:59:59.999999Z`,
	page: 1,
	page_size: overviewPageSize,
	sort_by: 'date',
	sort_order: 'desc',
	// The endpoint moves these dates back a year using datetime.replace.
	include_year_comparison: compare && !from.endsWith('-02-29') && !to.endsWith('-02-29')
});

// The endpoint calculates the count and stats after pagination.
export const isCompleteMerchantOverview = ({ meta, transactions }: TransactionsByNameResponse) =>
	transactions.length < overviewPageSize && meta.total_transactions === transactions.length;

export const merchantCurrency = ({ transactions }: TransactionsByNameResponse) => {
	const currency = transactions[0]?.currency?.trim().toUpperCase();
	if (!currency || !/^[A-Z]{3}$/.test(currency) || currency === 'XXX') return undefined;
	if (currencies && !currencies.has(currency)) return undefined;

	return transactions.every((entry) => entry.currency?.trim().toUpperCase() === currency)
		? currency
		: undefined;
};

export const merchantYearComparison = (
	current: TransactionsByNameResponse,
	previous: TransactionsByNameResponse,
	currency: string
) => {
	if (
		!isCompleteMerchantOverview(previous) ||
		(previous.transactions.length > 0 && merchantCurrency(previous) !== currency)
	) {
		return undefined;
	}

	const currentTotal = current.stats.total_spent;
	const previousTotal = previous.stats.total_spent;
	const comparison = current.year_comparison;
	if (comparison?.previous_year_total === previousTotal) return comparison;

	const difference = Math.round((currentTotal - previousTotal) * 100) / 100;
	return {
		current_year_total: currentTotal,
		previous_year_total: previousTotal,
		difference,
		percentage_change: previousTotal ? (difference / previousTotal) * 100 : 0
	};
};
