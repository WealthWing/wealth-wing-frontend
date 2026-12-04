import { css } from '@emotion/react';
import { mq, theme } from '@wealth-wing/tayo';

const touchHeight = `calc(${theme.space.s40} + ${theme.space.s4})`;

export const ledger = {
	scroll: css({
		flex: 1,
		minHeight: 0,
		minWidth: 0,
		overflowY: 'auto',
		padding: `0 ${theme.space.s4} ${theme.space.s12} 0`,
		[mq.tabletSmall]: { paddingRight: theme.space.s12 }
	}),
	heading: css({
		font: theme.font.h5,
		fontWeight: theme.fontWeight.semibold,
		overflowWrap: 'anywhere',
		[mq.tabletSmall]: { font: theme.font.h3 }
	}),
	filters: css({
		alignItems: 'end',
		display: 'grid',
		gap: theme.space.s12,
		gridTemplateColumns: 'minmax(0, 1fr)',
		marginBottom: theme.space.s16,
		[mq.tabletLarge]: {
			gridTemplateColumns: 'minmax(0, 3fr) minmax(0, 2fr) auto'
		}
	}),
	filterActions: css({
		alignItems: 'center',
		display: 'flex',
		flexWrap: 'wrap',
		gap: theme.space.s4,
		minWidth: 0
	}),
	accountFeedback: css({
		alignItems: 'center',
		display: 'flex',
		flexWrap: 'wrap',
		gap: theme.space.s8,
		gridColumn: '1 / -1'
	}),
	target: css({ minHeight: touchHeight }),
	results: css({
		backgroundColor: theme.color.cardBackground100,
		border: theme.border.default,
		borderRadius: theme.borderRadius.radiusDefault,
		minWidth: 0,
		'&:focus-visible': { outline: `2px solid ${theme.color.primary40}`, outlineOffset: -2 }
	}),
	status: css({
		display: 'grid',
		gap: theme.space.s4,
		overflowWrap: 'anywhere',
		padding: `${theme.space.s12} ${theme.space.s8}`,
		[mq.tabletSmall]: { paddingInline: theme.space.s16 }
	}),
	table: css({
		width: '100%',
		'& th, & td': {
			paddingInline: theme.space.s4,
			[mq.tabletSmall]: { paddingInline: theme.space.s8 },
			[mq.tabletLarge]: { paddingInline: theme.space.s16 }
		},
		'& thead th': {
			font: theme.font.sm,
			fontWeight: theme.fontWeight.semibold,
			overflowWrap: 'anywhere',
			[mq.tabletSmall]: { fontSize: theme.fontSize.md }
		},
		'& td:not(:last-child)': { color: theme.color.textSecondary }
	}),
	date: css({ whiteSpace: 'nowrap' }),
	wideCell: css({
		display: 'none',
		[mq.tabletLarge]: { display: 'table-cell', overflowWrap: 'anywhere' }
	}),
	compactMetadata: css({
		display: 'grid',
		gap: theme.space.s2,
		marginTop: theme.space.s4,
		[mq.tabletLarge]: { display: 'none' }
	}),
	transaction: css({
		overflowWrap: 'anywhere',
		[mq.tabletLarge]: { width: '38%' }
	}),
	amount: css({
		fontSize: theme.fontSize.sm,
		fontVariantNumeric: 'tabular-nums',
		fontWeight: theme.fontWeight.semibold,
		verticalAlign: 'top',
		whiteSpace: 'nowrap',
		[mq.tabletSmall]: { fontSize: theme.fontSize.md },
		[mq.tabletLarge]: { verticalAlign: 'middle' }
	}),
	currencyFallback: css({
		color: theme.color.textSecondary,
		font: theme.font.sm,
		marginTop: theme.space.s4,
		whiteSpace: 'normal'
	}),
	feedback: css({
		alignItems: 'start',
		borderTop: `1px solid ${theme.color.cardBackground90}`,
		display: 'grid',
		gap: theme.space.s8,
		justifyItems: 'start',
		padding: theme.space.s16
	}),
	pager: css({
		alignItems: 'center',
		borderTop: `1px solid ${theme.color.cardBackground90}`,
		display: 'flex',
		flexWrap: 'wrap',
		gap: theme.space.s8,
		justifyContent: 'space-between',
		padding: `${theme.space.s4} ${theme.space.s8}`,
		[mq.tabletSmall]: { paddingInline: theme.space.s16 }
	}),
	link: css({
		alignItems: 'center',
		borderRadius: theme.borderRadius.radiusMedium,
		cursor: 'pointer',
		display: 'inline-flex',
		font: theme.font.button,
		gap: theme.space.s4,
		minHeight: touchHeight,
		'&:link, &:visited': { color: theme.color.primary40, textDecoration: 'underline' },
		'&:hover': { color: theme.color.primary20 },
		'&:focus-visible': { outline: `2px solid ${theme.color.primary40}`, outlineOffset: 2 }
	}),
	inactivePage: css({
		color: theme.color.textSecondary,
		font: theme.font.button
	})
};
