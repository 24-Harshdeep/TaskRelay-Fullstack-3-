import React from 'react';
import GroupChat from './GroupChat';

const GroupChatModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white w-full md:w-3/4 lg:w-1/2 p-4 rounded-t-lg md:rounded-lg shadow-lg z-10">
        <div className="flex items-center justify-between mb-2">
          <h4 className="font-semibold">Group Chat</h4>
          <button onClick={onClose} className="text-gray-600 px-2">Close</button>
        </div>
        <GroupChat />
      </div>
    </div>
  );
};

export default GroupChatModal;
