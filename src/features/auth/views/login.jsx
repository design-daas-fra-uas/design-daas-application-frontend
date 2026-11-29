import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Col, Container, Row, Tab, Tabs } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';

import Header from '../../../components/layout/Header';
import LoginForm from '../../../components/forms/LoginForm';
import PageLink from '../../../components/layout/PageLink';
import useDocumentTitle from '../../../hooks/useDocumentTitle';
import { ROUTES } from '../../../routes';

import { loginWithPassword } from '../../../api/auth';
import { clearSession, getRole, login } from '../../../auth/authProvider';

const ROLES = ['user', 'admin'];

function Login() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('user');
  useDocumentTitle(t('login'));

  useEffect(() => {
    if (getRole()) {
      navigate(ROUTES.dashboard, { replace: true });
    }
  }, [navigate]);

  const loginWithRole = async ({ username, password }, role) => {
    try {
      const response = await loginWithPassword({ username, password, role });
      login({
        tokenType: response.data.token_type,
        accessToken: response.data.access_token,
        refreshToken: response.data.refresh_token,
        role: response.data.scope || role,
      });
    } catch (error) {
      clearSession();
      throw error;
    }
    navigate(ROUTES.dashboard, { replace: true });
  };

  return (
    <>
      <Header />
      <Container as="main" id="login" className="page page-narrow">
        <Row>
          <Col xs={12}>
            <h1 className="page-title">{t('login')}</h1>
          </Col>
        </Row>

        <Tabs activeKey={activeTab} onSelect={setActiveTab}>
          {ROLES.map((role) => (
            <Tab key={role} eventKey={role} title={t(role)}>
              {activeTab === role && (
                <LoginForm key={role} role={role} onLogin={(values) => loginWithRole(values, role)} />
              )}
            </Tab>
          ))}
        </Tabs>

        {activeTab === 'user' && (
          <Row className="mt-4">
            <Col xs={12}>
              <PageLink to={ROUTES.registration}>{t('validate-registration')}</PageLink>
            </Col>
          </Row>
        )}
      </Container>
    </>
  );
}

export default Login;
