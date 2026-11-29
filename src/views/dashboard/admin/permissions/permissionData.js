import { getUserGroups } from '../../../../api/userGroups';
import { getUsers } from '../../../../api/users';
import { RULE_KINDS, getEndpointGroups, getEndpoints, getPermissionRules } from '../../../../api/permissions';

export const RULE_INITIAL_VALUES = { kind: RULE_KINDS[0].kind, subjectId: '', targetId: '', allow: 'true' };
// Endpoints of a group shown in the table before "+N more".
export const GROUP_PREVIEW = 4;

export const ICONS = { user: 'fa-user', userGroup: 'fa-users', endpoint: 'fa-plug', endpointGroup: 'fa-layer-group' };

// Everything the page shows, loaded together so names can be looked up.
export const loadPermissionData = async ({ signal }) => {
  const [endpoints, endpointGroups, rules, users, userGroups] = await Promise.all([
    getEndpoints({ signal }),
    getEndpointGroups({ signal }),
    getPermissionRules({ signal }),
    getUsers({ signal }),
    getUserGroups({ signal }),
  ]);
  const byName = (a, b) => a.functionName.localeCompare(b.functionName);
  return { endpoints: [...endpoints].sort(byName), endpointGroups, rules, users, userGroups };
};

export const includesQuery = (query, ...texts) => {
  const needle = query.trim().toLowerCase();
  return !needle || texts.some((text) => text?.toLowerCase().includes(needle));
};

// Options of the subject and target selects for one rule kind (Select values are strings).
export const subjectOptions = (data, subject) =>
  subject === 'user'
    ? data.users.map((u) => ({ value: String(u.id), label: u.name, hint: u.email, icon: ICONS.user }))
    : data.userGroups.map((g) => ({
        value: String(g.id),
        label: g.description || g.name,
        hint: g.description ? g.name : undefined,
        icon: ICONS.userGroup,
      }));

export const targetOptions = (data, target) =>
  target === 'endpoint'
    ? data.endpoints.map((e) => ({
        value: String(e.id),
        label: e.functionName,
        hint: e.description,
        icon: ICONS.endpoint,
      }))
    : data.endpointGroups.map((g) => ({
        value: String(g.id),
        label: g.name,
        hint: g.description,
        icon: ICONS.endpointGroup,
      }));
