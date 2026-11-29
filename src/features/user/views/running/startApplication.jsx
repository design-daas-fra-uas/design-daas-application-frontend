import * as ReactBootstrap from 'react-bootstrap';
import { useTranslation } from 'react-i18next';

import Header from '../../../../components/layout/Header';

function StartApplication() {
  const { t } = useTranslation();

  return (
    <>
      <Header />
      <ReactBootstrap.Container as="main" id="applicationStart" className="page">
        <ReactBootstrap.Row>
          <ReactBootstrap.Col xs={12} sm={12} md={12} lg={12} xl={12} className="text-center">
            <h1 className="page-title">{t('overview')}</h1>
          </ReactBootstrap.Col>
        </ReactBootstrap.Row>
      </ReactBootstrap.Container>
    </>
  );
}

export default StartApplication;
