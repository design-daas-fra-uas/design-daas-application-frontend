import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import '../../../../i18n';
import { getUnusedImages, pruneImages } from '../../api/docker';
import ImageCleanupModal from './ImageCleanupModal';

vi.mock('../../api/docker', () => ({ getUnusedImages: vi.fn(), pruneImages: vi.fn() }));

beforeEach(() => vi.clearAllMocks());

const open = () => render(<ImageCleanupModal show onHide={() => {}} onCleaned={() => {}} />);

it('shows what would go and removes nothing before a yes', async () => {
  getUnusedImages.mockResolvedValue([
    { id: 'a', size: 1024 ** 2 },
    { id: 'b', size: 1024 ** 2 },
  ]);
  pruneImages.mockResolvedValue({ removed: 2, freed: 1024 ** 2 });
  open();

  expect(await screen.findByText(/Unused images: 2/)).toBeInTheDocument();
  expect(pruneImages).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole('button', { name: 'Delete unused images' }));

  expect(await screen.findByRole('status')).toHaveTextContent('Removed images: 2');
});

it('offers no delete when there is nothing', async () => {
  getUnusedImages.mockResolvedValue([]);
  open();

  expect(await screen.findByText('There are no unused images.')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Delete unused images' })).not.toBeInTheDocument();
});
