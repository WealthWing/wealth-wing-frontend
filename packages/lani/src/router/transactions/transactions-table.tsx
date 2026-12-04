import {
	createColumnHelper,
	flexRender,
	getCoreRowModel,
	useReactTable
} from '@tanstack/react-table';
import {
	Badge,
	Button,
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
import type { TransactionResponse, TransactionsAllResponse } from 'data/api-definitions';
import type { MouseEventHandler } from 'react';
import { Link } from 'react-router-dom';
import {
	transactionAccountName,
	TransactionAmount,
	transactionDate
} from 'router/transactions/transaction-display';
import { ledger } from 'router/transactions/transactions-page.styles';
import type { TransactionCriteria } from 'router/transactions/transactions-query';
import { TRANSACTIONS_PAGE_SIZE, transactionsSearch } from 'router/transactions/transactions-query';

const columnHelper = createColumnHelper<TransactionResponse>();
const countFormat = new Intl.NumberFormat('en-US');

const transactionColumns = (
	accountLabels: ReadonlyMap<string, string>,
	onSelect: (transaction: TransactionResponse) => void
) => [
	columnHelper.accessor('title', {
		header: 'Transaction',
		cell: ({ getValue, row }) => (
			<>
				<Button
					type="button"
					variant="tertiary"
					format="text"
					size="small"
					rightIcon="chevron-right"
					aria-haspopup="dialog"
					css={ledger.transactionTrigger}
					onClick={() => onSelect(row.original)}
				>
					<span>{getValue() || 'Untitled transaction'}</span>
					<ScreenReaderOnly>, {row.getValue<string>('date')}</ScreenReaderOnly>
				</Button>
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
	columnHelper.accessor((transaction) => transaction.category || 'Uncategorized', {
		id: 'category',
		header: 'Category',
		cell: ({ getValue }) => (
			<Badge color="textPrimary" backgroundColor="cardBackground80">
				<span css={ledger.categoryBadge}>{getValue()}</span>
			</Badge>
		)
	}),
	columnHelper.accessor((transaction) => transactionAccountName(transaction, accountLabels), {
		id: 'account',
		header: 'Account'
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
	onSort: () => void;
	onSelect: (transaction: TransactionResponse) => void;
	selectedId?: string;
};

export const TransactionsTable = ({
	result,
	accountLabels,
	criteria,
	page,
	onPageNavigate,
	onSort,
	onSelect,
	selectedId
}: TransactionsTableProps) => {
	const columns = transactionColumns(accountLabels, onSelect);
	const table = useReactTable({
		data: result.transactions,
		columns,
		getRowId: (transaction) => transaction.uuid,
		getCoreRowModel: getCoreRowModel(),
		manualPagination: true,
		pageCount: result.total_pages,
		state: { pagination: { pageIndex: page - 1, pageSize: TRANSACTIONS_PAGE_SIZE } }
	});
	const descending = criteria.sort === 'desc';
	const sortIcon = descending ? 'arrow-down' : 'arrow-up';
	const sortAction = descending ? 'Sort by oldest first' : 'Sort by newest first';
	const offset = (page - 1) * TRANSACTIONS_PAGE_SIZE;

	return (
		<>
			<Button
				type="button"
				css={ledger.compactSort}
				variant="tertiary"
				format="text"
				rightIcon={sortIcon}
				aria-label={sortAction}
				onClick={onSort}
			>
				{descending ? 'Newest first' : 'Oldest first'}
			</Button>
			<div role="region" aria-label="Transaction rows" css={ledger.tableScroll}>
				<Table
					css={ledger.table}
					caption={
						<ScreenReaderOnly>
							Transactions, {descending ? 'newest first' : 'oldest first'}
						</ScreenReaderOnly>
					}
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
									{id === 'date' ? (
										<Button
											type="button"
											variant="tertiary"
											format="text"
											css={ledger.dateSort}
											rightIcon={sortIcon}
											aria-label={sortAction}
											onClick={onSort}
										>
											Date
										</Button>
									) : (
										flexRender(
											header.column.columnDef.header,
											header.getContext()
										)
									)}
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
												row.id === selectedId && ledger.selectedCell,
												isAmount && ledger.amount,
												isAmount &&
													row.original.amount > 0 &&
													ledger.positiveAmount,
												!isTitle && !isAmount && ledger.wideCell,
												id === 'date' && ledger.date
											]}
										>
											{flexRender(
												cell.column.columnDef.cell,
												cell.getContext()
											)}
										</TableRowCell>
									);
								})}
							</TableRow>
						))}
					</TableBody>
				</Table>
			</div>
			<footer css={ledger.pager}>
				<Text tag="span" font="md">
					{countFormat.format(offset + 1)}–
					{countFormat.format(offset + result.transactions.length)} of{' '}
					{countFormat.format(result.total_count)}
				</Text>
				{table.getPageCount() > 1 && (
					<nav aria-label="Transaction pages" css={ledger.pagerControls}>
						{table.getCanPreviousPage() ? (
							<Link
								to={{ search: transactionsSearch(criteria, page - 1) }}
								css={ledger.link}
								onClick={onPageNavigate}
							>
								<Icon name="chevron-left" size="s16" aria-hidden="true" /> Previous
							</Link>
						) : (
							<span css={ledger.inactivePage}>
								<Icon name="chevron-left" size="s16" aria-hidden="true" /> Previous
							</span>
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
							<span css={ledger.inactivePage}>
								Next <Icon name="chevron-right" size="s16" aria-hidden="true" />
							</span>
						)}
					</nav>
				)}
			</footer>
		</>
	);
};
