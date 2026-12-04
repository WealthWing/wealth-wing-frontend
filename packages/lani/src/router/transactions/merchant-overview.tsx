import { Button, KeyValue, ScreenReaderOnly, Text } from '@wealth-wing/tayo';
import type { TransactionsByNameResponse } from 'data/api-definitions';
import { differenceInCalendarMonths, parseISO } from 'date-fns';
import { useGetTransactionsByNameQuery } from 'redux/transactions';
import {
	isCompleteMerchantOverview,
	merchantCurrency,
	merchantOverviewRequest,
	merchantYearComparison
} from 'router/transactions/merchant-history-query';
import { formatTransactionMoney, transactionDate } from 'router/transactions/transaction-display';
import { preview } from 'router/transactions/transaction-preview.styles';
import type { TransactionDateRange } from 'router/transactions/transactions-query';
import { isTransactionPermissionError } from 'router/transactions/transactions-query';

const countFormat = new Intl.NumberFormat('en-US');
const percentFormat = new Intl.NumberFormat('en-US', {
	style: 'percent',
	maximumFractionDigits: 1
});

const activityMoney = (amount: number, currency: string) =>
	formatTransactionMoney(amount * 100, currency, false);

type ComparisonProps = {
	data: TransactionsByNameResponse;
	currency: string;
	title: string;
	range: TransactionDateRange;
};

const YearComparison = ({ data, currency, title, range }: ComparisonProps) => {
	const prior = useGetTransactionsByNameQuery(merchantOverviewRequest(title, range, false));
	const permissionError = isTransactionPermissionError(prior.error);
	const comparison =
		prior.currentData && !permissionError
			? merchantYearComparison(data, prior.currentData, currency)
			: undefined;

	if (!comparison) {
		if (prior.isFetching)
			return <ScreenReaderOnly>Loading last year’s activity…</ScreenReaderOnly>;

		return (
			<div css={preview.comparison}>
				<div role="status">
					<Text tag="p" font="md" color="textSecondary">
						Year-over-year comparison unavailable.
					</Text>
				</div>
				{prior.isError && !permissionError && (
					<Button
						type="button"
						variant="tertiary"
						format="text"
						css={preview.action}
						onClick={prior.refetch}
					>
						Retry comparison
					</Button>
				)}
			</div>
		);
	}

	const {
		current_year_total: current,
		previous_year_total: previous,
		percentage_change: percent,
		difference
	} = comparison;
	let message = 'Same activity as the previous year';
	if (previous === 0) {
		message = 'No activity in the same period last year';
	} else if (difference !== 0) {
		const change = percent
			? percentFormat.format(Math.abs(percent) / 100)
			: activityMoney(Math.abs(difference), currency);
		message = `${change} ${difference > 0 ? 'higher' : 'lower'} than the same period last year`;
	}

	return (
		<div css={preview.comparison}>
			<Text tag="p" font="md" fontWeight="semibold">
				{message}
			</Text>
			{previous > 0 && (
				<Text tag="p" font="md" color="textSecondary">
					{activityMoney(current, currency)} vs. {activityMoney(previous, currency)}
					{difference !== 0 &&
						` · ${activityMoney(Math.abs(difference), currency)} ${
							difference > 0 ? 'increase' : 'decrease'
						}`}
				</Text>
			)}
		</div>
	);
};

type OverviewProps = {
	data: TransactionsByNameResponse;
	title: string;
	periods: { current: TransactionDateRange; previous: TransactionDateRange };
};

export const MerchantOverview = ({ data, title, periods }: OverviewProps) => {
	if (data.transactions.length === 0) {
		return (
			<Text tag="p" font="md" color="textSecondary">
				No matching activity in this period.
			</Text>
		);
	}

	const complete = isCompleteMerchantOverview(data);
	const currency = merchantCurrency(data);
	const overviewCount = countFormat.format(data.meta.total_transactions);
	const count =
		data.meta.total_transactions === 1 ? '1 transaction' : `${overviewCount} transactions`;
	if (!complete || !currency) {
		return (
			<div css={preview.overview}>
				<Text tag="p" font="md">
					{complete ? count : `At least ${overviewCount} transactions`}
				</Text>
				<Text tag="p" font="md" color="textSecondary">
					{complete
						? 'Activity totals are unavailable across different or unknown currencies.'
						: 'Activity totals are unavailable for this volume of transactions.'}
				</Text>
			</div>
		);
	}

	const { current } = periods;
	const { stats } = data;
	// The endpoint counts month boundaries. This range always represents twelve months.
	const monthlyAverage =
		differenceInCalendarMonths(parseISO(current.to), parseISO(current.from)) === 12
			? stats.average_per_month
			: stats.total_spent / 12;

	return (
		<div css={preview.overview}>
			<div>
				<KeyValue
					label="Total activity"
					value={activityMoney(stats.total_spent, currency)}
					valueFont="h2"
					labelFont="md"
				/>
				<Text tag="p" font="md" color="textSecondary">
					{count}
				</Text>
				{data.transactions.some(({ amount }) => amount > 0) && (
					<Text tag="p" font="sm" color="textSecondary">
						Totals add the amounts of charges and credits.
					</Text>
				)}
			</div>
			<div css={preview.metrics}>
				<KeyValue label="Monthly average" value={activityMoney(monthlyAverage, currency)} />
				<KeyValue
					label="Smallest"
					value={activityMoney(stats.min_single_charge, currency)}
				/>
				<KeyValue
					label="Largest"
					value={activityMoney(stats.max_single_charge, currency)}
				/>
			</div>
			{stats.first_transaction_date && stats.last_transaction_date && (
				<Text tag="p" font="sm" color="textSecondary">
					First {transactionDate(stats.first_transaction_date)} · Latest{' '}
					{transactionDate(stats.last_transaction_date)}
				</Text>
			)}
			<YearComparison
				data={data}
				currency={currency}
				title={title}
				range={periods.previous}
			/>
		</div>
	);
};
