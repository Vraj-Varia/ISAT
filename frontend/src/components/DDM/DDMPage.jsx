import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, List, Upload, AlertCircle, Video } from 'lucide-react';
import DrillForm from './DrillForm';
import DrillList from './DrillList';
import StartLearning from './StartLearning';
import { useApi } from '../../hooks/useApi';
import toast from 'react-hot-toast';

const DDMPage = () => {
  const [activeTab, setActiveTab] = useState('form');
  const [drills, setDrills] = useState([]);
  const [loading, setLoading] = useState(true);
  const { drills: drillApi } = useApi();

  useEffect(() => {
    loadDrills();
  }, []);

  const loadDrills = async () => {
    try {
      setLoading(true);
      const response = await drillApi.getAll();
      if (response.success) {
        setDrills(response.data);
      }
    } catch (error) {
      console.error('Failed to load drills:', error);
      toast.error('Failed to load drill data');
    } finally {
      setLoading(false);
    }
  };

  const handleDrillCreated = (newDrill) => {
    setDrills(prev => [newDrill, ...prev]);
    setActiveTab('list');
    toast.success('Drill record created successfully');
  };

  const tabs = [
    {
      id: 'form',
      label: 'Add New Drill',
      icon: Plus,
      description: 'Submit drill details and upload media'
    },
    {
      id: 'list',
      label: 'Drill Records',
      icon: List,
      description: 'View all drill videos and lectures'
    },
    {
      id: 'Videos',
      label: 'Start Learning',
      icon: Video,
      description: 'Start learning for preparedness for emergency situations'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                <Upload className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Digital Disaster Module</h1>
                <p className="text-sm text-gray-600 mt-1">
                  Manage and track disaster drill activities, upload media, and view drill records
                </p>
              </div>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex space-x-1 pb-4">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    activeTab === tab.id
                      ? 'bg-blue-500 text-white shadow-md'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === 'form' && (
            <DrillForm onDrillCreated={handleDrillCreated} />
          )}

          {activeTab === 'list' && (
            <DrillList
              drills={drills}
              loading={loading}
              onRefresh={loadDrills}
            />
          )}

          {activeTab === 'Videos' && (
            <StartLearning />
          )}
        </motion.div>
      </div>

      {/* Stats Footer */}
      <div className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{drills.length}</div>
              <div className="text-sm text-gray-600">Total Drill Records</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {drills.reduce((sum, drill) => sum + drill.media.length, 0)}
              </div>
              <div className="text-sm text-gray-600">Media Files Uploaded</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {drills.filter(drill => drill.uploader_role === 'dean' || drill.uploader_role === 'principal').length}
              </div>
              <div className="text-sm text-gray-600">Official Uploads</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DDMPage;
