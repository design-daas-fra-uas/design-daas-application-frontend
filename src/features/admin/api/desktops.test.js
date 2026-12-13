import apiClient from '../../../api/http/client';
import { createDesktop } from './desktops';

vi.mock('../../../api/http/client', () => ({ default: { post: vi.fn() } }));

it('joins the chosen groups and makes a new one for each new name', async () => {
  await createDesktop({ description: 'A', existingGroupIds: [3] });
  await createDesktop({ description: 'B', newGroups: ['New', 'Other'], existingGroupIds: [] });

  expect(apiClient.post).toHaveBeenNthCalledWith(1, '/desktop', {
    description: 'A',
    groups: [],
    existingGroupIds: [3],
  });
  expect(apiClient.post).toHaveBeenNthCalledWith(2, '/desktop', {
    description: 'B',
    groups: [{ description: 'New' }, { description: 'Other' }],
    existingGroupIds: [],
  });
});
