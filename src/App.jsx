import { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter as Router, Navigate, Outlet, Route, Routes } from 'react-router';
import { useTranslation } from 'react-i18next';

import 'bootstrap/dist/css/bootstrap.min.css';
import '@fortawesome/fontawesome-free/css/all.min.css';
import './App.css';

import './i18n';
import { getRole, startBackgroundRefresh, subscribeToSession } from './auth/authProvider';
import { ROUTES } from './routes';
import ErrorBoundary from './components/feedback/ErrorBoundary';
import PermissionDeniedModal from './components/feedback/PermissionDeniedModal';

import Login from './features/auth/views/login';
import NotFound from './views/error';
import Registration from './features/auth/views/registration';

const Dashboard = lazy(() => import('./views/dashboard/dashboard'));

/* Admin */
const MainAdmin = lazy(() => import('./features/admin/views/mainAdmin'));
const Monitoring = lazy(() => import('./features/admin/views/monitoring'));
const SettingsOverview = lazy(() => import('./features/admin/views/settings/settingsOverview'));
const SettingsUsers = lazy(() => import('./features/admin/views/settings/accounts/settingsUsers'));
const SettingsUsersDetail = lazy(() => import('./features/admin/views/settings/accounts/settingsUsersDetail'));
const SettingsAdmins = lazy(() => import('./features/admin/views/settings/accounts/settingsAdmins'));
const SettingsAdminsDetails = lazy(() => import('./features/admin/views/settings/accounts/settingsAdminsDetails'));
const SettingsVirtualEnvironment = lazy(() => import('./features/admin/views/settings/settingsVirtualEnvironment'));
const SettingsNode = lazy(() => import('./features/admin/views/settings/settingsNode'));
const SettingsInstances = lazy(() => import('./features/admin/views/settings/settingsInstances'));
const SettingsConnection = lazy(() => import('./features/admin/views/settings/settingsConnection'));
const SettingsDocker = lazy(() => import('./features/admin/views/settings/settingsDocker'));
const SettingsPhases = lazy(() => import('./features/admin/views/settings/settingsPhase'));
const Desktops = lazy(() => import('./features/admin/views/desktops/desktops'));
const DesktopDetail = lazy(() => import('./features/admin/views/desktops/desktopDetail'));
const DesktopGroups = lazy(() => import('./features/admin/views/desktops/desktopGroups'));
const Permissions = lazy(() => import('./features/admin/views/permissions/PermissionsPage'));
const SettingsAdminAssign = lazy(() => import('./features/admin/views/settings/accounts/settingsAdmin'));
const SettingsApps = lazy(() => import('./features/admin/views/settings/settingsApps'));
const SettingsFiles = lazy(() => import('./features/admin/views/settings/settingsFiles'));
const SettingsTasks = lazy(() => import('./features/admin/views/settings/settingsTasks'));
const Limitation = lazy(() => import('./features/admin/views/limitation'));
const SystemStatusPage = lazy(() => import('./features/monitoring/views/status/SystemStatusPage'));

/* User */
const ApplicationRunning = lazy(() => import('./features/user/views/running/applicationRunning'));
const EnvironmentRunning = lazy(() => import('./features/user/views/running/environmentRunning'));
const ConnectionRunning = lazy(() => import('./features/user/views/running/connectionRunning'));
const StartApplication = lazy(() => import('./features/user/views/running/startApplication'));
const InstanceRunning = lazy(() => import('./features/user/views/running/instanceRunning'));
const SharedRunning = lazy(() => import('./features/user/views/running/sharedRunning'));
const ObjectBaseImageSetup = lazy(() => import('./features/user/views/setup/objectBaseImageSetup'));
const ObjectEnvironmentSetup = lazy(() => import('./features/user/views/setup/objectEnvironmentSetup'));
const ObjectEnvironmentSetupEdit = lazy(() => import('./features/user/views/setup/objectEnvironmentSetupEdit'));
const ObjectStartSetup = lazy(() => import('./features/user/views/running/objectStartSetup'));
const MonitoringUser = lazy(() => import('./features/user/views/monitoringUser'));
const QuotaPage = lazy(() => import('./features/monitoring/views/status/QuotaPage'));

/* Expert */
const StartEnvironment = lazy(() => import('./features/user/views/expert/startEnvironment'));

