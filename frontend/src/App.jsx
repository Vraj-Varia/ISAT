import React, { useState, useEffect, Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

// Components
import Header from './components/Layout/Header';
import Sidebar from './components/Layout/Sidebar';
import Dashboard from './components/Dashboard/Dashboard';
import DisasterForm from './components/DisasterForm/DisasterForm';
import DisasterList from './components/DisasterList/DisasterList';
import ReportForm from './components/ReportForm/ReportForm';
import ResourceMap from './components/ResourceMap/ResourceMap';
import SocialMediaPage from './components/SocialMediaPage/SocialMediaPage';
import BrowsePage from './components/BrowsePage/BrowsePage';

import { useWebSocket } from './hooks/useWebSocket';
import { useApi } from './hooks/useApi';
import ProfileSettings from './components/ProfileSettings/ProfileSettings';

// Lazy loaded components
const DDMPage = lazy(() => import('./components/DDM/DDMPage'));
const AuthPage = lazy(() => import('./components/Auth/AuthPage'));

function App() {
  const [user, setUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [disasters, setDisasters] = useState([]);
  const [selectedDisaster, setSelectedDisaster] = useState(null);

  // Initialize WebSocket connection
  const { connected, emit } = useWebSocket();

  // Initialize API hook
  const { request, auth } = useApi();

  // Initialize user and load initial data
  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Check if user is authenticated
        const currentUser = auth.getCurrentUser();
        if (currentUser) {
          setUser(currentUser);
          // Load initial disasters only once
          const response = await request('get', '/disasters');
          if (response.success) {
            setDisasters(response.data);
          }
        }
      } catch (error) {
        console.error('Failed to initialize app:', error);
        toast.error('Failed to initialize application');
      } finally {
        setLoading(false);
      }
    };

    initializeApp();
  }, [request, auth]); // Removed 'connected' from dependencies

  // Show connection status toast separately
  useEffect(() => {
    if (connected && user) {
      toast.success('Connected to real-time updates');
    }
  }, [connected, user]);

  // Handle real-time updates
  useEffect(() => {
    if (!connected) return;

    // Listen for disaster updates
    const handleDisasterCreated = (data) => {
      setDisasters(prev => [data, ...prev]);
      toast.success(`New disaster reported: ${data.title}`);
    };

    const handleDisasterUpdated = (data) => {
      setDisasters(prev =>
        prev.map(disaster =>
          disaster.id === data.id ? data : disaster
        )
      );
      toast.success(`Disaster updated: ${data.title}`);
    };

    const handleDisasterDeleted = (data) => {
      setDisasters(prev =>
        prev.filter(disaster => disaster.id !== data.id)
      );
      toast.success('Disaster record deleted');
    };

    const handleUrgentAlert = (data) => {
      toast.error(`URGENT: ${data.message}`, {
        duration: 10000,
        icon: '🚨',
      });
    };

    // Subscribe to WebSocket events
    window.socket?.on('disaster_created', handleDisasterCreated);
    window.socket?.on('disaster_updated', handleDisasterUpdated);
    window.socket?.on('disaster_deleted', handleDisasterDeleted);
    window.socket?.on('urgent_alert', handleUrgentAlert);

    return () => {
      window.socket?.off('disaster_created', handleDisasterCreated);
      window.socket?.off('disaster_updated', handleDisasterUpdated);
      window.socket?.off('disaster_deleted', handleDisasterDeleted);
      window.socket?.off('urgent_alert', handleUrgentAlert);
    };
  }, [connected]);

  // Handle disaster creation
  const handleDisasterCreated = (newDisaster) => {
    setDisasters(prev => [newDisaster, ...prev]);
    setSelectedDisaster(newDisaster);
    toast.success('Disaster reported successfully');
  };

  // Handle disaster selection
  const handleDisasterSelect = (disaster) => {
    setSelectedDisaster(disaster);
    // Join disaster room for real-time updates
    if (connected && disaster?.id) {
      emit('join_disaster', disaster.id);
    }
  };

  // Handle login success
  const handleLoginSuccess = (data) => {
    setUser(data.user);
  };

  // Loading screen
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="w-16 h-16 border-4 border-red-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-white mb-2">Loading Disaster Response Platform</h2>
          <p className="text-gray-400">Connecting to real-time services...</p>
        </motion.div>
      </div>
    );
  }

  if (!user) {
    return (
      <Suspense fallback={<div>Loading...</div>}>
        <AuthPage onAuthSuccess={handleLoginSuccess} />
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <Header
        user={user}
        connected={connected}
        onMenuClick={() => setSidebarOpen(!sidebarOpen)}
      />

      <div className="flex flex-1 overflow-hidden bg-custom">
        {/* Sidebar */}
        <AnimatePresence>
          {sidebarOpen && (
            <Sidebar
              onClose={() => setSidebarOpen(false)}
              selectedDisaster={selectedDisaster}
              onDisasterSelect={handleDisasterSelect}
            />
          )}
        </AnimatePresence>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 overflow-auto">
          <Routes>
            <Route
              path="/"
              element={
                <Dashboard
                  disasters={disasters}
                  selectedDisaster={selectedDisaster}
                  onDisasterSelect={handleDisasterSelect}
                  user={user}
                />
              }
            />

            <Route
              path="/profilesettings"
              element={
                <ProfileSettings
                  user={user}
                />
              }
            />

            <Route
              path="/disasters"
              element={
                <DisasterList
                  disasters={disasters}
                  onDisasterSelect={handleDisasterSelect}
                  selectedDisaster={selectedDisaster}
                />
              }
            />

            <Route
              path="/disasters/new"
              element={
                <DisasterForm
                  onDisasterCreated={handleDisasterCreated}
                  user={user}
                />
              }
            />

            <Route
              path="/disasters/:id/report"
              element={
                <ReportForm
                  disaster={selectedDisaster}
                  user={user}
                />
              }
            />

            <Route
              path="/map"
              element={
                <ResourceMap
                  disasters={disasters}
                  selectedDisaster={selectedDisaster}
                  onDisasterSelect={handleDisasterSelect}
                />
              }
            />

            <Route
              path="/social-media"
              element={<SocialMediaPage />}
            />

            <Route
              path="/browse"
              element={<BrowsePage />}
            />

            <Route
              path="/ddm"
              element={<Suspense fallback={<div>Loading...</div>}><DDMPage /></Suspense>}
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>

      {/* Connection Status */}
      <AnimatePresence>
        {!connected && (
          <motion.div
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            className="fixed bottom-4 right-4 bg-red-500 text-white px-4 py-2 rounded-lg shadow-lg"
          >
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-white rounded-full animate-pulse"></div>
              <span className="text-sm font-medium">Reconnecting...</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
