import { css } from '@emotion/react';
import { mq, theme } from '@wealth-wing/tayo';

const focusOutline = `2px solid ${theme.color.primary40}`;

export const preview = {
	body: css({
		display: 'grid',
		gap: theme.space.s16,
		overflowWrap: 'anywhere',
		[mq.tabletLarge]: { gap: theme.space.s20 }
	}),
	details: css({
		alignItems: 'center',
		borderBlock: theme.border.default,
		display: 'grid',
		gap: theme.space.s12,
		margin: 0,
		paddingBlock: theme.space.s16,
		[mq.tabletLarge]: {
			gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
			paddingBlock: theme.space.s24
		}
	}),
	amount: css({
		fontVariantNumeric: 'tabular-nums',
		[mq.tabletLarge]: { font: theme.font.h1 }
	}),
	attributes: css({
		display: 'grid',
		gap: theme.space.s4,
		margin: 0,
		[mq.tabletLarge]: {
			borderInlineStart: theme.border.default,
			paddingInlineStart: theme.space.s24
		},
		'& dt': { position: 'absolute' },
		'& dd': {
			alignItems: 'center',
			display: 'flex',
			gap: theme.space.s8,
			margin: 0,
			minWidth: 0
		},
		'& svg': { flexShrink: 0 }
	}),
	description: css({ gridColumn: '1 / -1' }),
	columns: css({
		display: 'grid',
		gap: theme.space.s16,
		[mq.tabletLarge]: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 0 }
	}),
	summaryRegion: css({
		minWidth: 0,
		[mq.tabletLarge]: { paddingInlineEnd: theme.space.s24 }
	}),
	previousRegion: css({
		alignContent: 'start',
		borderBlockStart: theme.border.default,
		minWidth: 0,
		paddingBlockStart: theme.space.s16,
		[mq.tabletLarge]: {
			borderBlockStart: 0,
			borderInlineStart: theme.border.default,
			paddingBlockStart: 0,
			paddingInlineStart: theme.space.s24
		}
	}),
	stack: css({ display: 'grid', gap: theme.space.s8, minWidth: 0 }),
	overview: css({ display: 'grid', gap: theme.space.s12, marginTop: theme.space.s12 }),
	metrics: css({
		display: 'grid',
		gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
		gap: theme.space.s8,
		fontVariantNumeric: 'tabular-nums',
		'& > * + *': {
			borderInlineStart: theme.border.default,
			paddingInlineStart: theme.space.s8
		},
		[mq.tabletSmall]: {
			gap: theme.space.s12,
			'& > * + *': { paddingInlineStart: theme.space.s12 }
		}
	}),
	comparison: css({
		borderTop: theme.border.default,
		display: 'grid',
		gap: theme.space.s4,
		paddingTop: theme.space.s8
	}),
	list: css({ listStyle: 'none', margin: 0, padding: 0 }),
	historyItem: css({
		borderBlockEnd: theme.border.default
	}),
	historyRow: css({
		alignItems: 'center',
		color: theme.color.textPrimary,
		display: 'grid',
		gap: theme.space.s8,
		gridTemplateColumns: 'minmax(0, 1fr) max-content',
		minHeight: theme.space.s40,
		padding: `${theme.space.s8} 0`,
		textAlign: 'start',
		whiteSpace: 'normal',
		width: '100%',
		'&:hover:not([aria-disabled="true"])': {
			backgroundColor: theme.color.cardBackground90,
			color: theme.color.textPrimary
		},
		'&:focus-visible': { outline: focusOutline, outlineOffset: 2 }
	}),
	historyAmount: css({ fontVariantNumeric: 'tabular-nums', textAlign: 'end' }),
	action: css({
		color: theme.color.primary40,
		justifySelf: 'start',
		minHeight: theme.space.s40,
		padding: 0,
		textAlign: 'start',
		whiteSpace: 'normal',
		'& svg': { flexShrink: 0 },
		'&:hover:not([aria-disabled="true"])': {
			backgroundColor: 'transparent',
			color: theme.color.primary20,
			textDecoration: 'underline'
		},
		'&:focus-visible': { outline: focusOutline, outlineOffset: 2 }
	}),
	loadMore: css({
		justifySelf: 'start',
		minHeight: theme.space.s40,
		paddingInline: theme.space.s12,
		'&:focus-visible': { outline: focusOutline, outlineOffset: 2 }
	}),
	focusTarget: css({
		minWidth: 0,
		'&:focus-visible': { outline: focusOutline, outlineOffset: 2 }
	})
};
