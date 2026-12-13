import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { Button } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import * as Yup from 'yup';

import AsyncContent from '../../../../components/feedback/AsyncContent';
import FormField from '../../../../components/forms/FormField';
import FormModal from '../../../../components/forms/FormModal';
import { NEW_PREFIX, SelectField } from '../../../../components/forms/Select';
import PageLayout from '../../../../components/layout/PageLayout';
import useResource from '../../../../hooks/useResource';
import { ROUTES } from '../../../../routes';

import { getDesktops, createDesktop } from '../../api/desktops';
import { getDesktopGroups } from '../../api/desktopGroups';
import { namesOf } from './desktopFormat';

const INITIAL_VALUES = { description: '', groups: [] };

function Desktops() {
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const { t } = useTranslation();
  const { data, status, reload } = useResource(getDesktops);
  // Only used to show group names; the list works without them.
  const { data: groups, reload: reloadGroups } = useResource(getDesktopGroups);
  const desktops = data ?? [];

  const validationSchema = useMemo(
    () =>
      Yup.object().shape({
        description: Yup.string()
          .trim()
          .required(t('error-desktop-main-description', 'Desktop main description invalid')),
        // A group from the list, or the name of a new one: at least one
        groups: Yup.array().of(Yup.string()).min(1, t('error-desktop-sub-description')),
      }),
    [t],
  );
  const groupOptions = (groups ?? []).map((group) => ({ value: String(group.id), label: group.description }));

  return (
    <PageLayout
      backTo={ROUTES.admin.root}
      id="desktops"
      title={t('desktops')}
      actions={
        <Button size="sm" onClick={() => setCreateModalOpen(true)}>
          <i className="fa-solid fa-plus me-2" aria-hidden="true" />
          {t('desktop-new')}
        </Button>
      }
    >
      <section className="panel" aria-labelledby="desktops-list-title">
        <h2 id="desktops-list-title" className="panel-title">
          {t('desktops')} <span className="count-badge">{desktops.length}</span>
        </h2>
        <AsyncContent status={status} onRetry={reload}>
          {desktops.length === 0 ? (
            <p className="empty-state">{t('desktop-empty')}</p>
          ) : (
            <ul className="entity-list">
              {desktops.map((desktop) => (
                <li key={desktop.id}>
                  <div className="entity-main">
                    <span className="entity-name">{desktop.description}</span>
                    <span className="entity-meta">
                      {desktop.groups?.length
                        ? t('desktop-in-groups', { names: namesOf(desktop.groups, groups) })
                        : t('desktop-no-groups')}
                    </span>
                  </div>
                  <Link className="btn btn-outline-primary btn-sm" to={ROUTES.admin.desktopDetail(desktop.id)}>
                    {t('details')}
                    <span className="visually-hidden">: {desktop.description}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </AsyncContent>
      </section>
      <FormModal
        show={createModalOpen}
        onHide={() => setCreateModalOpen(false)}
        title={t('desktop-create')}
        titleId="create-desktop-modal-title"
        initialValues={INITIAL_VALUES}
        validationSchema={validationSchema}
        onSubmit={({ description, groups: chosen }) =>
          createDesktop({
            description: description.trim(),
            newGroups: chosen.filter((v) => v.startsWith(NEW_PREFIX)).map((v) => v.slice(NEW_PREFIX.length)),
            existingGroupIds: chosen.filter((v) => !v.startsWith(NEW_PREFIX)).map(Number),
          })
        }
        onSaved={() => {
          reload();
          reloadGroups();
        }}
        fullWidthSubmit
      >
        <FormField name="description" label={t('desktop-name')} autoComplete="off" />
        <SelectField
          name="groups"
          label={t('desktop-groups')}
          hint={t('desktop-groups-hint')}
          placeholder={t('desktop-groups-placeholder')}
          options={groupOptions}
          multiple
          creatable
          status={groups ? 'loaded' : 'loading'}
        />
      </FormModal>
    </PageLayout>
  );
}

export default Desktops;
