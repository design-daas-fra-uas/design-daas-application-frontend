import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';

import '../../../i18n';
import { getAdmins } from '../../../api/admins';
import { getUsers } from '../../../api/users';
import { getLimitOverview } from '../api/limits';
import Limitation from './limitation';

vi.mock('../../../api/admins', () => ({ getAdmins: vi.fn() }));
vi.mock('../../../api/users', () => ({ getUsers: vi.fn() }));
vi.mock('../api/limits', () => ({ getLimitOverview: vi.fn(), putLimit: vi.fn(), removeLimit: vi.fn() }));
vi.mock('../../../components/layout/Header', () => ({ default: () => null }));

const limit = (id, cpus) => ({
  id_owner: id,
  vm_max: 1,
  container_max: 1,
  obj_max: 2,
  cpu_max: cpus,
  mem_max: 2 * 1024 ** 3,
  dsk_max: 10 * 1024 ** 3,
});

beforeEach(() => {
  vi.clearAllMocks();
  getAdmins.mockResolvedValue([{ id: 1, name: 'Root', email: 'root@example.com' }]);
  getUsers.mockResolvedValue([
    { id: 7, name: 'Alice', email: 'alice@example.com' },
    { id: 8, name: 'Bob', email: 'bob@example.com' },
  ]);
  getLimitOverview.mockResolvedValue({ fallback: limit(-1, 2), syslimit: limit(-1, 16), limits: [limit(8, 6)] });
});

it('lists every user, with the default limit when they have no own one', async () => {
  render(
    <MemoryRouter>
      <Limitation />
    </MemoryRouter>,
  );

  const alice = await screen.findByRole('row', { name: /alice@example.com/ });
  expect(within(alice).getByText('Default')).toBeInTheDocument();
  expect(within(alice).getByRole('button', { name: /Remove limit/ })).toBeDisabled();
  expect(within(alice).getByRole('button', { name: /Edit limit|Set a limit/ })).toBeEnabled();

  const bob = screen.getByRole('row', { name: /bob@example.com/ });
  expect(within(bob).queryByText('Default')).not.toBeInTheDocument();
  expect(within(bob).getByText('6')).toBeInTheDocument();
  expect(within(bob).getByRole('button', { name: /Remove limit/ })).toBeEnabled();

  expect(screen.queryByText('root@example.com')).not.toBeInTheDocument();
});
