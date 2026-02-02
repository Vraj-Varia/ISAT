import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { useApi } from '../../hooks/useApi';
import { getToastError } from '../../utils/errorHandler';

const DrillForm = ({ onDrillCreated }) => {
  const { drills: drillApi } = useApi();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    drill_time: '',
    location: '',
    students: '',
    civilians: '',
    media: []
  });

  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === 'media') {
      setFormData(prev => ({ ...prev, media: files }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const data = new FormData();
      data.append('title', formData.title);
      data.append('description', formData.description);
      data.append('drill_time', formData.drill_time);
      data.append('location', formData.location);
      data.append('students', formData.students);
      data.append('civilians', formData.civilians);

      for (let i = 0; i < formData.media.length; i++) {
        data.append('media', formData.media[i]);
      }

      const response = await drillApi.create(data);

      if (response.success) {
        onDrillCreated(response.data);
        setFormData({
          title: '',
          description: '',
          drill_time: '',
          location: '',
          students: '',
          civilians: '',
          media: []
        });
      } else {

        toast.error(getToastError(response.error, 'Failed to submit drill'));
      }
    } catch (error) {
      console.error('Error submitting drill:', error);
      toast.error('Failed to submit drill');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl mx-auto bg-white p-6 rounded-lg shadow-md space-y-6">
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-700">Drill Title</label>
        <input
          type="text"
          name="title"
          id="title"
          value={formData.title}
          onChange={handleChange}
          required
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
          placeholder="Enter drill title"
        />
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700">Drill Description</label>
        <textarea
          name="description"
          id="description"
          value={formData.description}
          onChange={handleChange}
          required
          rows={4}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
          placeholder="Describe the drill"
        />
      </div>

      <div>
        <label htmlFor="drill_time" className="block text-sm font-medium text-gray-700">Drill Time</label>
        <input
          type="datetime-local"
          name="drill_time"
          id="drill_time"
          value={formData.drill_time}
          onChange={handleChange}
          required
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
        />
      </div>

      <div>
        <label htmlFor="location" className="block text-sm font-medium text-gray-700">Drill Conducted At</label>
        <input
          type="text"
          name="location"
          id="location"
          value={formData.location}
          onChange={handleChange}
          required
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
          placeholder="Enter location"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="students" className="block text-sm font-medium text-gray-700">Students Present</label>
          <input
            type="number"
            name="students"
            id="students"
            value={formData.students}
            onChange={handleChange}
            min="0"
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
            placeholder="Number of students"
          />
        </div>

        <div>
          <label htmlFor="civilians" className="block text-sm font-medium text-gray-700">Civilians Present</label>
          <input
            type="number"
            name="civilians"
            id="civilians"
            value={formData.civilians}
            onChange={handleChange}
            min="0"
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
            placeholder="Number of civilians"
          />
        </div>
      </div>

      <div>
        <label htmlFor="media" className="block text-sm font-medium text-gray-700">Upload Images or Videos</label>
        <input
          type="file"
          name="media"
          id="media"
          onChange={handleChange}
          multiple
          accept="image/*,video/*"
          className="mt-1 block w-full"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50"
      >
        {submitting ? 'Submitting...' : 'Submit Drill'}
      </button>
    </form>
  );
};

export default DrillForm;
