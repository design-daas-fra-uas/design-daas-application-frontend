import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import * as Yup from 'yup';

import FormField from '../../../../components/forms/FormField';
import FormModal from '../../../../components/forms/FormModal';
import { SelectField } from '../../../../components/forms/Select';
import { createEndpointGroup, updateEndpointGroup } from '../../api/permissions';
import { targetOptions } from './permissionData';

// Create an endpoint group, or edit `group`.
export function EndpointGroupModal({ show, onHide, onSaved, data, group }) {
  const { t } = useTranslation();
  const required = t('error-required', 'This field is required.');
  const schema = useMemo(() => Yup.object().shape({ name: Yup.string().trim().required(required) }), [required]);
  const initialValues = group
    ? { name: group.name, description: group.description ?? '', endpointIds: group.endpointIds.map(String) }
    : { name: '', description: '', endpointIds: [] };
  const save = ({ name, description, endpointIds }) => {
    const payload = { name: name.trim(), description, endpointIds: endpointIds.map(Number) };
    return group ? updateEndpointGroup(group.id, payload) : createEndpointGroup(payload);
  };

  return (
    <FormModal
      show={show}
      onHide={onHide}
      title={group ? t('edit-endpoint-group') : t('create-endpoint-group')}
      titleId="endpoint-group-modal-title"
      initialValues={initialValues}
      validationSchema={schema}
      onSubmit={save}
      onSaved={onSaved}
    >
      <FormField name="name" label={t('name', 'Name')} htmlFor="endpoint-group-name" />
      <FormField name="description" label={t('description', 'Description')} htmlFor="endpoint-group-description" />
      <SelectField name="endpointIds" label={t('endpoints')} options={targetOptions(data, 'endpoint')} multiple />
    </FormModal>
  );
}
