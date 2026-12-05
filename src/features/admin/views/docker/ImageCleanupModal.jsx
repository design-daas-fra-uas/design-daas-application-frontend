import { useState } from 'react';
import { Alert, Button, Modal } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';

import { getUnusedImages, pruneImages } from '../../api/docker';
import AsyncContent from '../../../../components/feedback/AsyncContent';
import useResource from '../../../../hooks/useResource';
import { describeError } from '../../../../api/http/errors';
import { formatBytes } from '../../../../utils/format';

// Shows what a cleanup would remove, removes it after a yes and says what happened.
function Cleanup({ onHide, onCleaned }) {
  const { t } = useTranslation();
  const { data, status, reload } = useResource(getUnusedImages);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);
  const [error, setError] = useState('');

  const clean = async () => {
    setBusy(true);
    setError('');
    try {
      setDone(await pruneImages());
      onCleaned();
    } catch (e) {
      setError(describeError(e) || t('request-failed', 'The request failed. Please try again.'));
    }
    setBusy(false);
  };

  const count = data?.length ?? 0;
  const size = (data ?? []).reduce((sum, image) => sum + image.size, 0);
  return (
    <>
      <Modal.Body>
        {error && (
          <Alert variant="danger" role="alert">
            {error}
          </Alert>
        )}
        {done ? (
          <p role="status">{t('docker-cleanup-done', { removed: done.removed, size: formatBytes(done.freed) })}</p>
        ) : (
          <AsyncContent status={status} onRetry={reload}>
            {() =>
              count === 0 ? (
                <p>{t('docker-cleanup-nothing')}</p>
              ) : (
                <>
                  <p>{t('docker-cleanup-found', { images: count, size: formatBytes(size) })}</p>
                  <p className="text-muted small">{t('docker-cleanup-hint')}</p>
                </>
              )
            }
          </AsyncContent>
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button type="button" variant="secondary" onClick={onHide} disabled={busy}>
          {t('close', 'Close')}
        </Button>
        {!done && count > 0 && (
          <Button type="button" variant="danger" onClick={clean} disabled={busy}>
            {busy ? t('loading', 'Loading...') : t('docker-cleanup-confirm')}
          </Button>
        )}
      </Modal.Footer>
    </>
  );
}

function ImageCleanupModal({ show, onHide, onCleaned }) {
  const { t } = useTranslation();
  return (
    <Modal show={show} onHide={onHide} aria-labelledby="image-cleanup-title" centered>
      <Modal.Header closeButton>
        <Modal.Title id="image-cleanup-title">{t('docker-cleanup')}</Modal.Title>
      </Modal.Header>
      {show && <Cleanup onHide={onHide} onCleaned={onCleaned} />}
    </Modal>
  );
}

export default ImageCleanupModal;
