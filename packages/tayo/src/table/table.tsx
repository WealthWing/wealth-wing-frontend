import type { AriaAttributes, ReactNode } from 'react';

import { table } from './table.styles';

type TableProps = {
	children: ReactNode;
	caption?: ReactNode;
	className?: string;
	width?: number;
};

export const Table = ({ children, caption, className, width }: TableProps) => (
	<table className={className} css={table.root} style={{ width }}>
		{caption && <caption>{caption}</caption>}
		{children}
	</table>
);

type TableChildren = { children: ReactNode };

export const TableHeaderRow = ({ children }: TableChildren) => (
	<thead>
		<tr css={table.header}>{children}</tr>
	</thead>
);

type TableCellProps = TableChildren & {
	className?: string;
	width?: number;
	align?: 'start' | 'end';
};

export const TableHeaderRowCell = ({
	children,
	className,
	width,
	align,
	'aria-sort': sort
}: TableCellProps & Pick<AriaAttributes, 'aria-sort'>) => (
	<th
		aria-sort={sort}
		className={className}
		css={table.headerCell}
		scope="col"
		style={{ width, textAlign: align }}
	>
		{children}
	</th>
);

export const TableBody = ({ children }: TableChildren) => <tbody>{children}</tbody>;

export const TableRow = ({ children }: TableChildren) => <tr css={table.row}>{children}</tr>;

export const TableRowCell = ({
	children,
	className,
	width,
	align,
	asHeader = false
}: TableCellProps & { asHeader?: boolean }) => {
	const Cell = asHeader ? 'th' : 'td';
	return (
		<Cell
			className={className}
			css={table.cell}
			scope={asHeader ? 'row' : undefined}
			style={{ width, textAlign: align }}
		>
			{children}
		</Cell>
	);
};
