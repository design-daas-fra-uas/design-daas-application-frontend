import { useMemo, useState } from 'react';
import { Badge, Button, Form, Table } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';

import { getContainers, stopContainer } from '../../api/docker';
import AsyncContent from '../../../../components/feedback/AsyncContent';
import ConfirmDeleteModal from '../../../../components/feedback/ConfirmDeleteModal';
import useResource from '../../../../hooks/useResource';
import { formatBytes } from '../../../../utils/format';
import ContainerLogsModal from './ContainerLogsModal';
import { statusVariant, toContainerRows } from './dockerFormat';

const memoryText = ({ memUsed, memLimit }) =>
  memUsed == null ? '–' : `${formatBytes(memUsed)}${memLimit ? ` / ${formatBytes(memLimit)}` : ''}`;

function ContainerTable() {
  const { t } = useTranslation();
  // Asking Docker for usage takes about two seconds (all containers at once), so it is opt-in.
  const [withStats, setWithStats] = useState(false);
  const { data, status, reload } = useResource((options) => getContainers({ ...options, withStats }), [withStats]);
  const rows = useMemo(() => toContainerRows(data), [data]);
  const [stopping, setStopping] = useState(null); // the row to stop
  const [logsOf, setLogsOf] = useState(null); // the row whose log is shown

  return (
    <AsyncContent status={status} onRetry={reload}>
      {() => (
        <>
          <div className="section-toolbar">
            <Form.Check
              type="switch"
              id="docker-container-stats"
              label={t('docker-show-usage')}
              checked={withStats}
              onChange={(event) => setWithStats(event.target.checked)}
            />
            <span className="text-muted small">{t('docker-running-count', { count: rows.length })}</span>
            <Button variant="outline-primary" size="sm" onClick={() => reload()}>
              <i className="fa-solid fa-arrows-rotate me-2" aria-hidden="true" />
              {t('refresh')}
            </Button>
          </div>
          {rows.length === 0 ? (
            <p className="empty-state">{t('docker-no-containers')}</p>
          ) : (
            <Table hover responsive className="data-table">
              <thead>
                <tr>
                  <th>{t('docker-container-name')}</th>
                  <th>{t('status', 'Status')}</th>
                  <th>{t('docker-container-image')}</th>
                  <th>{t('docker-id')}</th>
                  {withStats && <th className="text-end">{t('docker-cpu')}</th>}
                  {withStats && <th className="text-end">{t('docker-memory')}</th>}
                  <th aria-label={t('actions', 'Actions')} />
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.key}>
                    <td className="fw-medium">
                      {row.name}
                      {row.system && (
                        <Badge bg="secondary" className="ms-2" title={t('docker-system-hint')}>
                          {t('docker-system')}
                        </Badge>
                      )}
                    </td>
                    <td>
                      <Badge bg={statusVariant(row.status)}>{row.status}</Badge>
                    </td>
                    <td>{row.image}</td>
                    <td>
                      <code>{row.id}</code>
                    </td>
                    {withStats && <td className="text-end">{row.cpu == null ? '–' : `${row.cpu} %`}</td>}
                    {withStats && <td className="text-end text-nowrap">{memoryText(row)}</td>}
                    <td className="text-end text-nowrap">
                      {/* Only desktops: the services of the system are not managed here */}
                      {row.instance && (
                        <>
                          <button
                            type="button"
                            className="icon-button"
                            aria-label={`${t('docker-logs')} ${row.name}`}
                            title={row.instance.environment ? t('docker-logs-no-environment') : t('docker-logs')}
                            disabled={Boolean(row.instance.environment)}
                            onClick={() => setLogsOf(row)}
                          >
                            <i className="fa-solid fa-file-lines" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="icon-button"
                            aria-label={`${t('docker-stop')} ${row.name}`}
                            title={t('docker-stop')}
                            onClick={() => setStopping(row)}
                          >
                            <i className="fa-solid fa-stop" aria-hidden="true" />
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
          <ContainerLogsModal row={logsOf} onHide={() => setLogsOf(null)} />
          <ConfirmDeleteModal
            show={stopping !== null}
            onHide={() => setStopping(null)}
            title={t('docker-stop-title')}
            message={t('docker-stop-confirm', { name: stopping?.name })}
            confirmLabel={t('docker-stop')}
            onConfirm={() => stopContainer(stopping.instance.id)}
            onDeleted={() => reload({ silent: true })}
          />
        </>
      )}
    </AsyncContent>
  );
}

export default ContainerTable;
