// src/pages/ProfilePage.jsx (NEW FILE)
import React from 'react';
import { useAuth } from '../context/AuthContext'; // Make sure this path is correct
import { User, Mail } from 'lucide-react';

const ProfilePage = () => {
  const { user } = useAuth(); // Get user data from your context

  if (!user) {
    return <div className="text-center p-8">Loading profile...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="p-8">
          <div className="flex flex-col sm:flex-row items-center gap-8">
            {/* Avatar */}
            <div className="flex-shrink-0">
              <div className="w-24 h-24 bg-indigo-600 rounded-full flex items-center justify-center text-white text-4xl font-bold">
                {user.username ? user.username.charAt(0).toUpperCase() : '?'}
              </div>
            </div>
            {/* User Info */}
            <div className="text-center sm:text-left">
              <h1 className="text-3xl font-bold text-gray-900">{user.username}</h1>
              <p className="mt-1 text-md text-gray-500">{user.email}</p>
            </div>
          </div>
        </div>
        <div className="border-t border-gray-200 px-8 py-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Account Details</h2>
          <ul className="space-y-4">
            <li className="flex items-center gap-4 text-gray-600">
              <User className="w-5 h-5 text-gray-400" />
              <span>Username: <span className="font-medium text-gray-800">{user.username}</span></span>
            </li>
            <li className="flex items-center gap-4 text-gray-600">
              <Mail className="w-5 h-5 text-gray-400" />
              <span>Email: <span className="font-medium text-gray-800">{user.email}</span></span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;