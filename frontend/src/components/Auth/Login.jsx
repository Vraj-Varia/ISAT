
import React, { useState } from 'react';
import { useApi } from '../../hooks/useApi';
import { getToastError } from '../../utils/errorHandler';
import toast from 'react-hot-toast';

const Login = ({ onLoginSuccess }) => {
  const { post } = useApi();
  const [formData, setFormData] = useState({
    usernameOrEmail: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await post('/auth/login', formData);
      if (response.success) {
        toast.success('Login successful');
        onLoginSuccess(response.data);

      } else {
        toast.error(getToastError(response.error, 'Login failed'));
      }
    } catch (error) {
      toast.error('Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-md mx-auto p-6 bg-white rounded shadow space-y-4">
      <h2 className="text-xl font-semibold text-center">Login</h2>
      <div>
        <label htmlFor="usernameOrEmail" className="block text-sm font-medium text-gray-700">Username or Email</label>
        <input
          type="text"
          id="usernameOrEmail"
          name="usernameOrEmail"
          value={formData.usernameOrEmail}
          onChange={handleChange}
          required
          className="mt-1 block w-full border border-gray-300 rounded p-2"
          placeholder="Enter username or email"
        />
      </div>
      <div>
        <label htmlFor="password" className="block text-sm font-medium text-gray-700">Password</label>
        <input
          type="password"
          id="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          required
          className="mt-1 block w-full border border-gray-300 rounded p-2"
          placeholder="Enter password"
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-50"
      >
        {loading ? 'Logging in...' : 'Login'}
      </button>
    </form>
  );
};

export default Login;