// Pages shared by the "user" and "admin" roles.
const RUN_ROUTES = [
  [ROUTES.user.applicationRun, ApplicationRunning],
  [ROUTES.user.environmentRun, EnvironmentRunning],
  [ROUTES.user.connectionRun, ConnectionRunning],
  [ROUTES.user.sharedRun, SharedRunning],
  [ROUTES.user.startApplication, StartApplication],
  [ROUTES.user.instanceRun, InstanceRunning],
  [ROUTES.user.expertBaseImage, ObjectBaseImageSetup],
  [ROUTES.user.expertEnvironment, ObjectEnvironmentSetup],
  [ROUTES.user.expertEnvironmentEdit, ObjectEnvironmentSetupEdit],
  [ROUTES.user.expertStartSystem, ObjectStartSetup],
  [ROUTES.user.quota, QuotaPage],
];

const USER_ROUTES = [[ROUTES.user.monitoring, MonitoringUser]];

const EXPERT_ROUTES = [[ROUTES.expert.startEnvironment, StartEnvironment]];

const ADMIN_ROUTES = [
  [ROUTES.admin.root, MainAdmin],
  [ROUTES.admin.monitoring, Monitoring],
  [ROUTES.admin.status, SystemStatusPage],
  [ROUTES.admin.limitation, Limitation],
  [ROUTES.admin.tasks, SettingsTasks],
  [ROUTES.admin.settings, SettingsOverview],
  [ROUTES.admin.vmEnvironment, SettingsVirtualEnvironment],
  [ROUTES.admin.nodeConfiguration, SettingsNode],
  [ROUTES.admin.instances, SettingsInstances],
  [ROUTES.admin.connections, SettingsConnection],
  [ROUTES.admin.docker, SettingsDocker],
  [ROUTES.admin.phases, SettingsPhases],
  [ROUTES.admin.users, SettingsUsers],
  [`${ROUTES.admin.users}/:id`, SettingsUsersDetail],
  [ROUTES.admin.admins, SettingsAdmins],
  [`${ROUTES.admin.admins}/:id`, SettingsAdminsDetails],
  [ROUTES.admin.desktops, Desktops],
  [`${ROUTES.admin.desktops}/:id`, DesktopDetail],
  [ROUTES.admin.desktopGroups, DesktopGroups],
  [ROUTES.admin.permissions, Permissions],
  [ROUTES.admin.adminAssign, SettingsAdminAssign],
  [ROUTES.admin.apps, SettingsApps],
  [ROUTES.admin.files, SettingsFiles],
];

// Renders the nested routes only for a logged-in user whose role is allowed
// (any logged-in role when `roles` is omitted); everyone else goes to the login page.
function RequireRole({ role, roles }) {
  const allowed = Boolean(role) && (!roles || roles.includes(role));
  return allowed ? <Outlet /> : <Navigate replace to={ROUTES.login} />;
}

const renderRoutes = (routes) => routes.map(([path, Page]) => <Route key={path} path={path} element={<Page />} />);

function PageFallback() {
  const { t } = useTranslation();
  return (
    <p role="status" className="page-loading">
      <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
      {t('loading', 'Loading...')}
    </p>
  );
}

function App() {
  const [userRole, setUserRole] = useState(getRole);

  useEffect(() => subscribeToSession(() => setUserRole(getRole())), []);

  // Silent token refresh while logged in. An expired session is cleared, which
  // updates userRole and the route guards redirect to login.
  useEffect(() => (userRole ? startBackgroundRefresh() : undefined), [userRole]);

  return (
    <Router>
      <ErrorBoundary>
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path={ROUTES.login} element={<Login />} />
            <Route path={ROUTES.registration} element={<Registration />} />

            <Route element={<RequireRole role={userRole} />}>
              <Route path={ROUTES.dashboard} element={<Dashboard />} />
            </Route>
            <Route element={<RequireRole role={userRole} roles={['user', 'admin']} />}>
              {renderRoutes(RUN_ROUTES)}
            </Route>
            <Route element={<RequireRole role={userRole} roles={['user']} />}>{renderRoutes(USER_ROUTES)}</Route>
            <Route element={<RequireRole role={userRole} roles={['expert']} />}>{renderRoutes(EXPERT_ROUTES)}</Route>
            <Route element={<RequireRole role={userRole} roles={['admin']} />}>{renderRoutes(ADMIN_ROUTES)}</Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
        <PermissionDeniedModal />
      </ErrorBoundary>
    </Router>
  );
}

export default App;
