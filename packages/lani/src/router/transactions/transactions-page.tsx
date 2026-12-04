import { Button, Heading, ScreenReaderOnly, Text } from '@wealth-wing/tayo';
import { HeadingContainer } from 'components/heading-container';
import { TableSkeletonLoader } from 'components/table/table-skeleton-loader';
import type { AccountResponse, TransactionsAllResponse } from 'data/api-definitions';
import type { MouseEvent } from 'react';
import { useEffect, useMemo, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useGetAcccountsQuery } from 'redux/account';
import { useGetAllTransactionsQuery } from 'redux/transactions';
import { allAccounts, TransactionsFilters } from 'router/transactions/transactions-filters';
import { ledger } from 'router/transactions/transactions-page.styles';
import type { TransactionCriteria } from 'router/transactions/transactions-query';
import {
	readTransactionsPage,
	TRANSACTIONS_PAGE_SIZE,
	transactionsRequest,
	transactionsSearch
} from 'router/transactions/transactions-query';
import { TransactionsTable } from 'router/transactions/transactions-table';

const countFormat = new Intl.NumberFormat('en-US');
const accountIdFormat = /^[a-f\d]{8}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{12}$/i;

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

const describeResults = (data: TransactionsAllResponse, page: number) => {
	const total = countFormat.format(data.total_count);
	if (data.total_pages > 1 && data.transactions.length > 0) {
		const offset = (page - 1) * TRANSACTIONS_PAGE_SIZE;
		return `${countFormat.format(offset + 1)}–${countFormat.format(
			offset + data.transactions.length
		)} of ${total} transactions`;
	}
	return `${total} ${data.total_count === 1 ? 'transaction' : 'transactions'}`;
};

export const TransactionsPage = () => {
	const [params, setParams] = useSearchParams();
	const search = params.get('q')?.trim() ?? '';
	const rawAccount = params.get('account')?.trim() ?? '';
	const accountId = accountIdFormat.test(rawAccount) ? rawAccount.toLowerCase() : rawAccount;
	const rawPage = params.get('page');
	const page = readTransactionsPage(rawPage);
	const criteria = { search, accountId };
	const resultsRef = useRef<HTMLElement>(null);
	const accounts = useGetAcccountsQuery();
	const accountLabels = useMemo(() => buildAccountLabels(accounts.data ?? []), [accounts.data]);
	const accountOptions = [
		allAccounts,
		...Array.from(accountLabels, ([value, label]) => ({ value, label }))
	];
	const accountLabel = accountLabels.get(accountId);
	const accountUnavailable =
		Boolean(accountId) &&
		(!accountIdFormat.test(accountId) || (accounts.isSuccess && !accountLabel));
	const transactions = useGetAllTransactionsQuery(transactionsRequest(criteria, page), {
		skip: accountUnavailable
	});
	const { currentData, isFetching, isError, error } = transactions;
	const permissionError =
		error && 'status' in error && (error.status === 403 || error.status === 401);
	const outOfRange = Boolean(currentData && page > 1 && page > currentData.total_pages);
	const hasFilters = Boolean(search || accountId);
	const hasRows = Boolean(currentData?.transactions.length);
	const showResults = currentData && !permissionError && !outOfRange;
	const scope = [
		accountLabel ?? (accountId ? 'Selected account' : 'All accounts'),
		search && `“${search}”`
	]
		.filter(Boolean)
		.join(' · ');

	useEffect(() => {
		if (rawPage !== null && rawPage !== String(page)) {
			setParams(transactionsSearch({ search, accountId }, page), { replace: true });
		}
	}, [accountId, page, rawPage, search, setParams]);

	const handleApply = (next: TransactionCriteria) => {
		if (next.search === search && next.accountId === accountId) return;
		setParams(transactionsSearch(next));
	};

	const handlePageNavigation = (event: MouseEvent<HTMLAnchorElement>) => {
		if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
			return;
		resultsRef.current?.scrollIntoView({ block: 'start' });
		resultsRef.current?.focus({ preventScroll: true });
	};

	return (
		<>
			<HeadingContainer>
				<Heading tag="h1" css={ledger.heading}>
					Transactions
				</Heading>
			</HeadingContainer>
			<div css={ledger.scroll}>
				<TransactionsFilters
					criteria={criteria}
					accounts={accountOptions}
					accountsLoading={accounts.isFetching}
					accountsError={accounts.isError}
					accountsAvailable={Boolean(accounts.data)}
					accountUnavailable={accountUnavailable}
					onApply={handleApply}
					onRetryAccounts={accounts.refetch}
				/>
				{!accountUnavailable && (
					<section
						aria-labelledby="transactions-results"
						css={ledger.results}
						ref={resultsRef}
						tabIndex={-1}
					>
						<Heading tag="h2" id="transactions-results">
							<ScreenReaderOnly>Transaction results</ScreenReaderOnly>
						</Heading>
						<div role="status" css={ledger.status}>
							<Text tag="p" font="sm" color="textSecondary">
								{scope}
							</Text>
							{showResults && (
								<Text tag="p" font="md" fontWeight="semibold">
									{describeResults(currentData, page)}
									{isFetching && ' · Refreshing…'}
									{isError && ' · Last loaded results'}
								</Text>
							)}
							{!currentData && !isError && (
								<Text tag="p" font="md">
									Loading transactions…
								</Text>
							)}
						</div>
						{!currentData && !isError && (
							<div aria-hidden="true" css={ledger.feedback}>
								<TableSkeletonLoader />
							</div>
						)}
						{permissionError && (
							<div css={ledger.feedback}>
								<div role="alert">
									<Text font="md">
										Your account needs permission to view transactions.
									</Text>
								</div>
							</div>
						)}
						{isError && !permissionError && (
							<div css={ledger.feedback}>
								<div role="alert">
									<Text font="md">Couldn’t load transactions.</Text>
								</div>
								<Button
									type="button"
									variant="tertiary"
									format="outline"
									css={ledger.target}
									disabled={isFetching}
									onClick={transactions.refetch}
								>
									Retry transactions
								</Button>
							</div>
						)}
						{outOfRange && !permissionError && (
							<div css={ledger.feedback}>
								<div role="status">
									<Text font="md">This page is no longer available.</Text>
								</div>
								<Link
									to={{ search: transactionsSearch(criteria) }}
									css={ledger.link}
									onClick={handlePageNavigation}
								>
									Go to first page
								</Link>
							</div>
						)}
						{showResults && !hasRows && !isError && (
							<div css={ledger.feedback}>
								<div role="status">
									<Text font="md" fontWeight="semibold">
										{hasFilters
											? 'No transactions match your filters'
											: 'No transactions yet'}
									</Text>
								</div>
								{!hasFilters && (
									<Link to="/accounts" css={ledger.link}>
										Go to Accounts
									</Link>
								)}
							</div>
						)}
						{showResults && hasRows && (
							<TransactionsTable
								result={currentData}
								accountLabels={accountLabels}
								criteria={criteria}
								page={page}
								onPageNavigate={handlePageNavigation}
							/>
						)}
					</section>
				)}
			</div>
		</>
	);
};
