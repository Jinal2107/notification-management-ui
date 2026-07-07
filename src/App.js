import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import NotificationList from './pages/NotificationList';
import CreateNotification from './pages/CreateNotification';
import 'bootstrap/dist/css/bootstrap.min.css';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/notifications" element={<NotificationList />} />
          <Route path="/create" element={<CreateNotification />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
