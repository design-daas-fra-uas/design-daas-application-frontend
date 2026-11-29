import { useReducer, useState } from 'react';
import { Alert, Tab, Tabs } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';

import AsyncContent from '../../../../components/feedback/AsyncContent';
import ConfirmDeleteModal from '../../../../components/feedback/ConfirmDeleteModal';
import PageLayout from '../../../../components/layout/PageLayout';
import useResource from '../../../../hooks/useResource';
import { ROUTES } from '../../../../routes';
import { ruleKindOf } from '../../api/permissions';
import { EndpointGroupModal } from './EndpointGroupModal';
import { EndpointGroupsTab } from './EndpointGroupsTab';
import { EndpointsTab } from './EndpointsTab';
import { NO_DIALOG, dialogReducer } from './permissionDialogs';
import { loadPermissionData, subjectOptions } from './permissionData';
import { RuleModal } from './RuleModal';
import { RulesTab } from './RulesTab';

function PermissionsPage() {
  const { t } = useTranslation();
  const { data, status, reload } = useResource(loadPermissionData);
  const [tab, setTab] = useState('rules');
  const [{ dialog, group, pendingDelete }, dispatch] = useReducer(dialogReducer, NO_DIALOG);

  const closeDialog = () => dispatch({ type: 'close' });
  const reloadSilently = () => reload({ silent: true });

  const subjectName = (rule) => {
    const { subject } = ruleKindOf(rule.kind);
    const match = subjectOptions(data, subject).find((o) => o.value === String(rule.subjectId));
    return match?.label ?? `#${rule.subjectId}`;
  };
  const endpointName = (id) => data.endpoints.find((e) => e.id === id)?.functionName ?? `#${id}`;

  const askDelete = (title, name, action) =>
    dispatch({ type: 'askDelete', pendingDelete: { title, message: t('delete-confirm', { name }), action } });
  const editGroup = (editedGroup) => dispatch({ type: 'editGroup', group: editedGroup });

  const tabTitle = (key, count) => (
    <>
      {t(key)}
      <span className="count-badge">{count}</span>
    </>
  );

  return (
    <PageLayout backTo={ROUTES.admin.root} id="permissions" title={t('permissions', 'Permissions')}>
      <Alert variant="info" className="d-flex gap-2">
        <i className="fa-solid fa-circle-info mt-1" aria-hidden="true" />
        <span>{t('permissions-hint')}</span>
      </Alert>
      <AsyncContent status={status} onRetry={reload}>
        {() => (
          <div className="panel">
            <Tabs id="permissions-tabs" activeKey={tab} onSelect={(key) => setTab(key)} className="mb-2">
              <Tab eventKey="rules" title={tabTitle('permission-rules', data.rules.length)}>
                <RulesTab
                  data={data}
                  subjectName={subjectName}
                  onCreate={() => dispatch({ type: 'createRule' })}
                  askDelete={askDelete}
                />
              </Tab>
              <Tab eventKey="groups" title={tabTitle('endpoint-groups', data.endpointGroups.length)}>
                <EndpointGroupsTab
                  data={data}
                  endpointName={endpointName}
                  onCreate={() => editGroup(null)}
                  onEdit={editGroup}
                  askDelete={askDelete}
                />
              </Tab>
              <Tab eventKey="endpoints" title={tabTitle('endpoints', data.endpoints.length)}>
                <EndpointsTab data={data} />
              </Tab>
            </Tabs>

            <RuleModal show={dialog === 'rule'} onHide={closeDialog} onSaved={reloadSilently} data={data} />
            <EndpointGroupModal
              show={dialog === 'endpointGroup'}
              onHide={closeDialog}
              onSaved={reloadSilently}
              data={data}
              group={group}
            />
          </div>
        )}
      </AsyncContent>

      <ConfirmDeleteModal
        show={pendingDelete !== null}
        onHide={() => dispatch({ type: 'cancelDelete' })}
        title={pendingDelete?.title}
        message={pendingDelete?.message}
        onConfirm={() => pendingDelete.action()}
        onDeleted={reloadSilently}
      />
    </PageLayout>
  );
}

export default PermissionsPage;
