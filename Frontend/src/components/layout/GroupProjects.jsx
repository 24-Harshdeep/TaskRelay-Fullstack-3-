import React, { useEffect, useState } from 'react';
import { getGroupMessages, getGroupProjects } from '../../api/groups';
import { postGroupMessage } from '../../api/groups';
import { useMode } from '../../context/ModeContext';
import * as groupApi from '../../api/groups';

const GroupProjects = () => {
  const { mode, currentGroupId } = useMode();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState('');

  useEffect(() => {
    let mounted = true;
    if (!currentGroupId) return;
    setLoading(true);
    (async () => {
      try {
        const res = await groupApi.getGroupProjects(currentGroupId);
        if (mounted) setProjects(res || []);
      } catch (err) {
        console.error('GroupProjects: failed to load projects', err);
      } finally { setLoading(false); }
    })();
    return () => { mounted = false; };
  }, [currentGroupId]);

  const handleCreate = async () => {
    if (!name) return;
    try {
      const created = await groupApi.createProject(currentGroupId, { name });
      setProjects(p => [created, ...p]);
      setName('');
    } catch (err) {
      console.error('Failed to create project', err);
      alert('Could not create project');
    }
  };

  if (mode !== 'group' || !currentGroupId) return null;

  return (
    <div className="mt-4">
      <h3 className="text-sm font-semibold mb-2">Projects</h3>
      <div className="flex gap-2 mb-3">
        <input className="flex-1 px-2 py-1 border rounded" value={name} onChange={e => setName(e.target.value)} placeholder="New project name" />
        <button className="px-3 py-1 bg-blue-600 text-white rounded" onClick={handleCreate}>Create</button>
      </div>
      {loading && <div className="text-xs text-gray-500">Loading...</div>}
      <ul className="space-y-2">
        {projects.map(p => (
          <li key={p._id || p.id} className="text-sm p-2 bg-white rounded border">{p.name} <div className="text-xs text-gray-400">{p.files?.length || 0} files</div></li>
        ))}
      </ul>
    </div>
  );
};

export default GroupProjects;
