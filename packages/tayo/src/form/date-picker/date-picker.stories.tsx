import type { Meta, StoryObj } from '@storybook/react';
import { expect, within } from '@storybook/test';
import React from 'react';
import { FormProvider, useForm } from 'react-hook-form';

import { Button } from '../../button';
import { Flex } from '../../containers';
import { DatePicker, DatePickerProps } from './date-picker';

type FormValues = {
	iceCreamPartyDate: Date;
};

const StoryComponentSingle = (args: DatePickerProps) => {
	const form = useForm<FormValues>();
	const { watch } = form;
	// eslint-disable-next-line no-console
	console.log(watch('iceCreamPartyDate'));
	return (
		<FormProvider {...form}>
			<Flex>
				<DatePicker {...args} />
			</Flex>
			<Button type="submit" variant="primary" format="regular">
				Submit
			</Button>
		</FormProvider>
	);
};

const meta: Meta<typeof DatePicker> = {
	component: DatePicker
};

export default meta;

export const Date: StoryObj<typeof meta> = {
	args: {
		label: 'Date',
		dateFormat: 'MMM d, yyyy',
		name: 'iceCreamPartyDate',
		rules: { required: { value: true, message: 'Please select a date' } },
		isClearable: true,
		placeholderText: undefined,
		showIcon: true,
		disabled: false,
		required: true
	},
	render: (args) => <StoryComponentSingle {...(args as DatePickerProps)} />
};

export const WeekdayHeaders: StoryObj<typeof meta> = {
	...Date,
	args: {
		...Date.args,
		calendarStartDay: 0,
		open: true,
		showWeekNumbers: true
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const headers = [
			['Week number', '#'],
			['Sunday', 'Sun'],
			['Monday', 'Mon'],
			['Tuesday', 'Tue'],
			['Wednesday', 'Wed'],
			['Thursday', 'Thu'],
			['Friday', 'Fri'],
			['Saturday', 'Sat']
		];
		const center = (bounds: DOMRect) => bounds.left + bounds.width / 2;
		const labels = headers.map(([accessibleName, visibleLabel]) => {
			const header = canvas.getByRole('columnheader', { name: accessibleName });
			const label = within(header).getByText(visibleLabel);
			return {
				header: header.getBoundingClientRect(),
				label: label.getBoundingClientRect()
			};
		});
		const firstWeek = canvas.getAllByRole('row')[1];
		const dates = within(firstWeek).getAllByRole('gridcell');

		await expect(dates).toHaveLength(headers.length);
		await Promise.all(
			labels.map(async ({ header, label }, index) => {
				const dateCenter = center(dates[index].getBoundingClientRect());

				await expect(Math.abs(center(header) - dateCenter)).toBeLessThan(1);
				await expect(Math.abs(center(label) - dateCenter)).toBeLessThan(2);
				if (index > 0) {
					await expect(label.left).toBeGreaterThanOrEqual(labels[index - 1].label.right);
				}
			})
		);
	}
};
