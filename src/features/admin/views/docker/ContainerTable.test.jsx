import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import '../../../../i18n';
import { getContainerLogs, getContainers, stopContainer } from '../../api/docker';
import ContainerTable from './ContainerTable';

vi.mock('../../api/docker', () => ({ getContainers: vi.fn(), stopContainer: vi.fn(), getContainerLogs: vi.fn() }));

beforeEach(() => {
  vi.clearAllMocks();
  getContainers.mockResolvedValue([
    { name: 'daas-auth', id_container: 'a'.repeat(64), status: 'running' },
    {
      name: 'daas.contx11',
      id_container: 'b'.repeat(64),
      status: 'running',
      instance: { id: 'i1', id_object: 'contx11', environment: '' },
    },
  ]);
  stopContainer.mockResolvedValue({});
});

it('offers actions for desktops only', async () => {
  render(<ContainerTable />);

  const system = await screen.findByRole('row', { name: /daas-auth/ });
  expect(within(system).getByText('System')).toBeInTheDocument();
  expect(within(system).queryByRole('button')).not.toBeInTheDocument();
  const rows = screen.getAllByRole('row').map((row) => row.textContent);
  expect(rows[1]).toContain('daas.contx11');
  expect(rows[1]).not.toContain('System');
  expect(screen.getByRole('button', { name: 'Stop daas.contx11' })).toBeEnabled();
});

it('stops a desktop only after a yes', async () => {
  render(<ContainerTable />);

  await userEvent.click(await screen.findByRole('button', { name: 'Stop daas.contx11' }));
  expect(stopContainer).not.toHaveBeenCalled();
  await userEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Stop' }));

  expect(stopContainer).toHaveBeenCalledWith('i1');
});

it('reads the log of the instance', async () => {
  getContainerLogs.mockResolvedValue('hello');
  render(<ContainerTable />);

  await userEvent.click(await screen.findByRole('button', { name: 'Logs daas.contx11' }));

  expect(await screen.findByText(/hello/)).toBeInTheDocument();
  expect(getContainerLogs).toHaveBeenCalledWith('i1');
});
