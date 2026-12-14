import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import '../../../i18n';
import { daasClient } from '../../../api/http/client';
import ActionPanel from '../ActionPanel';

vi.mock('../../../api/http/client', () => ({
  daasClient: { post: vi.fn() },
  isDaasSuccess: (response) => response.data.response_code === 200,
}));

const send = async (action, alert = vi.fn()) => {
  render(<ActionPanel action={{ key: 'a', endpoint: '/x', fields: [], ...action }} showRequestAlert={alert} />);
  await userEvent.click(screen.getByRole('button', { name: 'Submit' }));
  return alert;
};

beforeEach(() => vi.clearAllMocks());

it('shows the log of a failed build under the form', async () => {
  daasClient.post.mockRejectedValue({ response: { status: 400, data: { sys_log: 'Step 1\nBuild failed: boom' } } });

  const alert = await send({ result: 'log', showLogOnFailure: true });

  expect(await screen.findByText(/Build failed: boom/)).toBeInTheDocument();
  expect(alert).toHaveBeenCalledWith(false, '/x: failed, see the log below');
});

it('sums an inspected image up before the full data', async () => {
  const attrs = { Id: 'sha256:abc', RepoTags: ['daas.contx11:latest'], Os: 'linux', Architecture: 'amd64' };
  daasClient.post.mockResolvedValue({ data: { response_code: 200, response_data: attrs } });

  await send({ result: 'image' });

  expect(await screen.findByText('linux / amd64')).toBeInTheDocument();
  expect(screen.getByText('All details')).toBeInTheDocument();
});

it('asks before sending, and the form can be submitted again after "No"', async () => {
  daasClient.post.mockResolvedValue({ data: { response_code: 200 } });
  render(
    <ActionPanel
      action={{
        key: 'a',
        endpoint: '/x',
        fields: [],
        confirm: { title: 'docker-stop-title', message: 'docker-stop-confirm', label: 'docker-stop' },
      }}
      showRequestAlert={vi.fn()}
    />,
  );

  await userEvent.click(screen.getByRole('button', { name: 'Submit' }));
  await userEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'No' }));
  expect(daasClient.post).not.toHaveBeenCalled();
  expect(screen.getByRole('button', { name: 'Submit' })).toBeEnabled();

  await userEvent.click(screen.getByRole('button', { name: 'Submit' }));
  await userEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Stop' }));
  expect(daasClient.post).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('button', { name: 'Submit' })).toBeEnabled();
});
