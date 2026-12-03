import { DaasRequestError } from './phases';
import { daasClient, isDaasSuccess } from './http/client';
import type { DaasResponseBody } from './types';

// The address a viewer (`viewer_url` of a connection) gives is answered, to a logged-in user, with
// the address of the viewer page for ONE ticket. The page holds the token of the desktop
// connection, so it is loaded by the iframe itself (which cannot send the login token) and never
// passes through this app; the ticket is used up by the first load.
export const requestViewerPage = (viewerUrl: string) =>
  daasClient.get<DaasResponseBody>(viewerUrl).then((response) => {
    const pageUrl = response.data?.response_url;
    if (!isDaasSuccess(response) || !pageUrl) {
      throw new DaasRequestError(viewerUrl, response);
    }
    return pageUrl;
  });
