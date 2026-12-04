import * as React from 'react';
import ReactDatePicker, { DatePickerProps as ReactDatePickerProps } from 'react-datepicker';
import { Controller, RegisterOptions, useFormContext } from 'react-hook-form';

import { Icon, IconName } from '../../icon';
import { FormControl } from '../form-control';
import { input } from '../input/input.styles';
import { datePicker } from './date-picker.styles';

const formatShortWeekDay = (dayName: string) => dayName.slice(0, 3);

type SinglePickerProps = Omit<
	ReactDatePickerProps,
	| 'selectsRange'
	| 'startDate'
	| 'endDate'
	| 'selectsDisabledDaysInRange'
	| 'icon'
	| 'customInput'
	| 'onChange'
	| 'formatMultipleDates'
	| 'selectsMultiple'
	| 'selectRange'
>;

export type DatePickerProps = SinglePickerProps & {
	name: string;
	label: string;
	required?: boolean;
	icon?: IconName;
	onChange?: (date: Date | null) => void;
	rules?: RegisterOptions;
};

export const DatePicker = ({
	name,
	label,
	disabled,
	onChange,
	required,
	icon,
	rules,
	placeholderText,
	showIcon,
	dateFormat = 'dd/MM/yyyy',
	...restProps
}: DatePickerProps) => {
	const { control, formState, getFieldState } = useFormContext();
	const { error } = getFieldState(name, formState);

	return (
		<FormControl
			label={label}
			required={required}
			isDisabled={disabled}
			error={error?.message}
			id={name}
		>
			<Controller
				name={name}
				control={control}
				rules={rules}
				render={({ field: { onChange: onFieldChange, value, ref } }) => (
					<div ref={ref} tabIndex={-1} css={datePicker}>
						<ReactDatePicker
							{...restProps}
							id={name}
							name={name}
							selected={value}
							selectsRange={false}
							selectsMultiple={false}
							showMonthYearDropdown={undefined}
							ariaDescribedBy={error ? `${name}-error` : undefined}
							ariaInvalid={error ? 'true' : undefined}
							ariaRequired={required ? 'true' : undefined}
							autoComplete="off"
							customInput={<input css={input} />}
							dateFormat={dateFormat}
							disabled={disabled}
							formatWeekDay={formatShortWeekDay}
							icon={
								icon ? (
									<Icon
										name={icon}
										size="s16"
										color={disabled ? 'darkBlue60' : 'textPrimary'}
									/>
								) : undefined
							}
							onChange={(date: Date | null) => {
								onFieldChange(date);
								if (onChange) {
									onChange(date);
								}
							}}
							placeholderText={placeholderText}
							showIcon={showIcon}
						/>
					</div>
				)}
			/>
		</FormControl>
	);
};
