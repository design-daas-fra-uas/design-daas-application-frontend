import { Modal } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';

import { getContainerLogs } from '../../api/docker';
import ResultView from '../../../../components/actions/results/ResultView';
import AsyncContent from '../../../../components/feedback/AsyncContent';
import useResource from '../../../../hooks/useResource';

function Logs({ idInstance }) {
  const { data, status, reload } = useResource(() => getContainerLogs(idInstance), [idInstance]);
  return (
    <AsyncContent status={status} onRetry={reload}>
      {() => <ResultView data={data} />}
    </AsyncContent>
  );
}

// The log of the desktop in `row`; closed while `row` is null.
function ContainerLogsModal({ row, onHide }) {
  const { t } = useTranslation();
  return (
    <Modal show={row !== null} onHide={onHide} size="lg" aria-labelledby="container-logs-title">
      <Modal.Header closeButton>
        <Modal.Title id="container-logs-title">
          {t('docker-logs')}: {row?.name}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>{row && <Logs idInstance={row.instance.id} />}</Modal.Body>
    </Modal>
  );
}

export default ContainerLogsModal;
