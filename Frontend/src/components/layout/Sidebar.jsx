import React from 'react';
import GroupChat from './GroupChat';
import { useMode } from '../../context/ModeContext';
import GroupProjects from './GroupProjects';

const Sidebar = () => {
  const { mode } = useMode();
  return (
    <aside className="w-64 bg-gray-50 p-4 border-r hidden md:block">
      <h2 className="text-lg font-semibold mb-4">Projects</h2>
      {/* Navigation links or project list can go here */}
      <ul>
        <li className="text-gray-700 hover:bg-gray-200 p-2 rounded cursor-pointer">
          My Main Board
        </li>
      </ul>
      {/* Show group chat and projects only when in group mode */}
      {mode === 'group' && (
        <>
          <GroupProjects />
          <GroupChat />
        </>
      )}
    </aside>
  );
};

export default Sidebar;