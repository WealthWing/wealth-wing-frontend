import { Button, Heading, ScreenReaderOnly, Text } from '@wealth-wing/tayo';
import { TableSkeletonLoader } from 'components/table/table-skeleton-loader';
import type { AccountResponse } from 'data/api-definitions';
import type { MouseEvent } from 'react';
import { useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useGetAcccountsQuery } from 'redux/account';
import { useGetCategoriesQuery } from 'redux/category-queries';
import {
	useGetAllTransactionsQuery,
	useGetTransactionLedgerSummaryQuery
} from 'redux/transactions';
import { TransactionDateFilter } from 'router/transactions/transaction-date-filter';
import { TransactionPreview } from 'router/transactions/transaction-preview';
import {
	allAccounts,
	allCategories,
	TransactionAccountFilter,
	TransactionsFilters
} from 'router/transactions/transactions-filters';
import { ledger } from 'router/transactions/transactions-page.styles';
import type { TransactionCriteria } from 'router/transactions/transactions-query';
import {
	isTransactionPermissionError,
	readTransactionCriteria,
	readTransactionsPage,
	transactionIdPattern,
	transactionsRequest,
	transactionsSearch,
	transactionSummaryRequest
} from 'router/transactions/transactions-query';
import { TransactionsSummary } from 'router/transactions/transactions-summary';
import { TransactionsTable } from 'router/transactions/transactions-table';
import { useTransactionPreview } from 'router/transactions/use-transaction-preview';

const countFormat = new Intl.NumberFormat('en-US');

const buildAccountLabels = (accounts: AccountResponse[]) => {
	const nameCounts = new Map<string, number>();
	accounts.forEach(({ account_name: name }) => {
		const key = name.trim().toLowerCase();
		nameCounts.set(key, (nameCounts.get(key) ?? 0) + 1);
	});

	return new Map(
		accounts.map(({ uuid, account_name: name, institution, last_four: lastFour }) => {
			const repeated = (nameCounts.get(name.trim().toLowerCase()) ?? 0) > 1;
			const masked = /^\d{4}$/.test(lastFour) ? `••${lastFour}` : '';
			return [
				uuid,
				repeated ? [name, institution, masked].filter(Boolean).join(' · ') : name
			];
		})
	);
};

