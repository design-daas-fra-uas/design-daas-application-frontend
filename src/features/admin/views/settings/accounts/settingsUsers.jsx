import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Col, Row } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';

import AccountFields from '../../../../../components/forms/AccountFields';
import ActionLink from '../../../../../components/layout/ActionLink';
import AsyncContent from '../../../../../components/feedback/AsyncContent';
import EntityList from '../../../../../components/EntityList';
import FormField from '../../../../../components/forms/FormField';
import FormModal from '../../../../../components/forms/FormModal';
import PageLayout from '../../../../../components/layout/PageLayout';
import UserInfoModal from '../../../../../components/UserInfoModal';
import useAccountSchemas, { NO_GROUP } from '../../../../../hooks/useAccountSchemas';
import useResource from '../../../../../hooks/useResource';
import { ROUTES } from '../../../../../routes';

import { getUsers, createUser } from '../../../../../api/users';
import { getUserGroups } from '../../../../../api/userGroups';

const INITIAL_VALUES = { name: '', password: '', email: '', group: NO_GROUP };

function SettingsUsers() {
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const { t } = useTranslation();
  const navigate = useNavigate();

  const { data: users, status, reload } = useResource(getUsers);
  const { data: groups } = useResource(getUserGroups);

  const { userSchema } = useAccountSchemas(t);

  const submitCreateUser = ({ name, email, password, group }) =>
    createUser({ name: name.trim(), email: email.trim(), password, groups: [Number(group)] });

  return (
    <PageLayout backTo={ROUTES.admin.root} id="dashboardAdminSettingsUser" title={t('user-management')}>
      <Row>
        <Col xs={12}>
          <h2 className="panel-title">{t('users')}</h2>
        </Col>
        <Col xs={12}>
          <AsyncContent status={status} onRetry={reload}>
            <div>
              <EntityList
                items={users ?? []}
                onSettings={(user) => navigate(ROUTES.admin.userDetail(user.id))}
                onInfo={setSelectedUser}
              />
            </div>
          </AsyncContent>
        </Col>
      </Row>
      <Row>
        <Col xs={12} md={6} lg={4}>
          <ActionLink onClick={() => setCreateModalOpen(true)}>{t('create-user')}</ActionLink>
        </Col>
      </Row>
      <FormModal
        show={createModalOpen}
        onHide={() => setCreateModalOpen(false)}
        title={t('create-user')}
        titleId="create-user-modal-title"
        initialValues={INITIAL_VALUES}
        validationSchema={userSchema}
        requireDirty={false}
        fullWidthSubmit
        onSubmit={submitCreateUser}
        onSaved={reload}
      >
        <AccountFields />
        <FormField name="group" label={t('group')} as="select">
          <option value={NO_GROUP}>{t('select-group')}</option>
          {(groups ?? []).map((group) => (
            <option key={group.id} value={group.id}>
              {group.description}
            </option>
          ))}
        </FormField>
      </FormModal>
      <UserInfoModal user={selectedUser} onHide={() => setSelectedUser(null)} />
    </PageLayout>
  );
}

export default SettingsUsers;
