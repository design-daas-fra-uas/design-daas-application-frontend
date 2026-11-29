import { useMemo, useState } from 'react';
import { Table } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import { includesQuery } from './permissionData';
import { Toolbar } from './PermissionControls';

export function EndpointsTab({ data }) {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  // Endpoint id -> names of the groups it is in
  const groupsOf = useMemo(() => {
    const result = new Map();
    data.endpointGroups.forEach((group) =>
      group.endpointIds.forEach((id) => result.set(id, [...(result.get(id) ?? []), group.name])),
    );
    return result;
  }, [data.endpointGroups]);
  const visible = data.endpoints.filter((e) => includesQuery(query, e.functionName, e.description));

  return (
    <>
      <p className="text-muted small mb-0">
        <i className="fa-solid fa-rotate me-2" aria-hidden="true" />
        {t('endpoints-hint')}
      </p>
      <Toolbar
        query={query}
        onQuery={setQuery}
        placeholder={t('search-endpoints')}
        shown={visible.length}
        total={data.endpoints.length}
      />
      {visible.length === 0 ? (
        <p className="empty-state">{data.endpoints.length ? t('no-matches') : t('no-endpoints')}</p>
      ) : (
        <div className="table-scroll">
          <Table hover className="data-table">
            <thead>
              <tr>
                <th>{t('name')}</th>
                <th>{t('description')}</th>
                <th>{t('endpoint-groups')}</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((endpoint) => (
                <tr key={endpoint.id}>
                  <td className="text-nowrap">
                    <code className="endpoint-name">{endpoint.functionName}</code>
                  </td>
                  <td className="text-muted small">{endpoint.description}</td>
                  <td>
                    <div className="pill-list">
                      {(groupsOf.get(endpoint.id) ?? []).map((name) => (
                        <span key={name} className="tag-pill">
                          {name}
                        </span>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      )}
    </>
  );
}
