import React, { useState } from 'react';
import Login from '../components/auth/Login';
import Signup from '../components/auth/Signup';

const AuthPage = () => {
  const [isLoginView, setIsLoginView] = useState(true);

  const toggleView = () => setIsLoginView(!isLoginView);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-pink-50 via-indigo-50 to-yellow-50">
      <div className="p-8 rounded-xl w-full max-w-md bg-white/90 text-gray-800 shadow-md border border-gray-100">
        <div className="text-center mb-4">
            <h1 className="text-3xl font-semibold">🧠 TaskRelay</h1>
            <p className="text-gray-600">Your real-time micro task manager.</p>
        </div>
        
        {isLoginView ? (
          <Login onSwitch={toggleView} />
        ) : (
          <Signup onSwitch={toggleView} />
        )}

    <div className="my-6 flex items-center">
      <div className="flex-grow border-t border-gray-200"></div>
      <span className="flex-shrink mx-4 text-gray-500">Or continue with</span>
      <div className="flex-grow border-t border-gray-200"></div>
    </div>

  <div className="flex flex-col space-y-3">
  {/* These buttons link to your backend OAuth routes */}
  <a href="/api/auth/google" className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-md text-sm font-medium bg-gray-50 text-gray-800 border border-gray-100 shadow-sm hover:bg-gray-100 transition">
        {/* Inline Google G icon (small) */}
        <svg className="w-4 h-4" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden>
          <path fill="#EA4335" d="M12 11.5v2.8h4.46c-.19 1.1-.94 2.9-4.46 4.2-2.6-1.2-4.46-3.6-4.46-6.8 0-1.2.3-2.3.82-3.28L12 11.5z"/>
          <path fill="#34A853" d="M7.54 14.7c-.18-.52-.28-1.08-.28-1.65s.1-1.13.28-1.65L4.88 9.2A8.99 8.99 0 0 0 3 12.5c0 1.43.35 2.78.98 3.98l3.56-1.78z"/>
          <path fill="#4A90E2" d="M12 6.5c1.24 0 2.34.42 3.2 1.25l2.4-2.4C16.04 3.92 14.24 3 12 3 8.24 3 5 5.22 3.56 8.5l3.56 1.78C8.24 8.1 9.97 6.5 12 6.5z"/>
          <path fill="#FBBC05" d="M19.36 7.5l-3.56 1.78C15.5 8.9 13.9 8 12 8c-2.03 0-3.76 1.6-4.88 3.28l3.56 1.78C11.7 12.3 11.97 12 12 12c2.17 0 3.97 1 4.92 2.5C18.12 15 18.8 13.5 19.36 11.9 19.56 11.2 19.36 9.8 19.36 7.5z"/>
        </svg>
        <span>Google Sign-In</span>
      </a>
      {/* GitHub sign-in intentionally hidden for now */}
    </div>
      </div>
    </div>
  );
};

export default AuthPage;