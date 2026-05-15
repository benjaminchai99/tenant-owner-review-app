import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import SearchPage from './pages/SearchPage';
import PropertyDetailPage from './pages/PropertyDetailPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import UserProfilePage from './pages/UserProfilePage';
import ProfilePage from './pages/Dashboard/ProfilePage';
import MyPropertiesPage from './pages/Dashboard/MyPropertiesPage';
import AddPropertyPage from './pages/Dashboard/AddPropertyPage';
import RequestsPage from './pages/Dashboard/RequestsPage';
import MyRequestsPage from './pages/Dashboard/MyRequestsPage';
import ChatPage from './pages/Dashboard/ChatPage';
import WriteReviewPage from './pages/WriteReviewPage';

function PrivateRoute({ children, role }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) return <Navigate to="/" />;
  return children;
}

export default function App() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <div style={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/property/:id" element={<PropertyDetailPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/user/:id" element={<UserProfilePage />} />
          <Route path="/dashboard/profile" element={<PrivateRoute><ProfilePage /></PrivateRoute>} />
          <Route path="/dashboard/properties" element={<PrivateRoute role="owner"><MyPropertiesPage /></PrivateRoute>} />
          <Route path="/dashboard/add-property" element={<PrivateRoute role="owner"><AddPropertyPage /></PrivateRoute>} />
          <Route path="/dashboard/edit-property/:id" element={<PrivateRoute role="owner"><AddPropertyPage /></PrivateRoute>} />
          <Route path="/dashboard/requests" element={<PrivateRoute role="owner"><RequestsPage /></PrivateRoute>} />
          <Route path="/dashboard/my-requests" element={<PrivateRoute role="tenant"><MyRequestsPage /></PrivateRoute>} />
          <Route path="/dashboard/chat" element={<PrivateRoute><ChatPage /></PrivateRoute>} />
          <Route path="/write-review/:requestId" element={<PrivateRoute><WriteReviewPage /></PrivateRoute>} />
        </Routes>
      </div>
    </div>
  );
}
