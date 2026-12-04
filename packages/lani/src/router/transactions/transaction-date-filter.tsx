import { Button, DatePicker, Form, Modal, ModalHeader, Text } from '@wealth-wing/tayo';
import { format, isValid, parseISO } from 'date-fns';
import { useRef, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { ledger } from 'router/transactions/transactions-page.styles';
import type { TransactionDateRange } from 'router/transactions/transactions-query';
import {
	currentTransactionMonth,
	describeTransactionRange,
	formatTransactionDate,
	previousTransactionMonth
} from 'router/transactions/transactions-query';

type DateFields = { start: Date | null; end: Date | null };
const dateInputFormat = 'MMM d, yyyy';

const dateFields = ({ from, to }: TransactionDateRange): DateFields => ({
	start: parseISO(from),
	end: parseISO(to)
});

type Props = {
	range: TransactionDateRange;
	onApply: (range: TransactionDateRange) => void;
};

export const TransactionDateFilter = ({ range, onApply }: Props) => {
	const [isOpen, setIsOpen] = useState(false);
	const rawDates = useRef<Partial<Record<keyof DateFields, string>>>({});
	const form = useForm<DateFields>({ defaultValues: dateFields(range) });
	const close = () => setIsOpen(false);
	const reset = (nextRange: TransactionDateRange) => {
		rawDates.current = {};
		form.reset(dateFields(nextRange));
	};

	const rememberDateInput = (
		field: keyof DateFields,
		target: EventTarget | null | undefined,
		picked: boolean
	) => {
		if (picked) delete rawDates.current[field];
		else if (target instanceof HTMLInputElement) rawDates.current[field] = target.value;
	};

	const matchesDate = (field: keyof DateFields, date: Date | null): date is Date => {
		const raw = rawDates.current[field];
		return Boolean(
			date && isValid(date) && (raw === undefined || raw === format(date, dateInputFormat))
		);
	};

	const apply = ({ start, end }: DateFields) => {
		if (!matchesDate('start', start)) {
			form.setError('start', { message: 'Enter a valid start date.' });
			return;
		}
		if (!matchesDate('end', end) || end < start) {
			form.setError('end', { message: 'Enter an end date on or after the start date.' });
			return;
		}

		onApply({ from: formatTransactionDate(start), to: formatTransactionDate(end) });
		close();
	};

	return (
		<div css={ledger.dateControl}>
			<Text tag="span" id="transaction-range-label" font="sm">
				Date range
			</Text>
			<Button
				type="button"
				variant="tertiary"
				format="outline"
				leftIcon="calendar"
				rightIcon="chevron-down"
				aria-haspopup="dialog"
				aria-labelledby="transaction-range-label transaction-range-value"
				aria-expanded={isOpen}
				css={ledger.dateTrigger}
				onClick={() => {
					reset(range);
					setIsOpen(true);
				}}
			>
				<span id="transaction-range-value">{describeTransactionRange(range)}</span>
			</Button>
			{isOpen && (
				<Modal aria-label="Date range" isOpen onClose={close} variant="floatingsmall">
					<ModalHeader title="Date range" />
					<FormProvider {...form}>
						<Form css={ledger.dateForm} onSubmit={form.handleSubmit(apply)}>
							<div css={ledger.dateActions}>
								<Button
									type="button"
									variant="tertiary"
									format="outline"
									onClick={() => reset(currentTransactionMonth())}
								>
									This month
								</Button>
								<Button
									type="button"
									variant="tertiary"
									format="outline"
									onClick={() => reset(previousTransactionMonth())}
								>
									Last month
								</Button>
							</div>
							<div css={ledger.dateFields}>
								<DatePicker
									name="start"
									label="Start date"
									dateFormat={dateInputFormat}
									onChangeRaw={(event, selection) =>
										rememberDateInput(
											'start',
											event?.target,
											Boolean(selection)
										)
									}
									strictParsing
									rules={{ required: 'Enter a start date.' }}
								/>
								<DatePicker
									name="end"
									label="End date"
									dateFormat={dateInputFormat}
									onChangeRaw={(event, selection) =>
										rememberDateInput('end', event?.target, Boolean(selection))
									}
									strictParsing
									rules={{ required: 'Enter an end date.' }}
								/>
							</div>
							<div css={ledger.dateFooter}>
								<Button
									type="button"
									variant="tertiary"
									format="text"
									onClick={close}
								>
									Cancel
								</Button>
								<Button type="submit" variant="primary" format="regular">
									Apply
								</Button>
							</div>
						</Form>
					</FormProvider>
				</Modal>
			)}
		</div>
	);
};
