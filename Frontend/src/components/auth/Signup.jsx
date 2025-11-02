import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import Input from '../common/Input';
import Button from '../common/Button';
import { UserPlus } from 'lucide-react';

const Signup = ({ onSwitch }) => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { signup } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    setError('');
    setIsSubmitting(true);
    try {
      await signup(username, email, password);
      // After successful signup, switch to login view
      if (onSwitch) {
        setTimeout(() => onSwitch(), 500); // Small delay for user feedback
      }
    } catch (err) {
      setError(err.message || 'Failed to create an account.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md">
      <h2 className="text-2xl font-semibold text-center mb-6 text-gray-800">Create Your Account</h2>
      {error && <p className="bg-red-50 text-red-700 p-3 rounded mb-4 text-center">{error}</p>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Username"
          id="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />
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
        <Button type="submit" variant="soft" className="w-full" disabled={isSubmitting} leftIcon={<UserPlus className="w-4 h-4" />}>
          {isSubmitting ? 'Creating Account...' : 'Sign Up'}
        </Button>
      </form>
      <p className="text-center text-sm text-gray-600 mt-4">
        Already have an account?{' '}
        <button onClick={onSwitch} className="font-medium text-indigo-600 hover:underline">
          Log in
        </button>
      </p>
    </div>
  );
};

export default Signup;