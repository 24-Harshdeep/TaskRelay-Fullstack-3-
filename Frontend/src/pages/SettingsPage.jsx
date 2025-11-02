import React from 'react';
import Navbar from '../components/layout/Navbar';
// The path needs to go up from 'pages' to 'src'
import { useAuth } from '../context/AuthContext'; 
import Button from '../components/common/Button';
import Input from '../components/common/Input';

const SettingsPage = () => {
    const { user } = useAuth();

    return (
        <div className="flex flex-col min-h-screen bg-gradient-to-br from-indigo-50 via-pink-50 to-amber-50">
                <Navbar />
                <main className="flex-grow p-8">
                    <div className="max-w-2xl mx-auto rounded-xl p-6 bg-gradient-to-r from-indigo-500 via-pink-500 to-amber-400 text-white shadow-2xl">
                        <h1 className="text-2xl font-extrabold mb-6">Settings</h1>
                    {/* ... rest of the component ... */}
                    <div className="space-y-6 text-white/95">
                        <div>
                            <h2 className="text-xl font-semibold">Profile Information</h2>
                            <p className="text-gray-500 mb-4">Update your account's profile information.</p>
                            <div className="space-y-4">
                                <Input label="Username" id="username" value={user?.username || ''} onChange={() => {}} />
                                <Input label="Email" id="email" type="email" value={user?.email || ''} onChange={() => {}} />
                            </div>
                        </div>
                        <div className="border-t pt-6">
                            <h2 className="text-xl font-semibold">Change Password</h2>
                            {/* ... */}
                        </div>
                        <div className="flex justify-end">
                            <Button variant="primary">Save Changes</Button>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default SettingsPage;