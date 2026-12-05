import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import '../../i18n';
import ActionForm from './ActionForm';
import { text } from './fields';

const suggest = () => Promise.resolve([{ value: 'abc123', label: 'daas.contx11' }]);

const open = async (options) => {
  const onSubmit = vi.fn();
  render(
    <ActionForm id="f" fields={[text('id_instance', 'vm-id-instance', { suggest, ...options })]} onSubmit={onSubmit} />,
  );
  await userEvent.click(screen.getByRole('combobox'));
  return screen.findByRole('option');
};

it('lists the ID first', async () => {
  expect(await open({})).toHaveTextContent(/^abc123.*daas\.contx11/);
});

it('lists the name first when asked, and still fills in the ID', async () => {
  const option = await open({ nameFirst: true });
  expect(option).toHaveTextContent(/^daas\.contx11.*abc123/);

  await userEvent.click(option);

  expect(screen.getByRole('combobox')).toHaveValue('abc123');
});
