import apiClient from '../../../api/http/client';

export const getDesktops = ({ signal } = {}) => apiClient.get('/desktops', { signal });

export const getDesktop = (id, { signal } = {}) => apiClient.get(`/desktop/${id}`, { signal });

export const deleteDesktop = (id) => apiClient.delete(`/desktop/${id}`);

// The desktop joins the desktop groups with the ids `existingGroupIds`, and a new group is made
// for it for every name in `newGroups`.
export const createDesktop = ({ description, newGroups = [], existingGroupIds = [] }) =>
  apiClient.post('/desktop', {
    description,
    groups: newGroups.map((name) => ({ description: name })),
    existingGroupIds,
  });
