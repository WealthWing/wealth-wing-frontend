import { formatUSD } from '@wealth-wing/utils';
import type { TransactionResponse } from 'data/api-definitions';
import { ledger } from 'router/transactions/transactions-page.styles';

const dateFormat = new Intl.DateTimeFormat('en-US', {
	year: 'numeric',
	month: 'short',
	day: 'numeric',
	timeZone: 'UTC'
});

const unknownCurrencyFormat = new Intl.NumberFormat('en-US', {
	minimumFractionDigits: 2,
	maximumFractionDigits: 2,
	signDisplay: 'exceptZero'
});

export const transactionDate = (value: TransactionResponse['date']) => {
	// Imported statement dates are stored as calendar dates at midnight UTC.
	const date = value ? new Date(value.slice(0, 10)) : null;
	return date && Number.isFinite(date.valueOf()) ? dateFormat.format(date) : 'Date unavailable';
};

export const transactionAccountName = (
	transaction: TransactionResponse,
	accountLabels: ReadonlyMap<string, string>
) =>
	accountLabels.get(transaction.account_id ?? '') ??
	(transaction.account_name || 'Account unavailable');

export const formatTransactionMoney = (cents: number, currency: string, showPlus = true) => {
	if (currency === 'USD') return `${showPlus && cents > 0 ? '+' : ''}${formatUSD(cents)}`;
	return new Intl.NumberFormat('en-US', {
		style: 'currency',
		currency,
		currencyDisplay: 'code',
		maximumFractionDigits: 2,
		signDisplay: showPlus ? 'exceptZero' : 'auto'
	}).format(cents / 100);
};

export const TransactionAmount = ({
	amount,
	currency
}: Pick<TransactionResponse, 'amount' | 'currency'>) => {
	const code = currency?.trim().toUpperCase();
	if (code && /^[A-Z]{3}$/.test(code)) return formatTransactionMoney(amount, code);

	return (
		<>
			{unknownCurrencyFormat.format(amount / 100)}
			<span css={ledger.currencyFallback}>Currency unavailable</span>
		</>
	);
};
