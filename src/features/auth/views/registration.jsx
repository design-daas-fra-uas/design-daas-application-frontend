import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { Alert, Button, Col, Container, Row } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';

import FormField from '../../../components/forms/FormField';
import Header from '../../../components/layout/Header';
import PageHeader from '../../../components/layout/PageHeader';
import { ROUTES } from '../../../routes';
import { emailSchema } from '../../../utils/validation';

import { resendRegistrationCode, validateEmail } from '../../../api/users';

import { createLogger } from '../../../utils/logger';
const log = createLogger('Registration');

const REDIRECT_DELAY = 4000;
const INITIAL_VALUES = { email: '', registrationCode: '' };

function Registration() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [feedback, setFeedback] = useState({ visible: false, success: false });
  // 'idle' | 'sending' | 'sent' | 'failed'
  const [resendStatus, setResendStatus] = useState('idle');

  // Send the user back to the login page shortly after a successful validation.
  useEffect(() => {
    if (!feedback.success) {
      return undefined;
    }
    const timer = setTimeout(() => navigate(ROUTES.login), REDIRECT_DELAY);
    return () => clearTimeout(timer);
  }, [feedback.success, navigate]);

  const registrationSchema = useMemo(
    () =>
      Yup.object().shape({
        email: emailSchema(t),
        registrationCode: Yup.string().required(t('error-user-code', 'Registration code is required.')),
      }),
    [t],
  );

  const registerUser = async ({ email, registrationCode }, { resetForm }) => {
    setFeedback({ visible: false, success: false });

    try {
      await validateEmail({
        email: email.trim(),
        registration_code: registrationCode.trim(),
      });
      setFeedback({ visible: true, success: true });
      resetForm();
    } catch (error) {
      log.error('registerUser', error);
      setFeedback({ visible: true, success: false });
    }
  };

  // The backend answers the same for every address, so "sent" only means "accepted".
  const resendCode = async (email) => {
    setResendStatus('sending');
    try {
      await resendRegistrationCode(email.trim());
      setResendStatus('sent');
    } catch (error) {
      log.error('resendCode', error);
      setResendStatus('failed');
    }
  };

  return (
    <>
      <Header />
      <Container as="main" id="registration" className="page page-narrow">
        <PageHeader title={t('validate-registration')} backTo={ROUTES.login} />

        <Row>
          <Col xs={12}>
            <Formik initialValues={INITIAL_VALUES} validationSchema={registrationSchema} onSubmit={registerUser}>
              {({ values, errors, isSubmitting }) => (
                <Form noValidate>
                  <Row>
                    <FormField name="email" label={t('email')} type="email" autoComplete="email" />
                    <FormField name="registrationCode" label={t('user-code')} />
                  </Row>

                  <Row>
                    <Col xs={12}>
                      <Button
                        type="submit"
                        variant="primary"
                        className="submit-full-width"
                        // Stays enabled while the form is invalid: submitting shows the field errors.
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? t('loading', 'Loading...') : t('submit')}
                      </Button>
                    </Col>
                  </Row>

                  <Row>
                    <Col xs={12}>
                      <Button
                        type="button"
                        variant="link"
                        className="p-0"
                        disabled={!values.email || Boolean(errors.email) || resendStatus === 'sending'}
                        onClick={() => resendCode(values.email)}
                      >
                        {t('resend-code', 'Send a new code')}
                      </Button>
                    </Col>
                  </Row>
                </Form>
              )}
            </Formik>
          </Col>
        </Row>

        <Row>
          <Col xs={12}>
            {resendStatus === 'sent' && (
              <Alert variant="info" role="status">
                {t('resend-code-sent')}
              </Alert>
            )}
            {resendStatus === 'failed' && (
              <Alert variant="danger" role="alert">
                {t('request-failed')}
              </Alert>
            )}
            {feedback.visible && (
              <Alert variant={feedback.success ? 'success' : 'danger'} role="alert">
                {feedback.success ? t('request-successful') : t('request-failed')}
              </Alert>
            )}
          </Col>
        </Row>
      </Container>
    </>
  );
}

export default Registration;
