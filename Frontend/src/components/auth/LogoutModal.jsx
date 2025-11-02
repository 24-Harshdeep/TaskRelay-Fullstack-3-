// src/components/auth/LogoutModal.jsx (COMPLETE AND CORRECTED)
import React from 'react';
import { useAuth } from '../../context/AuthContext'; // Make sure this path is correct
import { AlertTriangle } from 'lucide-react';

const LogoutModal = () => {
  // Get everything it needs from the central context
  const { isLogoutModalOpen, setLogoutModalOpen, confirmLogout } = useAuth();

  // If the modal is not supposed to be open, render nothing.
  if (!isLogoutModalOpen) {
    return null;
  }

  return (
    // Main wrapper with dark overlay
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center transition-opacity"
      aria-labelledby="modal-title"
      role="dialog"
      aria-modal="true"
    >
      {/* Modal panel */}
      <div className="bg-white p-6 rounded-lg shadow-xl max-w-sm w-full transform transition-all">
        <div className="flex items-start gap-4">
          {/* Icon */}
          <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-100 sm:mx-0 sm:h-10 sm:w-10">
            <AlertTriangle className="h-6 w-6 text-red-600" aria-hidden="true" />
          </div>
          
          {/* Content */}
          <div className="mt-0 text-left">
            <h3 className="text-lg leading-6 font-medium text-gray-900" id="modal-title">
              Logout Confirmation
            </h3>
            <div className="mt-2">
              <p className="text-sm text-gray-500">
                Are you sure you want to logout?
              </p>
            </div>
          </div>
        </div>
        
        {/* Action Buttons */}
        <div className="mt-5 sm:mt-6 sm:flex sm:flex-row-reverse sm:gap-3">
          <button
            type="button"
            className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:w-auto sm:text-sm"
            onClick={confirmLogout}
          >
            Logout
          </button>
          <button
            type="button"
            className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:w-auto sm:text-sm"
            onClick={() => setLogoutModalOpen(false)}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default LogoutModal;
