import type { Meta, StoryObj } from '@storybook/react-vite';
import { Placeholder } from '../app/Placeholder';

const meta = {
  title: 'App/Placeholder',
  component: Placeholder,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Placeholder>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
