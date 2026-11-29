import { deletePermissionRule } from '../../../../api/permissions';
import { useState } from 'react';
import { Table } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import { RULE_KINDS, ruleKindOf } from '../../../../api/permissions';
import { includesQuery, ICONS } from './permissionData';
import { Toolbar, IconButton, CreateButton } from './PermissionControls';

export function RulesTab({ data, subjectName, onCreate, askDelete }) {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const visible = data.rules.filter((rule) => includesQuery(query, subjectName(rule), rule.targetName));

  return (
    <>
      <Toolbar
        query={query}
        onQuery={setQuery}
        placeholder={t('search-rules')}
        shown={visible.length}
        total={data.rules.length}
        action={<CreateButton label={t('create-rule')} onClick={onCreate} />}
      />
      {visible.length === 0 ? (
        <p className="empty-state">{data.rules.length ? t('no-matches') : t('no-rules')}</p>
      ) : (
        <Table hover responsive className="data-table">
          <thead>
            <tr>
              <th>{t('rule-kind')}</th>
              <th>{t('rule-subject')}</th>
              <th>{t('rule-target')}</th>
              <th>{t('rule-decision')}</th>
              <th aria-label={t('actions')} />
            </tr>
          </thead>
          <tbody>
            {visible.map((rule) => {
              const { subject, target } = ruleKindOf(rule.kind);
              return (
                <tr key={`${rule.kind}-${rule.id}`}>
                  <td className="text-nowrap">
                    <span className="step-pill">{RULE_KINDS.findIndex((k) => k.kind === rule.kind) + 1}</span>
                    <span className="text-muted small">{t(`rule-kind-short-${rule.kind}`)}</span>
                  </td>
                  <td>
                    <i className={`fa-solid ${ICONS[subject]} cell-icon`} aria-hidden="true" />
                    {subjectName(rule)}
                  </td>
                  <td>
                    <i className={`fa-solid ${ICONS[target]} cell-icon`} aria-hidden="true" />
                    {target === 'endpoint' ? <code>{rule.targetName}</code> : rule.targetName}
                  </td>
                  <td>
                    <span className={`decision-pill ${rule.allow ? 'is-allow' : 'is-deny'}`}>
                      <i className={`fa-solid ${rule.allow ? 'fa-check' : 'fa-ban'}`} aria-hidden="true" />
                      {rule.allow ? t('allow') : t('deny')}
                    </span>
                  </td>
                  <td className="text-end">
                    <IconButton
                      icon="fa-trash"
                      label={`${t('delete')} ${t('rule')}`}
                      onClick={() =>
                        askDelete(t('delete-rule'), `${subjectName(rule)} → ${rule.targetName}`, () =>
                          deletePermissionRule(rule.kind, rule.id),
                        )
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
