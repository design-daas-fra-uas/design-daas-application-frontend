import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import * as Yup from 'yup';

import FormModal from '../../../../components/forms/FormModal';
import { createPermissionRule } from '../../api/permissions';
import { RULE_INITIAL_VALUES } from './permissionData';
import { RuleFields } from './RuleFields';

export function RuleModal({ show, onHide, onSaved, data }) {
  const { t } = useTranslation();
  const required = t('error-required', 'This field is required.');
  const schema = useMemo(
    () => Yup.object().shape({ subjectId: Yup.string().required(required), targetId: Yup.string().required(required) }),
    [required],
  );
  return (
    <FormModal
      show={show}
      onHide={onHide}
      title={t('create-rule')}
      titleId="create-rule-modal-title"
      initialValues={RULE_INITIAL_VALUES}
      validationSchema={schema}
      requireDirty={false}
      onSubmit={({ kind, subjectId, targetId, allow }) =>
        createPermissionRule({
          kind,
          subjectId: Number(subjectId),
          targetId: Number(targetId),
          allow: allow === 'true',
        })
      }
      onSaved={onSaved}
    >
      <RuleFields data={data} />
    </FormModal>
  );
}
