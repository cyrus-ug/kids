import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import LoginForm from './components/Auth/LoginForm';
import Layout from './components/Layout/Layout';
import AdminDashboard from './components/Dashboard/AdminDashboard';
import TeacherDashboard from './components/Dashboard/TeacherDashboard';
import PupilsList from './components/Pupils/PupilsList';
import RequirementsList from './components/Requirements/RequirementsList';
import MarksEntry from './components/Marks/MarksEntry';
import SchoolLocation from './components/Location/SchoolLocation';

const AppRoutes: React.FC = () => {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user || !profile) {
    return <LoginForm />;
  }

  const isAdmin = profile.role === 'admin';

  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route 
          index 
          element={<Navigate to="/dashboard" replace />} 
        />
        <Route 
          path="/dashboard" 
          element={isAdmin ? <AdminDashboard /> : <TeacherDashboard />} 
        />
        
        {/* Admin-only routes */}
        {isAdmin && (
          <>
            <Route path="/pupils" element={<PupilsList />} />
            <Route path="/teachers" element={<div>Teachers Management (Coming Soon)</div>} />
            <Route path="/requirements" element={<RequirementsList />} />
            <Route path="/settings" element={<div>Settings (Coming Soon)</div>} />
          </>
        )}
        
        {/* Teacher routes */}
        <Route path="/my-class" element={<PupilsList />} />
        <Route path="/marks" element={<MarksEntry />} />
        
        {/* Shared routes */}
        <Route path="/reports" element={<div>Reports (Coming Soon)</div>} />
        <Route path="/location" element={<SchoolLocation />} />
      </Route>
    </Routes>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
};

export default App;