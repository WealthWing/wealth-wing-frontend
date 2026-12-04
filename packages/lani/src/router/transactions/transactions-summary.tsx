import { Button, KpiCard, ScreenReaderOnly, SkeletonTextLoader, Text } from '@wealth-wing/tayo';
import type { TransactionLedgerSummaryResponse } from 'data/api-definitions';
import { ledger } from 'router/transactions/transactions-page.styles';

const count = new Intl.NumberFormat('en-US');
const currencies =
	typeof Intl.supportedValuesOf === 'function'
		? new Set(Intl.supportedValuesOf('currency'))
		: undefined;

const dollars = new Intl.NumberFormat('en-US', {
	minimumFractionDigits: 2,
	maximumFractionDigits: 2
});

const summaryMoney = (amount: number | null, currency: string | null, signed = false) => {
	if (amount === null) return '—';
	if (!currency) return dollars.format(amount / 100);
	return new Intl.NumberFormat('en-US', {
		style: 'currency',
		currency,
		maximumFractionDigits: 2,
		signDisplay: signed ? 'exceptZero' : 'auto'
	}).format(amount / 100);
};

type Props = {
	summary?: TransactionLedgerSummaryResponse;
	isFetching: boolean;
	isError: boolean;
	isPermissionError: boolean;
	isUnavailable: boolean;
	onRetry: () => void;
};

export const TransactionsSummary = ({
	summary,
	isFetching,
	isError,
	isPermissionError,
	isUnavailable,
	onRetry
}: Props) => {
	const current = isPermissionError ? undefined : summary;
	const currency = current?.currency ?? null;
	const unknownCurrency =
		current?.amount_status === 'unknown' ||
		(current?.amount_status === 'single' &&
			(!currency || (currencies && !currencies.has(currency))));
	const mixedCurrency = current?.amount_status === 'mixed';
	const amountsAvailable = current && !unknownCurrency && !mixedCurrency;
	const loading = !current && !isError && !isUnavailable;
	const placeholder = loading ? (
		<div aria-hidden="true">
			<SkeletonTextLoader variant="h3" width="5em" maxWidth="100%" />
		</div>
	) : (
		'—'
	);

	let cashFlowSupportingText = 'Income minus net spending';
	if (mixedCurrency) cashFlowSupportingText = 'Multiple currencies in this period';
	else if (unknownCurrency) cashFlowSupportingText = 'Currency unavailable';

	let errorMessage = 'Couldn’t load the transaction summary.';
	if (isPermissionError) {
		errorMessage = 'Your account needs permission to view the transaction summary.';
	} else if (current) {
		errorMessage = 'Couldn’t refresh the transaction summary.';
	}

	const metrics = [
		{
			label: 'Net cash flow',
			value: amountsAvailable
				? summaryMoney(current.net_activity, currency, true)
				: placeholder,
			supportingText: cashFlowSupportingText
		},
		{
			label: 'Income',
			value: amountsAvailable ? summaryMoney(current.income, currency) : placeholder
		},
		{
			label: 'Net spending',
			value: amountsAvailable ? summaryMoney(current.net_spending, currency) : placeholder,
			supportingText:
				amountsAvailable && current.refunds
					? `After ${summaryMoney(current.refunds, currency)} in refunds`
					: undefined
		},
		{
			label: 'Transaction count',
			value: current ? count.format(current.transaction_count) : placeholder
		}
	];

	return (
		<section aria-label="Transaction summary" aria-busy={isFetching}>
			<div css={ledger.summary}>
				{metrics.map(({ label, value, supportingText }, index) => (
					<KpiCard
						key={label}
						css={[ledger.metric, index === 0 && ledger.netMetric]}
						backgroundColor={index === 0 ? 'cardBackground90' : 'cardBackground100'}
						label={label}
						labelFont="lg"
						labelColor="textPrimary"
						labelUppercase={false}
						value={value}
						valueFont="h2"
						valueColor={
							index === 0 && amountsAvailable && (current.net_activity ?? 0) > 0
								? 'green60'
								: 'textPrimary'
						}
						supportingText={supportingText}
						supportingTextFont="md"
						padding="none"
					/>
				))}
			</div>
			{loading && <ScreenReaderOnly>Loading transaction summary…</ScreenReaderOnly>}
			{isError && (
				<div css={ledger.feedback}>
					<div role="alert">
						<Text font="md">{errorMessage}</Text>
					</div>
					{!isPermissionError && (
						<Button
							type="button"
							variant="tertiary"
							format="outline"
							disabled={isFetching}
							onClick={onRetry}
						>
							Retry summary
						</Button>
					)}
				</div>
			)}
		</section>
	);
};
