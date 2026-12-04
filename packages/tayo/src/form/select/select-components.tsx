import React from 'react';
import { components, ControlProps, MenuProps } from 'react-select';

import { Icon, IconName } from '../../icon';
import type { Color } from '../../theme';
import { mergeRefs } from '../../utils/merge-refs';
import { useSelect } from './select.provider';

type SelectControlProps = ControlProps & {
	icon?: IconName;
	iconColor?: Color;
};

export const SelectControl = ({
	children,
	icon,
	iconColor = 'indigo100',
	...restProps
}: SelectControlProps) => {
	return (
		<components.Control {...restProps}>
			{icon && <Icon name={icon} color={iconColor} aria-hidden="true" />}
			{children}
		</components.Control>
	);
};

export const makeSelectControl = (icon?: IconName, color?: Color) => {
	return (props: ControlProps) => <SelectControl {...props} icon={icon} iconColor={color} />;
};

export const SelectMenu = ({ innerRef, ...rest }: MenuProps) => {
	const { currentMenuWidth, setCurrentMenuWidth } = useSelect();
	const ref = React.useRef<HTMLDivElement>(null);

	const mergedRef = mergeRefs<HTMLDivElement | null>(ref, innerRef);

	React.useLayoutEffect(() => {
		if (ref.current) {
			const { width } = ref.current.getBoundingClientRect();
			if (width > currentMenuWidth) {
				setCurrentMenuWidth(width);
			}
		}
	}, [currentMenuWidth, setCurrentMenuWidth]);

	return <components.Menu innerRef={mergedRef} {...rest} />;
};
