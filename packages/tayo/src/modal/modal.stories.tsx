import { useArgs } from '@storybook/preview-api';
import { Meta, StoryObj } from '@storybook/react';

import { Button } from '../button';
import { Flex } from '../containers';
import { Text } from '../text';
import { Modal, ModalBody, ModalFooter, ModalHeader } from './modal';

const ModalContent = ({ onClose }: { onClose: () => void }) => {
	return (
		<>
			<ModalBody>
				<Text tag="p">This is a ModalSection.</Text>
				<Text tag="p">
					Lorem ipsum dolor sit amet consectetur adipisicing elit. Nemo consequuntur totam
					harum, debitis neque laudantium. Architecto asperiores cumque ipsum et accusamus
					facere, optio minus quidem explicabo unde inventore sit est!
				</Text>
				<Text tag="p">
					Lorem ipsum dolor sit amet consectetur adipisicing elit. Nemo consequuntur totam
					harum, debitis neque laudantium. Architecto asperiores cumque ipsum et accusamus
					facere, optio minus quidem explicabo unde inventore sit est!
				</Text>
			</ModalBody>
			<ModalFooter>
				<Flex direction="row" justifyContent="space-between">
					<Button onClick={onClose} variant="tertiary" format="outline">
						Close
					</Button>
					<Flex direction="row" gap="s16">
						<Button
							// eslint-disable-next-line no-alert
							onClick={() => alert('Primary Action')}
							variant="tertiary"
							format="outline"
						>
							Primary Action
						</Button>
						<Button
							// eslint-disable-next-line no-alert
							onClick={() => alert('Secondary Action')}
							variant="tertiary"
							format="outline"
						>
							Secondary Action
						</Button>
					</Flex>
				</Flex>
			</ModalFooter>
		</>
	);
};

const meta = {
	title: 'Modal',
	component: Modal,
	argTypes: {
		children: {
			control: false
		}
	},
	decorators: [
		(_Story, ctx) => {
			const [, setArgs] = useArgs<typeof ctx.args>();

			const onClose = () => {
				setArgs({ isOpen: false });
			};

			return (
				<div>
					<Button
						onClick={() => setArgs({ isOpen: true })}
						variant="primary"
						format="regular"
					>
						Open Modal
					</Button>

					<Modal {...ctx.args} onClose={onClose}>
						<ModalHeader title="Modal Title" />
						{ctx.args.variant === 'sheet' ? (
							<ModalBody>
								<Text tag="p">
									A bottom sheet keeps its heading and Close button visible while
									long content scrolls.
								</Text>
							</ModalBody>
						) : (
							<ModalContent onClose={onClose} />
						)}
					</Modal>
				</div>
			);
		}
	]
} satisfies Meta<typeof Modal>;

export default meta;

export const ModalStory: StoryObj<typeof meta> = {
	args: {
		'aria-label': 'Modal Title',
		isOpen: false,
		children: '',
		onClose: () => {},
		variant: 'floatingsmall'
	}
};

export const BottomSheet: StoryObj<typeof meta> = {
	args: { ...ModalStory.args, variant: 'sheet' }
};
