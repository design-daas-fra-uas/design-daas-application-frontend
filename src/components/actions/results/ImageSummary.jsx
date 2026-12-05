import { Fragment } from 'react';
import { useTranslation } from 'react-i18next';

import { formatBytes } from '../../../utils/format';
import ResultView from './ResultView';

// What `docker image inspect` says, the useful part first; everything else behind "details".
function ImageSummary({ attrs }) {
  const { t } = useTranslation();
  const config = attrs?.Config ?? {};
  const created = new Date(attrs?.Created);
  const facts = [
    ['docker-image-name', (attrs?.RepoTags ?? []).join(', ')],
    ['docker-image-size', attrs?.Size ? formatBytes(attrs.Size) : ''],
    ['docker-image-created', Number.isNaN(created.getTime()) ? '' : created.toLocaleString()],
    ['docker-image-command', [...(config.Entrypoint ?? []), ...(config.Cmd ?? [])].join(' ')],
    ['docker-image-ports', Object.keys(config.ExposedPorts ?? {}).join(', ')],
    ['docker-image-workdir', config.WorkingDir],
    ['docker-image-platform', [attrs?.Os, attrs?.Architecture].filter(Boolean).join(' / ')],
    ['docker-image-id', attrs?.Id],
  ].filter(([, value]) => value);

  return (
    <>
      <dl className="detail-list">
        {facts.map(([key, value]) => (
          <Fragment key={key}>
            <dt>{t(key)}</dt>
            <dd>{value}</dd>
          </Fragment>
        ))}
      </dl>
      <details>
        <summary>{t('docker-image-all-details')}</summary>
        <ResultView data={attrs} />
      </details>
    </>
  );
}

export default ImageSummary;
