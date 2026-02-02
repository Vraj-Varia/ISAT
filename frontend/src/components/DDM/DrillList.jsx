import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, MapPin, Users, Play, Image, Download, Eye } from 'lucide-react';

const DrillList = ({ drills, loading, onRefresh }) => {
  const [selectedDrill, setSelectedDrill] = useState(null);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (drills.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Calendar className="w-8 h-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Drill Records</h3>
        <p className="text-gray-600">No drill records have been submitted yet.</p>
      </div>
    );
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const getMediaIcon = (type) => {
    return type === 'image' ? <Image className="w-4 h-4" /> : <Play className="w-4 h-4" />;
  };

  const getRoleBadge = (role) => {
    const colors = {
      dean: 'bg-purple-100 text-purple-800',
      principal: 'bg-blue-100 text-blue-800',
      admin: 'bg-gray-100 text-gray-800'
    };
    return colors[role] || colors.admin;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-gray-900">Drill Records</h2>
        <button
          onClick={onRefresh}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          Refresh
        </button>
      </div>

      <div className="grid gap-6">
        {drills.map((drill) => (
          <motion.div
            key={drill.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-lg shadow-md p-6"
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{drill.title}</h3>
                <p className="text-sm text-gray-600 mt-1">{drill.description}</p>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRoleBadge(drill.uploader_role)}`}>
                {drill.uploader_role}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Calendar className="w-4 h-4" />
                <span>{formatDate(drill.drill_time)}</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <MapPin className="w-4 h-4" />
                <span>{drill.location}</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Users className="w-4 h-4" />
                <span>{drill.participants.students + drill.participants.civilians} participants</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Eye className="w-4 h-4" />
                <span>{drill.media.length} media files</span>
              </div>
            </div>

            {drill.media.length > 0 && (
              <div className="border-t pt-4">
                <h4 className="text-sm font-medium text-gray-900 mb-3">Media Files</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {drill.media.map((file, index) => (
                    <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                      {getMediaIcon(file.type)}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{file.filename}</p>
                        <p className="text-xs text-gray-600">{file.type} • {(file.size / 1024 / 1024).toFixed(2)} MB</p>
                      </div>
                      <button className="text-blue-600 hover:text-blue-800">
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="border-t pt-4 mt-4">
              <p className="text-xs text-gray-500">
                Uploaded by {drill.uploaded_by?.name || 'Unknown'} on {formatDate(drill.created_at)}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default DrillList;
