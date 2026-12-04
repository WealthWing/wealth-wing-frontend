import {
	createColumnHelper,
	flexRender,
	getCoreRowModel,
	useReactTable
} from '@tanstack/react-table';
import {
	Icon,
	ScreenReaderOnly,
	Table,
	TableBody,
	TableHeaderRow,
	TableHeaderRowCell,
	TableRow,
	TableRowCell,
	Text
} from '@wealth-wing/tayo';
import { formatUSD } from '@wealth-wing/utils';
import type { TransactionsAllResponse } from 'data/api-definitions';
import type { MouseEventHandler } from 'react';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ledger } from 'router/transactions/transactions-page.styles';
import type { TransactionCriteria } from 'router/transactions/transactions-query';
import { TRANSACTIONS_PAGE_SIZE, transactionsSearch } from 'router/transactions/transactions-query';

type Transaction = TransactionsAllResponse['transactions'][number];
const columnHelper = createColumnHelper<Transaction>();
const countFormat = new Intl.NumberFormat('en-US');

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

const transactionDate = (value: Transaction['date']) => {
	// Imported statement dates are stored as calendar dates at midnight UTC.
	const date = value ? new Date(value.slice(0, 10)) : null;
	return date && Number.isFinite(date.valueOf()) ? dateFormat.format(date) : 'Date unavailable';
};

const TransactionAmount = ({ amount, currency }: Pick<Transaction, 'amount' | 'currency'>) => {
	const code = currency?.trim().toUpperCase();
	if (code === 'USD')
		return (
			<>
				{amount > 0 ? '+' : ''}
				{formatUSD(amount)}
			</>
		);
	if (code && /^[A-Z]{3}$/.test(code)) {
		return new Intl.NumberFormat('en-US', {
			style: 'currency',
			currency: code,
			currencyDisplay: 'code',
			maximumFractionDigits: 2,
			signDisplay: 'exceptZero'
		}).format(amount / 100);
	}

	return (
		<>
			{unknownCurrencyFormat.format(amount / 100)}
			<div css={ledger.currencyFallback}>Currency unavailable</div>
		</>
	);
};

const transactionColumns = (accountLabels: ReadonlyMap<string, string>) => [
	columnHelper.accessor('title', {
		header: 'Transaction',
		cell: ({ getValue, row }) => (
			<>
				<Text tag="span" font="md" fontWeight="semibold">
					{getValue()}
				</Text>
				<div css={ledger.compactMetadata}>
					<Text font="sm" color="textSecondary">
						{row.getValue<string>('date')}
					</Text>
					<Text font="sm" color="textSecondary">
						<ScreenReaderOnly>Account </ScreenReaderOnly>
						{row.getValue<string>('account')}
					</Text>
					<Text font="sm" color="textSecondary">
						<ScreenReaderOnly>Category </ScreenReaderOnly>
						{row.getValue<string>('category')}
					</Text>
				</div>
			</>
		)
	}),
	columnHelper.accessor((transaction) => transactionDate(transaction.date), {
		id: 'date',
		header: 'Date'
	}),
	columnHelper.accessor(
		(transaction) =>
			accountLabels.get(transaction.account_id ?? '') ??
			(transaction.account_name || 'Account unavailable'),
		{ id: 'account', header: 'Account' }
	),
	columnHelper.accessor((transaction) => transaction.category || 'Uncategorized', {
		id: 'category',
		header: 'Category'
	}),
	columnHelper.accessor('amount', {
		header: 'Amount',
		cell: ({ getValue, row }) => (
			<TransactionAmount amount={getValue()} currency={row.original.currency} />
		)
	})
];

type TransactionsTableProps = {
	result: TransactionsAllResponse;
	accountLabels: ReadonlyMap<string, string>;
	criteria: TransactionCriteria;
	page: number;
	onPageNavigate: MouseEventHandler<HTMLAnchorElement>;
};

export const TransactionsTable = ({
	result,
	accountLabels,
	criteria,
	page,
	onPageNavigate
}: TransactionsTableProps) => {
	const columns = useMemo(() => transactionColumns(accountLabels), [accountLabels]);
	const table = useReactTable({
		data: result.transactions,
		columns,
		getRowId: (transaction) => transaction.uuid,
		getCoreRowModel: getCoreRowModel(),
		manualPagination: true,
		pageCount: result.total_pages,
		state: { pagination: { pageIndex: page - 1, pageSize: TRANSACTIONS_PAGE_SIZE } }
	});

	return (
		<>
			<Table
				css={ledger.table}
				caption={<ScreenReaderOnly>Transactions, newest first</ScreenReaderOnly>}
			>
				<TableHeaderRow>
					{table.getFlatHeaders().map((header) => {
						const { id } = header.column;
						return (
							<TableHeaderRowCell
								key={header.id}
								align={id === 'amount' ? 'end' : undefined}
								css={id !== 'title' && id !== 'amount' && ledger.wideCell}
							>
								{flexRender(header.column.columnDef.header, header.getContext())}
							</TableHeaderRowCell>
						);
					})}
				</TableHeaderRow>
				<TableBody>
					{table.getRowModel().rows.map((row) => (
						<TableRow key={row.id}>
							{row.getVisibleCells().map((cell) => {
								const { id } = cell.column;
								const isTitle = id === 'title';
								const isAmount = id === 'amount';
								return (
									<TableRowCell
										key={cell.id}
										asHeader={isTitle}
										align={isAmount ? 'end' : undefined}
										css={[
											isTitle && ledger.transaction,
											isAmount && ledger.amount,
											!isTitle && !isAmount && ledger.wideCell,
											id === 'date' && ledger.date
										]}
									>
										{flexRender(cell.column.columnDef.cell, cell.getContext())}
									</TableRowCell>
								);
							})}
						</TableRow>
					))}
				</TableBody>
			</Table>
			{table.getPageCount() > 1 && (
				<nav aria-label="Transaction pages" css={ledger.pager}>
					{table.getCanPreviousPage() ? (
						<Link
							to={{ search: transactionsSearch(criteria, page - 1) }}
							css={ledger.link}
							onClick={onPageNavigate}
						>
							<Icon name="chevron-left" size="s16" aria-hidden="true" /> Previous
						</Link>
					) : (
						<span css={ledger.inactivePage}>Previous</span>
					)}
					<Text tag="span" font="sm" color="textSecondary">
						Page {countFormat.format(page)} of{' '}
						{countFormat.format(table.getPageCount())}
					</Text>
					{result.has_more && table.getCanNextPage() ? (
						<Link
							to={{ search: transactionsSearch(criteria, page + 1) }}
							css={ledger.link}
							onClick={onPageNavigate}
						>
							Next <Icon name="chevron-right" size="s16" aria-hidden="true" />
						</Link>
					) : (
						<span css={ledger.inactivePage}>Next</span>
					)}
				</nav>
			)}
		</>
	);
};
