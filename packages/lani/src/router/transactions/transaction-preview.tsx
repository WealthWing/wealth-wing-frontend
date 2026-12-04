import { skipToken } from '@reduxjs/toolkit/query';
import {
	Badge,
	Button,
	Heading,
	Icon,
	Modal,
	ModalBody,
	ModalHeader,
	ScreenReaderOnly,
	SkeletonTextLoader,
	Text
} from '@wealth-wing/tayo';
import type { TransactionResponse } from 'data/api-definitions';
import { useLayoutEffect, useRef } from 'react';
import {
	useGetTransactionHistoryInfiniteQuery,
	useGetTransactionsByNameQuery
} from 'redux/transactions';
import {
	merchantHistoryPeriods,
	merchantOverviewRequest
} from 'router/transactions/merchant-history-query';
import { MerchantOverview } from 'router/transactions/merchant-overview';
import {
	transactionAccountName,
	TransactionAmount,
	transactionDate
} from 'router/transactions/transaction-display';
import { preview } from 'router/transactions/transaction-preview.styles';
import {
	describeTransactionRange,
	isTransactionDate,
	isTransactionPermissionError
} from 'router/transactions/transactions-query';

type HistoryRowsProps = {
	accountLabels: ReadonlyMap<string, string>;
	onSelect: (transaction: TransactionResponse) => void;
	transactions: TransactionResponse[];
};

const HistoryRows = ({ accountLabels, onSelect, transactions }: HistoryRowsProps) => (
	<ul css={preview.list}>
		{transactions.map((entry) => (
			<li key={entry.uuid} css={preview.historyItem}>
				<Button
					type="button"
					variant="tertiary"
					format="text"
					css={preview.historyRow}
					onClick={() => onSelect(entry)}
				>
					<span>
						<Text tag="span" font="md" fontWeight="semibold">
							{transactionDate(entry.date)}
						</Text>
						<br />
						<Text tag="span" font="sm" color="textSecondary">
							{transactionAccountName(entry, accountLabels)}
						</Text>
					</span>
					<Text
						tag="span"
						font="md"
						fontWeight="semibold"
						css={preview.historyAmount}
						color={entry.amount > 0 ? 'green60' : 'textPrimary'}
					>
						<TransactionAmount amount={entry.amount} currency={entry.currency} />
					</Text>
				</Button>
			</li>
		))}
	</ul>
);

const HistoryLoader = ({ label = 'Loading matching transactions…' }: { label?: string }) => (
	<div role="status" css={preview.stack}>
		<ScreenReaderOnly>{label}</ScreenReaderOnly>
		<div css={preview.stack} aria-hidden="true">
			<SkeletonTextLoader variant="h5" width="7rem" />
			<SkeletonTextLoader variant="md" width="65%" />
			<SkeletonTextLoader variant="md" width="50%" />
		</div>
	</div>
);

const HistoryError = ({
	error,
	retry,
	subject = 'matching transactions'
}: {
	error: unknown;
	retry: () => void;
	subject?: string;
}) => {
	const forbidden = isTransactionPermissionError(error);
	return (
		<div css={preview.stack}>
			<div role="alert">
				<Text tag="p" font="md" color="textSecondary">
					{forbidden
						? `Your account needs permission to view ${subject}.`
						: `Couldn’t load ${subject}.`}
				</Text>
			</div>
			{!forbidden && (
				<Button
					type="button"
					format="text"
					variant="tertiary"
					css={preview.action}
					onClick={retry}
				>
					Retry
				</Button>
			)}
		</div>
	);
};

type HistoryProps = Omit<HistoryRowsProps, 'transactions'> & { title: string };

