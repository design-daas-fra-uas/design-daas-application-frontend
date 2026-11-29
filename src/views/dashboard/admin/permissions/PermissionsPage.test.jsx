import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';

import '../../../../i18n';
import { deleteEndpointGroup } from '../../../../api/permissions';
import PermissionsPage from './PermissionsPage';

vi.mock('../../../../api/permissions', async (importOriginal) => ({
  ...(await importOriginal()),
  getEndpoints: vi.fn().mockResolvedValue([{ id: 1, functionName: 'vm_start', description: 'Starts a VM' }]),
  getEndpointGroups: vi
    .fn()
    .mockResolvedValue([{ id: 5, name: 'vm-tools', description: 'VM functions', endpointIds: [1] }]),
  getPermissionRules: vi.fn().mockResolvedValue([]),
  deleteEndpointGroup: vi.fn().mockResolvedValue(undefined),
  createEndpointGroup: vi.fn(),
  updateEndpointGroup: vi.fn(),
  createPermissionRule: vi.fn(),
  deletePermissionRule: vi.fn(),
}));
vi.mock('../../../../api/users', () => ({ getUsers: vi.fn().mockResolvedValue([]) }));
vi.mock('../../../../api/userGroups', () => ({ getUserGroups: vi.fn().mockResolvedValue([]) }));
vi.mock('../../../../components/header', () => ({ default: () => null }));

const mountPage = () =>
  render(
    <MemoryRouter>
      <PermissionsPage />
    </MemoryRouter>,
  );

it('shows the three tabs with their counts', async () => {
  mountPage();
  expect(await screen.findByRole('tab', { name: /Rules\s*0/ })).toBeInTheDocument();
  expect(screen.getByRole('tab', { name: /Endpoint groups\s*1/ })).toBeInTheDocument();
  expect(screen.getByRole('tab', { name: /Endpoints\s*1/ })).toBeInTheDocument();
});

it('opens the rule form and closes it again', async () => {
  mountPage();
  await userEvent.click(await screen.findByRole('button', { name: 'Create rule' }));
  const dialog = await screen.findByRole('dialog');
  expect(within(dialog).getAllByRole('combobox')).toHaveLength(3); // kind, subject and target
  await userEvent.click(within(dialog).getByRole('button', { name: /cancel|close/i }));
  // the modal fades out first
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
});

it('asks before deleting an endpoint group, then deletes it', async () => {
  mountPage();
  await userEvent.click(await screen.findByRole('tab', { name: /Endpoint groups/ }));
  await userEvent.click(await screen.findByRole('button', { name: /^Delete/ }));
  const dialog = await screen.findByRole('dialog');
  await userEvent.click(within(dialog).getByRole('button', { name: 'Delete' }));
  expect(deleteEndpointGroup).toHaveBeenCalledWith(5);
});
