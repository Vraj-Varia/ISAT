import React, { useState, useEffect } from 'react';
import { useApi } from '../../hooks/useApi';

const StartLearning = () => {
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const { courses: coursesApi } = useApi();

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      setLoading(true);
      const response = await coursesApi.getAll();
      if (response.success) {
        setCourses(response.data);
      }
    } catch (error) {
      console.error('Failed to load courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCourseSelect = (course) => {
    setSelectedCourse(course);
    setCurrentVideoIndex(0);
  };

  const handleNextVideo = () => {
    if (selectedCourse && currentVideoIndex < selectedCourse.videos.length - 1) {
      setCurrentVideoIndex(currentVideoIndex + 1);
    }
  };

  const handlePreviousVideo = () => {
    if (currentVideoIndex > 0) {
      setCurrentVideoIndex(currentVideoIndex - 1);
    }
  };

  if (loading) {
    return (
      <div className="p-6 bg-gray-100 min-h-screen">
        <h1 className="text-3xl font-bold mb-6 text-center">Start Learning</h1>
        <div className="text-center">Loading courses...</div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h1 className="text-3xl font-bold mb-6 text-center">Start Learning</h1>
      
      {!selectedCourse ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <div key={course.id} className="bg-white p-4 rounded-lg shadow-md cursor-pointer hover:shadow-lg transition-shadow" onClick={() => handleCourseSelect(course)}>
              <h2 className="text-xl font-semibold mb-2">{course.title}</h2>
              <p className="text-gray-600 mb-4">{course.description}</p>
              <p className="text-sm text-gray-500">{course.videos.length} videos</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-semibold">{selectedCourse.title}</h2>
            <button 
              onClick={() => setSelectedCourse(null)} 
              className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
            >
              Back to Courses
            </button>
          </div>
          <p className="text-gray-600 mb-6">{selectedCourse.description}</p>
          
          <div className="mb-4">
            <h3 className="text-lg font-medium mb-2">{selectedCourse.videos[currentVideoIndex].title} ({currentVideoIndex + 1} of {selectedCourse.videos.length})</h3>
            <div className="aspect-w-16 aspect-h-9">
              <iframe
                src={selectedCourse.videos[currentVideoIndex].url}
                title={selectedCourse.videos[currentVideoIndex].title}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-96"
              ></iframe>
            </div>
          </div>
          
          <div className="flex justify-between">
            <button 
              onClick={handlePreviousVideo} 
              disabled={currentVideoIndex === 0}
              className="bg-blue-500 text-white px-4 py-2 rounded disabled:bg-gray-300"
            >
              Previous
            </button>
            <button 
              onClick={handleNextVideo} 
              disabled={currentVideoIndex === selectedCourse.videos.length - 1}
              className="bg-blue-500 text-white px-4 py-2 rounded disabled:bg-gray-300"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default StartLearning;
