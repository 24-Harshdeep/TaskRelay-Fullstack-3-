import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import Input from '../common/Input';
import Button from '../common/Button';
import { LogIn } from 'lucide-react';

const Login = ({ onSwitch }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      // This now calls the fully implemented function from the context
      await login(email, password);
    } catch (err) {
      // The error thrown from the context is caught here and displayed
      setError(err.message || 'Failed to log in.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md">
      <h2 className="text-2xl font-semibold text-center mb-6 text-gray-800">Log In to TaskRelay</h2>
      {error && <p className="bg-red-50 text-red-700 p-3 rounded mb-4 text-center">{error}</p>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Email"
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Input
          label="Password"
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <Button type="submit" variant="soft" className="w-full" disabled={isSubmitting} leftIcon={<LogIn className="w-4 h-4" />}>
          {isSubmitting ? 'Logging In...' : 'Log In'}
        </Button>
      </form>
      <p className="text-center text-sm text-gray-600 mt-4">
        Don't have an account?{' '}
        <button onClick={onSwitch} className="font-medium text-indigo-600 hover:underline">
          Sign up
        </button>
      </p>
    </div>
  );
};

export default Login;