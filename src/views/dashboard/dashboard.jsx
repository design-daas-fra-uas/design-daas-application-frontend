import MainUser from '../../features/user/views/mainUser';

// The route is already guarded in App.js, so this only renders the user dashboard.
function Dashboard() {
  return <MainUser />;
}

export default Dashboard;
