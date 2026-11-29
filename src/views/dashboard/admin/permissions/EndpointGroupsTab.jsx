import { deleteEndpointGroup } from '../../../../api/permissions';
import { useState } from 'react';
import { Table } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import { includesQuery, GROUP_PREVIEW } from './permissionData';
import { Toolbar, IconButton, CreateButton } from './PermissionControls';

export function EndpointGroupsTab({ data, endpointName, onCreate, onEdit, askDelete }) {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState(null);
  const visible = data.endpointGroups.filter((group) =>
    includesQuery(query, group.name, group.description, ...group.endpointIds.map(endpointName)),
  );

  return (
    <>
      <Toolbar
        query={query}
        onQuery={setQuery}
        placeholder={t('search-endpoint-groups')}
        shown={visible.length}
        total={data.endpointGroups.length}
        action={<CreateButton label={t('create-endpoint-group')} onClick={onCreate} />}
      />
      {visible.length === 0 ? (
        <p className="empty-state">{data.endpointGroups.length ? t('no-matches') : t('no-endpoint-groups')}</p>
      ) : (
        <Table hover responsive className="data-table">
          <thead>
            <tr>
              <th>{t('name')}</th>
              <th>{t('endpoints')}</th>
              <th aria-label={t('actions')} />
            </tr>
          </thead>
          <tbody>
            {visible.map((group) => {
              const names = group.endpointIds.map(endpointName).sort();
              const isOpen = expanded === group.id;
              const shown = isOpen ? names : names.slice(0, GROUP_PREVIEW);
              return (
                <tr key={group.id}>
                  <td className="group-name-cell">
                    <div className="fw-medium">{group.name}</div>
                    {group.description && <div className="text-muted small">{group.description}</div>}
                  </td>
                  <td>
                    <div className="pill-list">
                      <span className="count-badge ms-0">{names.length}</span>
                      {shown.map((name) => (
                        <span key={name} className="tag-pill">
                          {name}
                        </span>
                      ))}
                      {names.length > GROUP_PREVIEW && (
                        <button
                          type="button"
                          className="pill-more"
                          aria-expanded={isOpen}
                          onClick={() => setExpanded(isOpen ? null : group.id)}
                        >
                          {isOpen ? t('show-less') : t('show-more', { count: names.length - GROUP_PREVIEW })}
                        </button>
                      )}
                    </div>
                  </td>
                  <td className="text-end text-nowrap">
                    <IconButton icon="fa-pen" label={`${t('edit')}: ${group.name}`} onClick={() => onEdit(group)} />
                    <IconButton
                      icon="fa-trash"
                      label={`${t('delete')} ${group.name}`}
                      onClick={() =>
                        askDelete(t('delete-endpoint-group'), group.name, () => deleteEndpointGroup(group.id))
                      }
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      )}
    </>
  );
}
