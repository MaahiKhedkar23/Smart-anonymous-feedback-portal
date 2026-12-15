import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import CreateForm from './pages/CreateForm';
import FormBuilder from './pages/FormBuilder';
import ViewForm from './pages/ViewForm';
import PublicForm from './pages/PublicForm';   // <-- ADD THIS
import FeedbackPage from './pages/FeedbackPage';
import AdminFeedbackDashboard from './pages/AdminFeedbackDashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import { Toaster } from './components/ui/sonner';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const user = localStorage.getItem('user');
    setIsAuthenticated(!!user);
  }, []);

  const ProtectedRoute = ({ children }) => {
    return isAuthenticated ? children : <Navigate to="/login" />;
  };

  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          {/* Public pages */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login setAuth={setIsAuthenticated} />} />
          <Route path="/register" element={<Register />} />
          <Route path="/feedback" element={<FeedbackPage />} />
          <Route path="/admin/feedback" element={<AdminFeedbackDashboard />} />

          {/* PUBLIC FORM PAGE - NOT PROTECTED */}
          <Route path="/f/:formId" element={<PublicForm />} />  {/* <-- FIX */}

          {/* Protected pages */}
          <Route path="/dashboard" element={
            <ProtectedRoute><Dashboard /></ProtectedRoute>
          }/>

          <Route path="/create" element={
            <ProtectedRoute><CreateForm /></ProtectedRoute>
          }/>

          <Route path="/builder/:sector" element={
            <ProtectedRoute><FormBuilder /></ProtectedRoute>
          }/>

          <Route path="/form/:id" element={
            <ProtectedRoute><ViewForm /></ProtectedRoute>
          }/>
        </Routes>
      </BrowserRouter>

      <Toaster position="top-right" />
    </div>
  );
}

export default App;
