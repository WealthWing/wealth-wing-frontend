import type { OptionType } from '@wealth-wing/tayo';
import { Button, Form, FormControl, Input, Select, Text } from '@wealth-wing/tayo';
import type { MouseEvent } from 'react';
import { useEffect } from 'react';
import { FormProvider, useForm, useWatch } from 'react-hook-form';
import { ledger } from 'router/transactions/transactions-page.styles';
import type { TransactionCriteria } from 'router/transactions/transactions-query';

type FilterFields = { search: string; account: OptionType };

export const allAccounts: OptionType = { value: '', label: 'All accounts' };

type TransactionsFiltersProps = {
	criteria: TransactionCriteria;
	accounts: OptionType[];
	accountsLoading: boolean;
	accountsError: boolean;
	accountsAvailable: boolean;
	accountUnavailable: boolean;
	onApply: (criteria: TransactionCriteria) => void;
	onRetryAccounts: () => void;
};

export const TransactionsFilters = ({
	criteria: { search, accountId },
	accounts,
	accountsLoading,
	accountsError,
	accountsAvailable,
	accountUnavailable,
	onApply,
	onRetryAccounts
}: TransactionsFiltersProps) => {
	const form = useForm<FilterFields>({
		defaultValues: { search, account: { value: accountId, label: '' } }
	});
	const { control, handleSubmit, register, reset, setFocus } = form;
	const accountDraft = useWatch({ control, name: 'account' });
	const selectedAccount = accounts.find(({ value }) => value === accountDraft.value) ?? {
		value: accountDraft.value,
		label: accountUnavailable ? 'Account unavailable' : 'Selected account'
	};

	useEffect(() => {
		reset({ search, account: { value: accountId, label: '' } });
	}, [accountId, reset, search]);

	const handleClear = (event: MouseEvent<HTMLButtonElement>) => {
		if (event.currentTarget === document.activeElement) setFocus('search');
		onApply({ search: '', accountId: '' });
	};

	return (
		<FormProvider {...form}>
			<Form
				css={ledger.filters}
				onSubmit={handleSubmit(({ search: query, account }) =>
					onApply({ search: query.trim(), accountId: account.value })
				)}
			>
				<FormControl id="transactions-search" label="Search transactions" iconLeft="search">
					<Input
						{...register('search')}
						type="search"
						placeholder="Name or type"
						autoComplete="off"
					/>
				</FormControl>
				<Select<FilterFields>
					name="account"
					label="Account"
					options={accounts}
					value={selectedAccount}
					isLoading={accountsLoading}
					isDisabled={!accountsAvailable}
					isSearchable
				/>
				<div css={ledger.filterActions}>
					<Button type="submit" variant="primary" format="regular" css={ledger.target}>
						Apply filters
					</Button>
					{(search || accountId) && (
						<Button
							type="button"
							variant="tertiary"
							format="text"
							css={ledger.target}
							onClick={handleClear}
						>
							Clear filters
						</Button>
					)}
				</div>
				{(accountsError || accountUnavailable) && (
					<div css={ledger.accountFeedback}>
						<div role="status">
							{accountsError && <Text font="md">Couldn’t load accounts.</Text>}
							{accountUnavailable && (
								<Text font="md">
									This account is unavailable. Choose another account or clear
									filters.
								</Text>
							)}
						</div>
						{accountsError && (
							<Button
								type="button"
								variant="tertiary"
								format="outline"
								css={ledger.target}
								disabled={accountsLoading}
								onClick={onRetryAccounts}
							>
								Retry accounts
							</Button>
						)}
					</div>
				)}
			</Form>
		</FormProvider>
	);
};
