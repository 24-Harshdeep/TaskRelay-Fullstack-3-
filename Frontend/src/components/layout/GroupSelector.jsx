import React, { useEffect, useState } from 'react';
import { getUserGroups, createGroup, updateGroup, deleteGroup } from '../../api/groups';
import { useMode } from '../../context/ModeContext';

const GroupSelector = () => {
  const { mode, setMode, currentGroupId, setCurrentGroupId } = useMode();
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    getUserGroups()
      .then((res) => {
        if (mounted) setGroups(res || []);
      })
      .catch((e) => {
        console.error('GroupSelector: failed to load groups', e);
      })
      .finally(() => setLoading(false));
    return () => { mounted = false; };
  }, []);

  const handleChange = (e) => {
    const val = e.target.value;
    if (val === 'personal') {
      setMode('personal');
      setCurrentGroupId(null);
    } else {
      setMode('group');
      setCurrentGroupId(val);
    }
  };

  const handleCreate = async () => {
    const name = prompt('Group name');
    if (!name) return;
    try {
      const created = await createGroup({ name });
      setGroups((prev) => [created, ...prev]);
      setMode('group');
      setCurrentGroupId(created._id || created.id);
    } catch (err) {
      alert('Failed to create group. See console.');
    }
  };

  const handleEdit = async () => {
    if (!currentGroupId) return alert('No group selected to edit');
    const g = groups.find(x => String(x._id || x.id) === String(currentGroupId));
    if (!g) return alert('Selected group not found');
    const name = prompt('New group name', g.name);
    if (!name || name === g.name) return;
    try {
      const updated = await updateGroup(currentGroupId, { name });
      setGroups((prev) => prev.map(x => (String(x._id || x.id) === String(currentGroupId) ? updated : x)));
    } catch (err) {
      console.error('GroupSelector: failed to update group', err);
      alert('Could not update group. See console.');
    }
  };

  const handleDelete = async () => {
    if (!currentGroupId) return alert('No group selected to delete');
    const ok = confirm('Are you sure you want to delete this group? This cannot be undone.');
    if (!ok) return;
    try {
      await deleteGroup(currentGroupId);
      setGroups((prev) => prev.filter(x => String(x._id || x.id) !== String(currentGroupId)));
      // switch back to personal mode
      setMode('personal');
      setCurrentGroupId(null);
    } catch (err) {
      console.error('GroupSelector: failed to delete group', err);
      alert('Could not delete group. See console.');
    }
  };

  // no local chat modal here — Navbar provides a global chat modal

  return (
    <div className="hidden md:flex items-center gap-6">
      <select value={mode === 'personal' ? 'personal' : (currentGroupId || '')} onChange={handleChange} className="bg-white/90 text-black px-4 py-2 rounded-md border border-gray-200 min-w-[180px]">
        <option value="personal">Personal</option>
        {groups.map(g => (
          <option key={g._id || g.id} value={g._id || g.id}>{g.name}</option>
        ))}
      </select>
      <div className="flex items-center gap-3">
        <button onClick={handleCreate} className="text-sm px-3 py-1.5 rounded-md text-white hover:bg-white/10 transition">New Group</button>
        {mode === 'group' && currentGroupId && (
          <div className="flex items-center gap-2">
            <button onClick={handleEdit} title="Edit selected group" className="text-sm px-3 py-1.5 rounded-md text-white hover:bg-white/10 transition">Edit</button>
            <button onClick={handleDelete} title="Delete selected group" className="text-sm px-3 py-1.5 rounded-md text-white hover:bg-white/10 transition">Delete</button>
            <button onClick={async () => {
              const email = prompt('Invite by email:');
              if (!email) return;
              try {
                // debug log to ensure we have the right groupId and email before calling API
                console.log('Inviting to group', { currentGroupId, email });
                await (await import('../../api/groups')).inviteToGroup(currentGroupId, email);
                alert('Invitation sent (or user added)');
              } catch (err) {
                // print detailed response if available to help debugging
                console.error('Failed to invite', err);
                if (err && err.response) console.error('Invite error response data:', err.response.data);
                alert('Failed to send invite. See console.');
              }
            }} title="Invite by email" className="text-sm px-3 py-1.5 rounded-md text-white hover:bg-white/10 transition">Invite</button>
          </div>
        )}
        {mode === 'personal' && (
          <button onClick={async () => {
            const ok = confirm('Delete all personal tasks? This cannot be undone.');
            if (!ok) return;
            try {
              // fetch all personal tasks and delete them in parallel
              const tasksApi = await import('../../api/tasks');
              const tasks = await tasksApi.getAllTasks();
              const personal = (tasks || []).filter(t => !t.groupId);
              await Promise.all(personal.map(t => tasksApi.deleteTask(t._id || t.id).catch(e => { console.error('Failed to delete personal task', t, e); })));
              // clear local storage caches related to personal tasks/timers
              try { localStorage.removeItem('tr_tasks'); } catch (e) {}
              try { localStorage.removeItem('tr_timers'); } catch (e) {}
              alert('Personal tasks deleted');
              // dispatch event to refresh lists
              window.dispatchEvent(new Event('tr_tasks_cleared'));
            } catch (err) {
              console.error('Failed to clear personal tasks', err);
              alert('Failed to clear personal tasks. See console.');
            }
          }} className="text-sm px-3 py-1.5 rounded-md text-white hover:bg-white/10 transition">Clear Personal</button>
        )}
      </div>
      
    </div>
  );
};

export default GroupSelector;
