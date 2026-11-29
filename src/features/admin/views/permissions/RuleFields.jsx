import FormField from '../../../../components/forms/FormField';
import { useTranslation } from 'react-i18next';
import { Field, useFormikContext } from 'formik';
import { SelectField } from '../../../../components/forms/Select';
import { RULE_KINDS, ruleKindOf } from '../../api/permissions';
import { subjectOptions, targetOptions } from './permissionData';

// Subject and target selects follow the selected kind; changing the kind clears them.
export function RuleFields({ data }) {
  const { t } = useTranslation();
  const { values, handleChange, setFieldValue } = useFormikContext();
  const { subject, target } = ruleKindOf(values.kind);

  const selectKind = (event) => {
    handleChange(event);
    setFieldValue('subjectId', '');
    setFieldValue('targetId', '');
  };

  return (
    <>
      <FormField name="kind" label={t('rule-kind')} as="select" onChange={selectKind} hint={t('rule-kind-hint')}>
        {RULE_KINDS.map(({ kind }) => (
          <option key={kind} value={kind}>
            {t(`rule-kind-${kind}`)}
          </option>
        ))}
      </FormField>
      <SelectField
        name="subjectId"
        label={t(subject === 'user' ? 'account' : 'group')}
        options={subjectOptions(data, subject)}
      />
      <SelectField
        name="targetId"
        label={t(target === 'endpoint' ? 'endpoint' : 'endpoint-group')}
        options={targetOptions(data, target)}
      />
      <fieldset className="form-group col-12">
        <legend className="segmented-legend">{t('rule-decision')}</legend>
        <div className="segmented">
          <label className="segmented-option is-allow">
            <Field type="radio" name="allow" value="true" />
            <span>
              <i className="fa-solid fa-check me-2" aria-hidden="true" />
              {t('allow')}
            </span>
          </label>
          <label className="segmented-option is-deny">
            <Field type="radio" name="allow" value="false" />
            <span>
              <i className="fa-solid fa-ban me-2" aria-hidden="true" />
              {t('deny')}
            </span>
          </label>
        </div>
      </fieldset>
    </>
  );
}
