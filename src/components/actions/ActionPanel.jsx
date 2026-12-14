import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import LoadingSpinner from '../../assets/animation/loadingspinner.svg';
import ConfirmDeleteModal from '../feedback/ConfirmDeleteModal';
import ViewerFrame from '../ViewerFrame';
import ActionForm from './ActionForm';
import ImageSummary from './results/ImageSummary';
import ResultView from './results/ResultView';
import useDaasAction from './useDaasAction';

// The started instance (needed to stop it) and the URL of its viewer, plus the
// viewer itself unless the action has a `connectField` checkbox that was left unticked.
function ViewerResult({ action, result }) {
  const { t } = useTranslation();
  const connected = (!action.connectField || result.values[action.connectField]) && result.data.url;
  return (
    <>
      {result.data.idInstance && (
        <p className="result-instance">
          {t('vm-id-instance')}: <code>{result.data.idInstance}</code>
        </p>
      )}
      {result.data.url && <p className="result-url">URL: {result.data.url}</p>}
      {connected && <ViewerFrame request={result.data} />}
    </>
  );
}

// Form of one action plus what its last successful request returned.
function ActionPanel({ action, showRequestAlert, disabled }) {
  const { t } = useTranslation();
  const { result, run } = useDaasAction(action, showRequestAlert);
  const [pending, setPending] = useState(false);

  const [asking, setAsking] = useState(null); // the values waiting for a "yes"

  const send = async (values) => {
    setPending(true);
    try {
      await run(values);
    } finally {
      setPending(false);
    }
  };

  // `action.confirm` = { title, message, label } (i18n keys): ask before sending
  // Formik keeps the form "submitting" until the handler's promise ends; asking is not a submit
  // yet, so the form is released at once and stays usable after "No" and after "Yes".
  const submit = (values, helpers) => {
    if (action.confirm) {
      helpers?.setSubmitting(false);
      setAsking(values);
      return undefined;
    }
    return send(values);
  };

  let output = null;
  if (pending && action.result === 'viewer') {
    output = <img src={LoadingSpinner} alt={t('loading')} className="loading-spinner" />;
  } else if (result && action.result === 'viewer') {
    output = <ViewerResult action={action} result={result} />;
  } else if (result && action.result === 'image') {
    output = <ImageSummary attrs={result.data} />;
  } else if (result) {
    output = <ResultView data={result.data} />;
  }

  return (
    <>
      <ActionForm
        id={`form-${action.key}`}
        fields={action.fields || []}
        onSubmit={submit}
        submitLabel={action.submitLabel}
        disabled={disabled}
      />
      {output && <div className="action-result">{output}</div>}
      {action.confirm && (
        <ConfirmDeleteModal
          show={asking !== null}
          onHide={() => setAsking(null)}
          title={t(action.confirm.title)}
          message={t(action.confirm.message, asking ?? {})}
          confirmLabel={t(action.confirm.label)}
          onConfirm={() => send(asking)}
        />
      )}
    </>
  );
}

export default ActionPanel;