const AllHistory = ({ title, accountLabels, onSelect }: HistoryProps) => {
	const history = useGetTransactionHistoryInfiniteQuery(title);
	const permissionError = isTransactionPermissionError(history.error);
	const nextPageError = history.isError && history.direction === 'forward';
	const entries = history.currentData?.pages.flatMap((page) => page.transactions) ?? [];
	const transactions = [...new Map(entries.map((entry) => [entry.uuid, entry])).values()];

	return (
		<section
			aria-label={`${title} transactions`}
			css={preview.stack}
			aria-busy={history.isFetching}
		>
			<Heading tag="h3" font="h5">
				{title} transactions
			</Heading>
			<Text tag="p" font="md" color="textSecondary">
				All dates · All accounts
			</Text>
			{history.isFetching && !transactions.length && <HistoryLoader />}
			{history.isError && (
				<HistoryError
					error={history.error}
					retry={nextPageError ? history.fetchNextPage : history.refetch}
				/>
			)}
			{!permissionError && (
				<HistoryRows
					transactions={transactions}
					accountLabels={accountLabels}
					onSelect={onSelect}
				/>
			)}
			{history.isSuccess && !transactions.length && (
				<Text tag="p" font="md" color="textSecondary">
					No matching transactions.
				</Text>
			)}
			{!history.isError && (history.hasNextPage || history.isFetchingNextPage) && (
				<Button
					type="button"
					format="outline"
					variant="tertiary"
					css={preview.loadMore}
					disabled={history.isFetching}
					onClick={() => history.fetchNextPage()}
				>
					{history.isFetchingNextPage ? 'Loading more…' : 'Load more transactions'}
				</Button>
			)}
		</section>
	);
};

type PreviewNavigation = {
	showAll: boolean;
	onShowOverview: () => void;
	onOpenHistory: () => void;
};

type PreviewContentProps = Omit<HistoryProps, 'title'> &
	PreviewNavigation & { transaction: TransactionResponse };

