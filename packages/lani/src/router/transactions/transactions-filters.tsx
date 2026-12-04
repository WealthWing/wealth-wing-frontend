import type { OptionType } from '@wealth-wing/tayo';
import { Button, Form, FormControl, Input, Select, Text } from '@wealth-wing/tayo';
import { useLayoutEffect } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { ledger } from 'router/transactions/transactions-page.styles';
import { useDebouncedCallback } from 'use-debounce';

export const allAccounts: OptionType = { value: '', label: 'All accounts' };
export const allCategories: OptionType = { value: '', label: 'All categories' };

type SelectionProps = {
	options: OptionType[];
	selected: OptionType;
	isLoading: boolean;
	isDisabled: boolean;
	onChange: (value: string) => void;
};

export const TransactionAccountFilter = ({
	options,
	selected,
	isLoading,
	isDisabled,
	onChange
}: SelectionProps) => {
	const form = useForm<{ account: OptionType }>();
	return (
		<FormProvider {...form}>
			<Select<{ account: OptionType }>
				name="account"
				label="Account"
				variant="outline"
				icon="credit-card"
				options={options}
				value={selected}
				isLoading={isLoading}
				isDisabled={isDisabled}
				isSearchable
				onChange={({ value }) => onChange(value)}
			/>
		</FormProvider>
	);
};

type LedgerFilterFields = { search: string; category: OptionType };

type Props = {
	search: string;
	category: SelectionProps;
	onSearch: (search: string) => void;
};

export const TransactionsFilters = ({ search, category, onSearch }: Props) => {
	const form = useForm<LedgerFilterFields>({ defaultValues: { search } });
	const { getValues, handleSubmit, register, resetField, setFocus } = form;
	const applySearch = useDebouncedCallback((value: string) => onSearch(value.trim()), 300);

	useLayoutEffect(() => {
		applySearch.cancel();
		if (getValues('search').trim() !== search) resetField('search', { defaultValue: search });
		return () => applySearch.cancel();
	}, [applySearch, getValues, resetField, search]);

	return (
		<FormProvider {...form}>
			<Form
				css={ledger.filters}
				role="search"
				aria-label="Transaction history"
				onSubmit={handleSubmit(({ search: value }) => {
					applySearch.cancel();
					onSearch(value.trim());
				})}
			>
				<FormControl
					id="transactions-search"
					label="Search"
					iconLeft="search"
					variant="outline"
				>
					<Input
						{...register('search', {
							onChange: (event) => applySearch(event.target.value)
						})}
						css={ledger.searchInput}
						type="search"
						placeholder="Name or type"
						autoComplete="off"
					/>
				</FormControl>
				<Select<LedgerFilterFields>
					name="category"
					label="Category"
					variant="outline"
					options={category.options}
					value={category.selected}
					isLoading={category.isLoading}
					isDisabled={category.isDisabled}
					isSearchable
					onChange={({ value }) => category.onChange(value)}
				/>
				{search && (
					<Button
						css={ledger.clearSearch}
						type="button"
						variant="tertiary"
						format="text"
						onClick={() => {
							applySearch.cancel();
							resetField('search', { defaultValue: '' });
							onSearch('');
							setFocus('search');
						}}
					>
						<Text tag="span" font="sm">
							Clear search
						</Text>
					</Button>
				)}
			</Form>
		</FormProvider>
	);
};
