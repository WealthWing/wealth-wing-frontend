import { css } from '@emotion/react';
import { mq, theme } from '@wealth-wing/tayo';

const touchHeight = `calc(${theme.space.s40} + ${theme.space.s4})`;
const focusOutline = `2px solid ${theme.color.primary40}`;

export const ledger = {
	page: css({
		display: 'flex',
		flex: 1,
		flexDirection: 'column',
		gap: theme.space.s16,
		minHeight: 0,
		minWidth: 0,
		overflowY: 'auto',
		padding: `0 ${theme.space.s4} ${theme.space.s12} 0`,
		[mq.tabletSmall]: { paddingRight: theme.space.s8 },
		[mq.laptop]: {
			gap: theme.space.s20,
			paddingInlineStart: theme.space.s20,
			paddingBottom: theme.space.s12
		}
	}),
	pageHeader: css({
		display: 'grid',
		alignItems: 'center',
		gap: theme.space.s12,
		[mq.tabletLarge]: { gridTemplateColumns: '1fr 2fr' },
		[mq.laptop]: {
			gridTemplateColumns: '1fr minmax(0, 48%)',
			minHeight: `calc(${theme.space.s64} + ${theme.space.s10})`
		}
	}),
	heading: css({
		font: theme.font.h5,
		fontWeight: theme.fontWeight.bold,
		overflowWrap: 'anywhere',
		[mq.tabletSmall]: { font: theme.font.h3 },
		[mq.laptop]: { font: theme.font.h2 }
	}),
	scope: css({
		display: 'grid',
		gap: theme.space.s12,
		alignItems: 'end',
		minWidth: 0,
		'& label, & #transaction-range-label': {
			display: 'block',
			marginBottom: theme.space.s4
		},
		[mq.tabletSmall]: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
		[mq.laptop]: {
			gap: theme.space.s32,
			'& label, & #transaction-range-label': {
				font: theme.font.lg,
				color: theme.color.textPrimary
			}
		}
	}),
	dateControl: css({ minWidth: 0 }),
	dateTrigger: css({
		background: 'transparent',
		'&[type="button"]': { border: `1px solid ${theme.color.cardBackground60}` },
		borderRadius: theme.borderRadius.radiusMedium,
		color: theme.color.textPrimary,
		font: theme.font.lg,
		gap: theme.space.s12,
		justifyContent: 'flex-start',
		minHeight: touchHeight,
		padding: `${theme.space.s8} ${theme.space.s16}`,
		textAlign: 'start',
		width: '100%',
		'& > span': { minWidth: 0, whiteSpace: 'normal' },
		'& > svg': { flexShrink: 0 },
		'& > :last-child': { marginInlineStart: 'auto' },
		'&:hover:not([aria-disabled="true"])': {
			backgroundColor: theme.color.cardBackground90,
			color: theme.color.textPrimary
		},
		'&:focus-visible': { outline: focusOutline, outlineOffset: 2 }
	}),
	dateForm: css({
		gap: theme.space.s16,
		padding: `0 ${theme.space.s16} ${theme.space.s16}`
	}),
	dateFields: css({
		display: 'grid',
		gap: theme.space.s12,
		[mq.tabletSmall]: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }
	}),
	dateActions: css({ display: 'flex', flexWrap: 'wrap', gap: theme.space.s8 }),
	dateFooter: css({ display: 'flex', justifyContent: 'flex-end', gap: theme.space.s8 }),
	summary: css({
		backgroundColor: theme.color.cardBackground80,
		border: theme.border.default,
		borderRadius: theme.borderRadius.radiusDefault,
		display: 'grid',
		gap: '1px',
		gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, calc(${theme.space.s64} + ${theme.space.s40})), 1fr))`,
		overflow: 'hidden',
		[mq.tabletSmall]: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
		[mq.laptop]: { gridTemplateColumns: '1.23fr 1fr 1.12fr 1fr', gap: 0 }
	}),
	metric: css({
		alignItems: 'flex-start',
		borderRadius: 0,
		minWidth: 0,
		overflowWrap: 'anywhere',
		padding: `${theme.space.s12} ${theme.space.s10}`,
		position: 'relative',
		fontVariantNumeric: 'tabular-nums',
		'& > div > div > :nth-child(2)': { font: theme.font.h6, fontWeight: theme.fontWeight.bold },
		[mq.tabletSmall]: {
			'& > div > div > :nth-child(2)': { font: theme.font.h3 }
		},
		[mq.laptop]: {
			minHeight: `calc(${theme.space.s96} + ${theme.space.s40} + ${theme.space.s4})`,
			padding: `${theme.space.s16} ${theme.space.s32}`,
			'& > div > div > :nth-child(2)': { font: theme.font.h2 },
			'& + &::before': {
				content: '""',
				position: 'absolute',
				insetBlock: theme.space.s16,
				insetInlineStart: 0,
				borderInlineStart: `1px solid ${theme.color.cardBackground60}`
			}
		}
	}),
	netMetric: css({ backgroundColor: theme.color.cardBackground90 }),
	results: css({
		backgroundColor: theme.color.cardBackground100,
		border: theme.border.default,
		borderRadius: theme.borderRadius.radiusDefault,
		display: 'flex',
		flexDirection: 'column',
		flexShrink: 0,
		minWidth: 0,
		'&:focus-visible': { outline: focusOutline, outlineOffset: -2 },
		[mq.laptop]: { flex: 1, minHeight: `calc(${theme.space.s96} * 3)` }
	}),
	resultsHeader: css({
		display: 'grid',
		alignItems: 'center',
		gap: theme.space.s8,
		padding: theme.space.s8,
		[mq.tabletSmall]: { paddingInline: theme.space.s16 },
		[mq.tabletLarge]: { gridTemplateColumns: '1fr 2fr' },
		[mq.laptop]: {
			gridTemplateColumns: '1fr minmax(0, 51%)',
			minHeight: `calc(${theme.space.s64} + ${theme.space.s28})`,
			paddingInline: theme.space.s24
		}
	}),
	resultsHeading: css({
		font: theme.font.h6,
		fontWeight: theme.fontWeight.bold,
		overflowWrap: 'anywhere',
		[mq.laptop]: { font: theme.font.h3 }
	}),
	filters: css({
		alignItems: 'end',
		display: 'grid',
		gap: theme.space.s8,
		gridTemplateColumns: 'minmax(0, 1fr)',
		minWidth: 0,
		'& label': { display: 'block', marginBottom: theme.space.s4 },
		'& label + div': { minHeight: touchHeight },
		[mq.tabletSmall]: { gridTemplateColumns: 'minmax(0, 1.25fr) minmax(0, 1fr)' },
		[mq.laptop]: {
			gap: `${theme.space.s8} ${theme.space.s28}`,
			'& label': { font: theme.font.lg, color: theme.color.textPrimary }
		}
	}),
	clearSearch: css({ gridColumn: '1 / -1', justifySelf: 'start', minHeight: touchHeight }),
	searchInput: css({
		font: theme.font.lg,
		minWidth: 0,
		'&::placeholder': { color: theme.color.textSecondary }
	}),
	tableScroll: css({
		flex: 1,
		minHeight: 0,
		minWidth: 0,
		overflow: 'auto',
		scrollbarColor: `${theme.color.primary40} ${theme.color.cardBackground90}`,
		scrollbarWidth: 'thin',
		paddingInline: theme.space.s4,
		'&:focus-visible': { outline: focusOutline, outlineOffset: -2 },
		[mq.laptop]: { paddingInline: theme.space.s8 }
	}),
	table: css({
		width: '100%',
		'& th, & td': {
			paddingInline: theme.space.s4,
			[mq.tabletSmall]: { paddingInline: theme.space.s8 },
			[mq.tabletLarge]: { paddingInline: theme.space.s16 },
			[mq.laptop]: { paddingInline: theme.space.s24 }
		},
		'& thead': { position: 'sticky', insetBlockStart: 0, zIndex: 1 },
		'& thead th': {
			font: theme.font.md,
			fontWeight: theme.fontWeight.semibold,
			overflowWrap: 'anywhere'
		},
		'& tbody td:not(:last-child)': { color: theme.color.textSecondary },
		[mq.laptop]: {
			'& tbody th, & tbody td': { height: `calc(${theme.space.s24} * 2)` },
			'& tbody tr:not(:last-child)': { borderBottom: theme.border.default },
			'& thead th:nth-of-type(2)': { width: '16%' },
			'& thead th:nth-of-type(3)': { width: '18%' }
		}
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
	compactSort: css({
		alignSelf: 'flex-start',
		margin: `0 ${theme.space.s8} ${theme.space.s4}`,
		[mq.tabletLarge]: { display: 'none' }
	}),
	dateSort: css({
		padding: 0,
		color: theme.color.textPrimary,
		font: 'inherit',
		minHeight: theme.space.s24,
		'&:focus-visible': { outline: focusOutline, outlineOffset: 2 }
	}),
	transaction: css({
		overflowWrap: 'anywhere',
		[mq.tabletLarge]: { width: '28%' }
	}),
	transactionTrigger: css({
		color: theme.color.textPrimary,
		font: theme.font.md,
		fontWeight: theme.fontWeight.semibold,
		gap: theme.space.s4,
		justifyContent: 'flex-start',
		maxWidth: '100%',
		minHeight: theme.space.s32,
		padding: 0,
		textAlign: 'start',
		whiteSpace: 'normal',
		'& svg': { color: theme.color.indigo40, flexShrink: 0 },
		'&:hover:not([aria-disabled="true"])': {
			backgroundColor: 'transparent',
			color: theme.color.primary40
		},
		'&:focus-visible': { outline: focusOutline, outlineOffset: 2 },
		[mq.laptop]: { minHeight: theme.space.s28 }
	}),
	selectedCell: css({ backgroundColor: theme.color.cardBackground80 }),
	categoryBadge: css({
		whiteSpace: 'normal',
		overflowWrap: 'anywhere'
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
	positiveAmount: css({ color: theme.color.green60 }),
	currencyFallback: css({
		color: theme.color.textSecondary,
		display: 'block',
		font: theme.font.sm,
		marginTop: theme.space.s4,
		whiteSpace: 'normal'
	}),
	feedback: css({
		alignItems: 'start',
		display: 'grid',
		gap: theme.space.s8,
		justifyItems: 'start',
		padding: theme.space.s16
	}),
	pager: css({
		alignItems: 'center',
		borderTop: theme.border.default,
		display: 'flex',
		flexWrap: 'wrap',
		gap: theme.space.s8,
		justifyContent: 'space-between',
		padding: `${theme.space.s8} ${theme.space.s8}`,
		[mq.tabletSmall]: { paddingInline: theme.space.s16 },
		[mq.laptop]: {
			paddingInline: theme.space.s24,
			minHeight: `calc(${theme.space.s64} + ${theme.space.s8})`,
			'& span, & a': { fontSize: theme.fontSize.lg }
		}
	}),
	pagerControls: css({
		alignItems: 'center',
		display: 'flex',
		flexWrap: 'wrap',
		gap: theme.space.s12,
		[mq.laptop]: { gap: theme.space.s28 }
	}),
	link: css({
		alignItems: 'center',
		borderRadius: theme.borderRadius.radiusMedium,
		cursor: 'pointer',
		display: 'inline-flex',
		font: theme.font.button,
		gap: theme.space.s4,
		minHeight: touchHeight,
		'&:link, &:visited': { color: theme.color.primary40, textDecoration: 'none' },
		'&:hover': { color: theme.color.primary20, textDecoration: 'underline' },
		'&:focus-visible': { outline: focusOutline, outlineOffset: 2 }
	}),
	inactivePage: css({
		alignItems: 'center',
		color: theme.color.darkBlue40,
		display: 'inline-flex',
		font: theme.font.button,
		gap: theme.space.s4
	})
};
