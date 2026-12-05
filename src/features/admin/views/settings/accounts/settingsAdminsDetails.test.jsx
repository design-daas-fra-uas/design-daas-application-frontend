import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';

import '../../../../../i18n';
import { getAdmin } from '../../../../../api/admins';
import { getSession } from '../../../../../api/http/session';
import SettingsAdminsDetails from './settingsAdminsDetails';

vi.mock('../../../../../api/admins', () => ({ getAdmin: vi.fn(), deleteAdmin: vi.fn() }));
vi.mock('../../../../../api/http/session', () => ({ getSession: vi.fn() }));
vi.mock('../../../api/daasAdmin', () => ({ deleteUserData: vi.fn() }));
vi.mock('../../../../../components/layout/Header', () => ({ default: () => null }));

beforeEach(() => {
  vi.clearAllMocks();
  getAdmin.mockResolvedValue({ id: 1, name: 'Root', email: 'root@example.com' });
});

const mountPage = () =>
  render(
    <MemoryRouter initialEntries={['/dashboard/admin/settings/admins/1']}>
      <Routes>
        <Route path="/dashboard/admin/settings/admins/:id" element={<SettingsAdminsDetails />} />
      </Routes>
    </MemoryRouter>,
  );

it('offers no delete button for your own account', async () => {
  getSession.mockResolvedValue({ user_id: 1 });
  mountPage();

  expect(await screen.findByText('You cannot delete your own account.')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument();
});

it('offers the delete button for another admin', async () => {
  getSession.mockResolvedValue({ user_id: 2 });
  mountPage();

  expect(await screen.findByRole('button', { name: 'Delete' })).toBeInTheDocument();
});