export const TransactionsPage = () => {
	const [params, setParams] = useSearchParams();
	const criteria = readTransactionCriteria(params);
	const { search, accountId, categoryId, sort } = criteria;
	const rawPage = params.get('page');
	const page = readTransactionsPage(rawPage);
	const canonicalSearch = transactionsSearch(criteria, page);
	const pageRef = useRef<HTMLDivElement>(null);
	const resultsRef = useRef<HTMLElement>(null);
	const accounts = useGetAcccountsQuery();
	const categories = useGetCategoriesQuery();
	const accountLabels = buildAccountLabels(accounts.data ?? []);
	const categoryLabels = new Map(categories.data?.map(({ uuid, title }) => [uuid, title]));
	const accountLabel = accountLabels.get(accountId);
	const categoryLabel = categoryLabels.get(categoryId);
	const accountUnavailable =
		Boolean(accountId) &&
		(!transactionIdPattern.test(accountId) || (accounts.isSuccess && !accountLabel));
	const categoryUnavailable =
		Boolean(categoryId) &&
		(!transactionIdPattern.test(categoryId) || (categories.isSuccess && !categoryLabel));
	const transactions = useGetAllTransactionsQuery(transactionsRequest(criteria, page), {
		skip: accountUnavailable || categoryUnavailable
	});
	const summary = useGetTransactionLedgerSummaryQuery(transactionSummaryRequest(criteria), {
		skip: accountUnavailable
	});
	const { currentData, isFetching, isError, error } = transactions;
	const preview = useTransactionPreview(currentData?.transactions);
	const permissionError = isTransactionPermissionError(error);
	const outOfRange = Boolean(currentData && page > 1 && page > currentData.total_pages);
	const canViewRows =
		!accountUnavailable && !categoryUnavailable && !permissionError && !outOfRange;
	const refreshing = isFetching && Boolean(currentData);
	const loading = canViewRows && !currentData && !isError;
	const hasLedgerFilters = Boolean(search || categoryId);
	const hasRows = Boolean(currentData?.transactions.length);

	useEffect(() => {
		if (rawPage !== null && rawPage !== String(page)) {
			const next = new URLSearchParams(params);
			if (page === 1) next.delete('page');
			else next.set('page', String(page));
			setParams(next, { replace: true });
		}
	}, [page, params, rawPage, setParams]);

	const apply = (change: Partial<TransactionCriteria>) => {
		const next = { ...criteria, ...change };
		if (transactionsSearch(next) !== transactionsSearch(criteria)) {
			setParams(transactionsSearch(next));
		}
	};

	const handlePageNavigation = (event: MouseEvent<HTMLAnchorElement>) => {
		if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
			return;
		pageRef.current?.scrollTo({ top: 0 });
		resultsRef.current?.focus({ preventScroll: true });
	};

	return (
		<div css={ledger.page} ref={pageRef}>
			<header css={ledger.pageHeader}>
				<Heading tag="h1" css={ledger.heading}>
					Transactions
				</Heading>
				<div css={ledger.scope}>
					<TransactionDateFilter range={criteria} onApply={apply} />
					<TransactionAccountFilter
						options={[
							allAccounts,
							...Array.from(accountLabels, ([value, label]) => ({ value, label }))
						]}
						selected={
							accountId
								? {
										value: accountId,
										label:
											accountLabel ??
											(accountUnavailable
												? 'Account unavailable'
												: 'Selected account')
								  }
								: allAccounts
						}
						isLoading={accounts.isFetching}
						isDisabled={!accounts.data}
						onChange={(value) => apply({ accountId: value })}
					/>
				</div>
			</header>
			{(accountUnavailable || accounts.isError) && (
				<div css={ledger.feedback}>
					<Text font="md" tag="p">
						{accountUnavailable
							? 'This account is unavailable.'
							: 'Couldn’t load accounts.'}
					</Text>
					{accountUnavailable && (
						<Button
							type="button"
							variant="tertiary"
							format="outline"
							onClick={() => apply({ accountId: '' })}
						>
							Show all accounts
						</Button>
					)}
					{accounts.isError && (
						<Button
							type="button"
							variant="tertiary"
							format="outline"
							disabled={accounts.isFetching}
							onClick={accounts.refetch}
						>
							Retry accounts
						</Button>
					)}
				</div>
			)}
			<TransactionsSummary
				summary={accountUnavailable ? undefined : summary.currentData}
				isFetching={summary.isFetching}
				isError={!accountUnavailable && summary.isError}
				isPermissionError={isTransactionPermissionError(summary.error)}
				isUnavailable={accountUnavailable}
				onRetry={summary.refetch}
			/>
			<section
				aria-labelledby="transactions-results"
				css={ledger.results}
				ref={resultsRef}
				tabIndex={-1}
			>
				<header css={ledger.resultsHeader}>
					<Heading tag="h2" css={ledger.resultsHeading} id="transactions-results">
						Transaction history
					</Heading>
					<TransactionsFilters
						search={search}
						onSearch={(value) => apply({ search: value })}
						category={{
							options: [
								allCategories,
								...Array.from(categoryLabels, ([value, label]) => ({
									value,
									label
								}))
							],
							selected: categoryId
								? {
										value: categoryId,
										label:
											categoryLabel ??
											(categoryUnavailable
												? 'Category unavailable'
												: 'Selected category')
								  }
								: allCategories,
							isLoading: categories.isFetching,
							isDisabled: !categories.data,
							onChange: (value) => apply({ categoryId: value })
						}}
					/>
				</header>
				{(categoryUnavailable || categories.isError) && (
					<div css={ledger.feedback}>
						<Text font="md" tag="p">
							{categoryUnavailable
								? 'This category is unavailable.'
								: 'Couldn’t load categories.'}
						</Text>
						{categoryUnavailable && (
							<Button
								type="button"
								variant="tertiary"
								format="outline"
								onClick={() => apply({ categoryId: '' })}
							>
								Show all categories
							</Button>
						)}
						{categories.isError && (
							<Button
								type="button"
								variant="tertiary"
								format="outline"
								disabled={categories.isFetching}
								onClick={categories.refetch}
							>
								Retry categories
							</Button>
						)}
					</div>
				)}
				<div role="status">
					{loading && <ScreenReaderOnly>Loading transactions…</ScreenReaderOnly>}
					{refreshing && <ScreenReaderOnly>Refreshing transactions…</ScreenReaderOnly>}
					{canViewRows && hasRows && currentData && (
						<ScreenReaderOnly>
							{countFormat.format(currentData.total_count)} matching transactions
						</ScreenReaderOnly>
					)}
				</div>
				{loading && (
					<div aria-hidden="true" css={ledger.feedback}>
						<TableSkeletonLoader />
					</div>
				)}
				{permissionError && (
					<div css={ledger.feedback} role="alert">
						<Text font="md">Your account needs permission to view transactions.</Text>
					</div>
				)}
				{isError && !permissionError && (
					<div css={ledger.feedback}>
						<div role="alert">
							<Text font="md">
								{currentData
									? 'Couldn’t refresh transactions. Showing last loaded results.'
									: 'Couldn’t load transactions.'}
							</Text>
						</div>
						<Button
							type="button"
							variant="tertiary"
							format="outline"
							disabled={isFetching}
							onClick={transactions.refetch}
						>
							Retry transactions
						</Button>
					</div>
				)}
				{outOfRange && !permissionError && (
					<div css={ledger.feedback}>
						<Text font="md">This page is no longer available.</Text>
						<Link
							to={{ search: transactionsSearch(criteria) }}
							css={ledger.link}
							onClick={handlePageNavigation}
						>
							Go to first page
						</Link>
					</div>
				)}
				{canViewRows && currentData && !hasRows && !isError && (
					<div css={ledger.feedback}>
						<div role="status">
							<Text font="md" fontWeight="semibold">
								{hasLedgerFilters
									? 'No transactions match your filters'
									: 'No transactions in this date range'}
							</Text>
						</div>
						{hasLedgerFilters ? (
							<Button
								type="button"
								variant="tertiary"
								format="outline"
								onClick={() => apply({ search: '', categoryId: '' })}
							>
								Clear ledger filters
							</Button>
						) : (
							<Link to="/accounts" css={ledger.link}>
								Go to Accounts
							</Link>
						)}
					</div>
				)}
				{canViewRows && currentData && hasRows && (
					<TransactionsTable
						key={canonicalSearch}
						result={currentData}
						accountLabels={accountLabels}
						criteria={criteria}
						page={page}
						onPageNavigate={handlePageNavigation}
						onSelect={preview.open}
						selectedId={preview.transaction?.uuid}
						onSort={() => {
							resultsRef.current?.focus({ preventScroll: true });
							apply({ sort: sort === 'desc' ? 'asc' : 'desc' });
						}}
					/>
				)}
			</section>
			<TransactionPreview
				isOpen={preview.isOpen}
				showAll={preview.showAll && Boolean(preview.transaction?.title.trim())}
				transaction={preview.transaction}
				detailError={preview.detail.error}
				onRetryDetail={preview.detail.refetch}
				accountLabels={accountLabels}
				onSelect={preview.open}
				onOpenHistory={preview.openHistory}
				onShowOverview={preview.showOverview}
				onClose={preview.close}
			/>
		</div>
	);
};
