
import React, { useState } from 'react';
import { useApi } from '../../hooks/useApi';
import { getToastError } from '../../utils/errorHandler';
import toast from 'react-hot-toast';

const Signup = ({ onSignupSuccess }) => {
  const { post } = useApi();
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'user',
    profile: {
      firstName: '',
      lastName: '',
      phone: '',
      department: '',
      designation: ''
    }
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: { ...prev[parent], [child]: value }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      const { confirmPassword, ...signupData } = formData;
      const response = await post('/auth/register', signupData);
      if (response.success) {
        toast.success('Account created successfully');
        onSignupSuccess(response.data);

      } else {
        toast.error(getToastError(response.error, 'Signup failed'));
      }
    } catch (error) {
      toast.error('Signup failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-md mx-auto p-6 bg-white rounded shadow space-y-4">
      <h2 className="text-xl font-semibold text-center">Sign Up</h2>

      <div>
        <label htmlFor="username" className="block text-sm font-medium text-gray-700">Username</label>
        <input
          type="text"
          id="username"
          name="username"
          value={formData.username}
          onChange={handleChange}
          required
          className="mt-1 block w-full border border-gray-300 rounded p-2"
          placeholder="Enter username"
        />
      </div>

      <div>
        <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email</label>
        <input
          type="email"
          id="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          required
          className="mt-1 block w-full border border-gray-300 rounded p-2"
          placeholder="Enter email"
        />
      </div>

      <div>
        <label htmlFor="role" className="block text-sm font-medium text-gray-700">Account Type</label>
        <select
          id="role"
          name="role"
          value={formData.role}
          onChange={handleChange}
          className="mt-1 block w-full border border-gray-300 rounded p-2"
        >
          <option value="user">User (Student/Civilian)</option>
          <option value="government_officer">Government Officer</option>
          <option value="admin">Admin (Dean/Principal)</option>
        </select>
      </div>

      <div>
        <label htmlFor="profile.firstName" className="block text-sm font-medium text-gray-700">First Name</label>
        <input
          type="text"
          id="profile.firstName"
          name="profile.firstName"
          value={formData.profile.firstName}
          onChange={handleChange}
          className="mt-1 block w-full border border-gray-300 rounded p-2"
          placeholder="Enter first name"
        />
      </div>

      <div>
        <label htmlFor="profile.lastName" className="block text-sm font-medium text-gray-700">Last Name</label>
        <input
          type="text"
          id="profile.lastName"
          name="profile.lastName"
          value={formData.profile.lastName}
          onChange={handleChange}
          className="mt-1 block w-full border border-gray-300 rounded p-2"
          placeholder="Enter last name"
        />
      </div>

      <div>
        <label htmlFor="profile.phone" className="block text-sm font-medium text-gray-700">Phone</label>
        <input
          type="tel"
          id="profile.phone"
          name="profile.phone"
          value={formData.profile.phone}
          onChange={handleChange}
          className="mt-1 block w-full border border-gray-300 rounded p-2"
          placeholder="Enter phone number"
        />
      </div>

      <div>
        <label htmlFor="profile.department" className="block text-sm font-medium text-gray-700">Department</label>
        <input
          type="text"
          id="profile.department"
          name="profile.department"
          value={formData.profile.department}
          onChange={handleChange}
          className="mt-1 block w-full border border-gray-300 rounded p-2"
          placeholder="Enter department"
        />
      </div>

      <div>
        <label htmlFor="profile.designation" className="block text-sm font-medium text-gray-700">Designation</label>
        <input
          type="text"
          id="profile.designation"
          name="profile.designation"
          value={formData.profile.designation}
          onChange={handleChange}
          className="mt-1 block w-full border border-gray-300 rounded p-2"
          placeholder="Enter designation"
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
          minLength="6"
          className="mt-1 block w-full border border-gray-300 rounded p-2"
          placeholder="Enter password"
        />
      </div>

      <div>
        <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">Confirm Password</label>
        <input
          type="password"
          id="confirmPassword"
          name="confirmPassword"
          value={formData.confirmPassword}
          onChange={handleChange}
          required
          className="mt-1 block w-full border border-gray-300 rounded p-2"
          placeholder="Confirm password"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700 disabled:opacity-50"
      >
        {loading ? 'Creating Account...' : 'Sign Up'}
      </button>
    </form>
  );
};

export default Signup;
