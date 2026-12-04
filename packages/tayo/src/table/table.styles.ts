import { css } from '@emotion/react';

import { theme } from '../theme';

export const table = {
	root: css({ minWidth: '100%' }),
	header: css({
		'& > :first-of-type': {
			borderStartStartRadius: theme.borderRadius.radiusDefault
		},
		'& > :last-child': {
			borderStartEndRadius: theme.borderRadius.radiusDefault
		}
	}),
	headerCell: css({
		backgroundColor: theme.color.cardBackground80,
		borderBottom: `1px solid ${theme.color.cardBackground60}`,
		height: `calc(${theme.space.s24} * 2)`,
		padding: `${theme.space.s10} ${theme.space.s16}`,
		position: 'relative',
		textAlign: 'start',
		verticalAlign: 'middle'
	}),
	row: css({
		borderBottom: `1px solid ${theme.color.cardBackground90}`,
		'&:last-child': { borderBottom: 'none' }
	}),
	cell: css({
		color: theme.color.textPrimary,
		font: theme.font.md,
		padding: `${theme.space.s10} ${theme.space.s16}`,
		textAlign: 'start',
		verticalAlign: 'middle'
	})
};
