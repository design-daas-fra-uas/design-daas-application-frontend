// What the permissions page has open besides the tabs: the rule or endpoint group form,
// or the "really delete?" question. At most one of them at a time.
export const NO_DIALOG = { dialog: null, group: null, pendingDelete: null };

export function dialogReducer(state, action) {
  switch (action.type) {
    case 'createRule':
      return { ...NO_DIALOG, dialog: 'rule' };
    case 'editGroup': // group is null when creating one
      return { ...NO_DIALOG, dialog: 'endpointGroup', group: action.group };
    case 'askDelete': // pendingDelete: { title, message, action }
      return { ...state, pendingDelete: action.pendingDelete };
    case 'cancelDelete':
      return { ...state, pendingDelete: null };
    case 'close':
      return { ...state, dialog: null };
    default:
      return state;
  }
}