const PreviewContent = ({
	transaction,
	accountLabels,
	onSelect,
	showAll,
	onShowOverview,
	onOpenHistory
}: PreviewContentProps) => {
	const view = useRef<HTMLDivElement>(null);
	const previousView = useRef({ showAll, id: transaction.uuid });
	const title = transaction.title.trim();
	const periods = merchantHistoryPeriods(transaction.date);
	const overview = useGetTransactionsByNameQuery(
		title && !showAll ? merchantOverviewRequest(title, periods.current, true) : skipToken
	);
	const data = isTransactionPermissionError(overview.error) ? undefined : overview.currentData;
	const selectedDate = transaction.date?.slice(0, 10) ?? '';
	const hasSelectedDate = isTransactionDate(selectedDate);
	const previous =
		data?.transactions
			.filter(({ uuid, date }) => {
				const day = date?.slice(0, 10) ?? '';
				return (
					uuid !== transaction.uuid &&
					(!hasSelectedDate || (Boolean(day) && day < selectedDate))
				);
			})
			.slice(0, 3) ?? [];

	useLayoutEffect(() => {
		const last = previousView.current;
		previousView.current = { showAll, id: transaction.uuid };
		if (last.showAll === showAll && last.id === transaction.uuid) return;
		view.current?.focus({ preventScroll: true });
		view.current?.scrollIntoView({ block: 'start' });
	}, [showAll, transaction.uuid]);

	return (
		<ModalBody>
			<div
				css={[preview.body, preview.focusTarget]}
				ref={view}
				tabIndex={-1}
				role="region"
				aria-label={
					showAll ? 'Matching transaction history' : 'Selected transaction and activity'
				}
			>
				{showAll ? (
					<>
						<Button
							type="button"
							format="text"
							variant="tertiary"
							leftIcon="chevron-left"
							css={preview.action}
							onClick={onShowOverview}
						>
							Back to overview
						</Button>
						<AllHistory
							title={title}
							accountLabels={accountLabels}
							onSelect={onSelect}
						/>
					</>
				) : (
					<>
						<div css={preview.details}>
							<Text
								tag="p"
								font="h2"
								fontWeight="bold"
								css={preview.amount}
								color={transaction.amount > 0 ? 'green60' : 'textPrimary'}
							>
								<TransactionAmount
									amount={transaction.amount}
									currency={transaction.currency}
								/>
							</Text>
							<dl css={preview.attributes}>
								<dt>
									<ScreenReaderOnly>Date</ScreenReaderOnly>
								</dt>
								<dd>
									<Icon aria-hidden="true" name="calendar" size="s16" />
									<Text tag="span" font="md">
										{transactionDate(transaction.date)}
									</Text>
								</dd>
								<dt>
									<ScreenReaderOnly>Account</ScreenReaderOnly>
								</dt>
								<dd>
									<Icon aria-hidden="true" name="credit-card" size="s16" />
									<Text tag="span" font="md">
										{transactionAccountName(transaction, accountLabels)}
									</Text>
								</dd>
								<dt>
									<ScreenReaderOnly>Category</ScreenReaderOnly>
								</dt>
								<dd>
									<Icon aria-hidden="true" name="folder" size="s16" />
									<Badge color="textPrimary" backgroundColor="cardBackground80">
										{transaction.category || 'Uncategorized'}
									</Badge>
								</dd>
							</dl>
							{transaction.description?.trim() &&
								transaction.description !== transaction.title && (
									<Text
										tag="p"
										font="md"
										color="textSecondary"
										css={preview.description}
									>
										{transaction.description}
									</Text>
								)}
						</div>
						{title ? (
							<div css={preview.columns} aria-busy={overview.isFetching}>
								<section aria-label="Activity overview" css={preview.summaryRegion}>
									<Heading tag="h3" font="h5">
										Activity overview
									</Heading>
									<Text tag="p" font="md" color="textSecondary">
										{describeTransactionRange(periods.current)}
									</Text>
									{overview.isFetching && !data && <HistoryLoader />}
									{overview.isError && (
										<HistoryError
											error={overview.error}
											retry={overview.refetch}
										/>
									)}
									{data && (
										<MerchantOverview
											data={data}
											title={title}
											periods={periods}
										/>
									)}
								</section>
								<section
									aria-label="Previous transactions"
									css={[preview.previousRegion, preview.stack]}
								>
									<Heading tag="h3" font="h5">
										Previous transactions
									</Heading>
									{data &&
										(previous.length ? (
											<HistoryRows
												accountLabels={accountLabels}
												onSelect={onSelect}
												transactions={previous}
											/>
										) : (
											<Text tag="p" font="md" color="textSecondary">
												No other matching transactions in this period.
											</Text>
										))}
									<Button
										type="button"
										variant="tertiary"
										format="text"
										rightIcon="chevron-right"
										css={preview.action}
										onClick={onOpenHistory}
									>
										View all {title} transactions
									</Button>
								</section>
							</div>
						) : (
							<Text tag="p" font="md" color="textSecondary">
								Matching history needs a transaction name.
							</Text>
						)}
					</>
				)}
			</div>
		</ModalBody>
	);
};

type PreviewProps = Omit<PreviewContentProps, 'transaction'> & {
	transaction?: TransactionResponse;
	isOpen: boolean;
	detailError: unknown;
	onRetryDetail: () => void;
	onClose: () => void;
};

export const TransactionPreview = ({
	transaction,
	isOpen,
	detailError,
	onRetryDetail,
	onClose,
	...contentProps
}: PreviewProps) => {
	const title = transaction?.title.trim() || 'Transaction details';

	return (
		<Modal aria-label={title} isOpen={isOpen} onClose={onClose} variant="sheet">
			<ModalHeader title={title} />
			{transaction ? (
				<PreviewContent transaction={transaction} {...contentProps} />
			) : (
				<ModalBody>
					{detailError ? (
						<HistoryError
							error={detailError}
							retry={onRetryDetail}
							subject="transaction details"
						/>
					) : (
						<HistoryLoader label="Loading transaction details…" />
					)}
				</ModalBody>
			)}
		</Modal>
	);
};
