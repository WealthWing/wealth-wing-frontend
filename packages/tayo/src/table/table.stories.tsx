import type { Meta, StoryObj } from '@storybook/react';

import {
	Table,
	TableBody,
	TableHeaderRow,
	TableHeaderRowCell,
	TableRow,
	TableRowCell
} from './table';

const meta: Meta<typeof Table> = { component: Table };

export default meta;

export const Ledger: StoryObj<typeof Table> = {
	render: () => (
		<Table caption="Example transactions">
			<TableHeaderRow>
				<TableHeaderRowCell>Transaction</TableHeaderRowCell>
				<TableHeaderRowCell align="end">Amount</TableHeaderRowCell>
			</TableHeaderRow>
			<TableBody>
				<TableRow>
					<TableRowCell asHeader>Neighborhood Market and Grocery Delivery</TableRowCell>
					<TableRowCell align="end">−$42.80</TableRowCell>
				</TableRow>
				<TableRow>
					<TableRowCell asHeader>Transit pass refund</TableRowCell>
					<TableRowCell align="end">+$18.00</TableRowCell>
				</TableRow>
			</TableBody>
		</Table>
	)
};
