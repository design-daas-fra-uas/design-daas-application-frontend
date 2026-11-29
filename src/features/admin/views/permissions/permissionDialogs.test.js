import { NO_DIALOG, dialogReducer } from './permissionDialogs';

describe('dialogReducer', () => {
  it('opens the rule form and closes it again', () => {
    const open = dialogReducer(NO_DIALOG, { type: 'createRule' });
    expect(open.dialog).toBe('rule');
    expect(dialogReducer(open, { type: 'close' }).dialog).toBeNull();
  });

  it('edits a group, or creates one when no group is given', () => {
    const group = { id: 3, name: 'g' };
    expect(dialogReducer(NO_DIALOG, { type: 'editGroup', group })).toMatchObject({ dialog: 'endpointGroup', group });
    expect(dialogReducer(NO_DIALOG, { type: 'editGroup', group: null }).group).toBeNull();
  });

  it('keeps a delete question apart from the forms', () => {
    const asked = dialogReducer(NO_DIALOG, { type: 'askDelete', pendingDelete: { title: 'x' } });
    expect(asked.pendingDelete).toEqual({ title: 'x' });
    expect(asked.dialog).toBeNull();
    expect(dialogReducer(asked, { type: 'cancelDelete' }).pendingDelete).toBeNull();
  });

  it('ignores unknown actions', () => {
    expect(dialogReducer(NO_DIALOG, { type: 'nope' })).toBe(NO_DIALOG);
  });
});
