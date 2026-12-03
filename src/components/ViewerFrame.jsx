import { useEffect, useState } from 'react';

import { requestViewerPage } from '../api/viewer';
import { isPermissionDenied } from '../api/http/denied';
import { createLogger } from '../utils/logger';
import PermissionDenied from './feedback/PermissionDenied';

const log = createLogger('ViewerFrame');

// The viewer page (served by the DaaS backend) holds the token of the desktop connection and runs
// scripts. It is loaded from its own address with a one-time ticket, and the sandbox does NOT
// include `allow-same-origin`: the page gets an origin of its own, so it cannot read this app's
// localStorage (login tokens). `allow-downloads` is for the viewer's file download.
// `request` is `{ url }`; passing a new object reloads the viewer even for the same URL.
function ViewerFrame({ request, id = 'viewer-desktop' }) {
  const [pageUrl, setPageUrl] = useState('');
  // Request error when the viewer page itself is not permitted
  const [denied, setDenied] = useState(null);

  useEffect(() => {
    if (!request?.url) {
      return undefined;
    }
    let active = true;
    requestViewerPage(request.url)
      .then((url) => {
        if (active) {
          setPageUrl(url);
          setDenied(null);
        }
      })
      .catch((error) => {
        log.error('Loading the viewer failed', error);
        if (active && isPermissionDenied(error)) {
          setDenied(error);
        }
      });
    return () => {
      active = false;
    };
  }, [request]);

  if (denied) {
    return <PermissionDenied error={denied} />;
  }

  return (
    <iframe
      id={id}
      title="DESIGN - Desktop viewer"
      sandbox="allow-scripts allow-downloads"
      name="sandbox"
      src={pageUrl || undefined}
    />
  );
}

export default ViewerFrame;
