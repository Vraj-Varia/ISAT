import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  Eye,
  RefreshCw,
  Calendar,
  Clock,
  Info
} from 'lucide-react';
import { useApi } from '../../hooks/useApi';
import toast from 'react-hot-toast';
import output from '../output/output_t+1.png'

const PredictionSection = ({ selectedDisaster }) => {
  const { request } = useApi();
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPrediction, setSelectedPrediction] = useState(null);
  const [imageLoaded, setImageLoaded] = useState(false);

  useEffect(() => {
    loadPredictions();
  }, []);

  const loadPredictions = async () => {
    setLoading(true);
    try {
      // Fetch prediction metadata (in a real app, this would come from an API)
      const mockPredictions = [
        {
          id: 1,
          filename: 'output_t+1.png',
          title: 'Cloud Formation Prediction',
          description: 'Predicted cloud patterns for the next 24 hours based on satellite imagery analysis.',
          confidence: 93,
          timestamp: new Date().toISOString(),
          model_version: 'v2.1.0',
          forecast_period: '24 hours',
          localImage: output
        }
      ];

      setPredictions(mockPredictions);
      if (mockPredictions.length > 0) {
        setSelectedPrediction(mockPredictions[0]);
      }
    } catch (error) {
      console.error('Error loading predictions:', error);
      toast.error('Failed to load prediction data');
    } finally {
      setLoading(false);
    }
  };

  const getPredictionImageUrl = (prediction) => {
    // Use local imported image for now
    if (prediction.localImage) {
      return prediction.localImage;
    }
    // Fallback to API if needed
    const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
    return `${apiUrl}/api/predictions/${prediction.filename}`;
  };

  const getConfidenceColor = (confidence) => {
    if (confidence >= 80) return 'text-green-600 bg-green-100';
    if (confidence >= 60) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getConfidenceLabel = (confidence) => {
    if (confidence >= 80) return 'High';
    if (confidence >= 60) return 'Medium';
    return 'Low';
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
      >
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <RefreshCw className="w-10 h-10 text-red-500 animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Loading predictions...</p>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
    >
      {/* Header */}
      <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-red-500 to-red-600">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Prediction</h2>
              <p className="text-red-100 text-sm">
                AI-powered forecasting based on satellite imagery
              </p>
            </div>
          </div>

          <button
            onClick={loadPredictions}
            className="flex items-center space-x-2 px-3 py-2 bg-white bg-opacity-20 hover:bg-opacity-30 text-white rounded-lg transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span className="text-sm">Refresh</span>
          </button>
        </div>
      </div>

      <div className="p-6">
        {predictions.length > 0 ? (
          <div className="space-y-6">
            {/* Prediction Tabs */}
            <div className="flex space-x-2 overflow-x-auto pb-2">
              {predictions.map((prediction) => (
                <button
                  key={prediction.id}
                  onClick={() => setSelectedPrediction(prediction)}
                  className={`flex-shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${selectedPrediction?.id === prediction.id
                    ? 'bg-red-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                >
                  {prediction.title}
                </button>
              ))}
            </div>

            {selectedPrediction && (
              <motion.div
                key={selectedPrediction.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-6"
              >
                {/* Prediction Image */}
                <div className="relative bg-gray-900 rounded-lg overflow-hidden">
                  <div className="absolute top-4 right-4 z-10">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getConfidenceColor(selectedPrediction.confidence)}`}>
                      <TrendingUp className="w-4 h-4 mr-1" />
                      {selectedPrediction.confidence}% Confidence - {getConfidenceLabel(selectedPrediction.confidence)}
                    </span>
                  </div>

                  {!imageLoaded && (
                    <div className="flex items-center justify-center h-64">
                      <RefreshCw className="w-10 h-10 text-gray-600 animate-spin" />
                    </div>
                  )}

                  <img
                    src={getPredictionImageUrl(selectedPrediction)}
                    alt={selectedPrediction.title}
                    className={`w-full h-auto object-contain max-h-96 transition-opacity duration-300 ${imageLoaded ? 'opacity-100' : 'opacity-0'
                      }`}
                    onLoad={() => setImageLoaded(true)}
                    onError={(e) => {
                      console.error('Error loading prediction image:', e);
                      setImageLoaded(true);
                    }}
                  />

                  {/* Image Fallback */}
                  {!imageLoaded && (
                    <div className="flex flex-col items-center justify-center h-64 bg-gray-800 text-gray-400">
                      <Eye className="w-12 h-12 mb-3" />
                      <p>Unable to load prediction image</p>
                    </div>
                  )}
                </div>

                {/* Prediction Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h3 className="font-semibold text-gray-900 mb-2">{selectedPrediction.title}</h3>
                    <p className="text-sm text-gray-600">{selectedPrediction.description}</p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500 flex items-center">
                        <Calendar className="w-4 h-4 mr-2" />
                        Generated Date
                      </span>
                      <span className="font-medium text-gray-900">
                        {formatDate(selectedPrediction.timestamp)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500 flex items-center">
                        <Clock className="w-4 h-4 mr-2" />
                        Generated Time
                      </span>
                      <span className="font-medium text-gray-900">
                        {formatTime(selectedPrediction.timestamp)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500 flex items-center">
                        <TrendingUp className="w-4 h-4 mr-2" />
                        Model Version
                      </span>
                      <span className="font-medium text-gray-900">
                        {selectedPrediction.model_version}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500 flex items-center">
                        <Eye className="w-4 h-4 mr-2" />
                        Forecast Period
                      </span>
                      <span className="font-medium text-gray-900">
                        {selectedPrediction.forecast_period}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Info Banner */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-blue-900">About This Prediction</h4>
                      <p className="text-sm text-blue-700 mt-1">
                        This prediction is generated using advanced machine learning models trained on historical satellite imagery.
                        The confidence score indicates the reliability of the forecast. Always consult official sources for critical decisions.
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        ) : (
          <div className="text-center py-12">
            <TrendingUp className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Predictions Available</h3>
            <p className="text-gray-500">
              Predictions will appear here once satellite imagery analysis is complete.
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default PredictionSection;

