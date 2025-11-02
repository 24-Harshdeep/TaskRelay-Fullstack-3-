import api from './api';

export const getUserGroups = async () => {
  try {
    const res = await api.get('/groups');
    return res.data;
  } catch (err) {
    console.error('API Error: Could not fetch groups', err.response || err.message);
    throw err;
  }
};

export const createGroup = async (groupData) => {
  try {
    const res = await api.post('/groups', groupData);
    return res.data;
  } catch (err) {
    console.error('API Error: Could not create group', err.response || err.message);
    throw err;
  }
};

export const updateGroup = async (groupId, updateData) => {
  try {
    const res = await api.put(`/groups/${groupId}`, updateData);
    return res.data;
  } catch (err) {
    console.error('API Error: Could not update group', err.response || err.message);
    throw err;
  }
};

export const deleteGroup = async (groupId) => {
  try {
    const res = await api.delete(`/groups/${groupId}`);
    return res.data;
  } catch (err) {
    console.error('API Error: Could not delete group', err.response || err.message);
    throw err;
  }
};

export const getGroupMessages = async (groupId) => {
  try {
    const res = await api.get(`/groups/${groupId}/messages`);
    return res.data;
  } catch (err) {
    console.error('API Error: Could not fetch group messages', err.response || err.message);
    throw err;
  }
};

export const postGroupMessage = async (groupId, payload) => {
  try {
    const res = await api.post(`/groups/${groupId}/messages`, payload);
    return res.data;
  } catch (err) {
    console.error('API Error: Could not post group message', err.response || err.message);
    throw err;
  }
};

export const markMessageSeen = async (groupId, messageId) => {
  try {
    const res = await api.post(`/groups/${groupId}/messages/${messageId}/seen`);
    return res.data;
  } catch (err) {
    console.error('API Error: Could not mark message seen', err.response || err.message);
    throw err;
  }
};

export const resolveMessage = async (groupId, messageId) => {
  try {
    const res = await api.post(`/groups/${groupId}/messages/${messageId}/resolve`);
    return res.data;
  } catch (err) {
    console.error('API Error: Could not resolve message', err.response || err.message);
    throw err;
  }
};

export const getGroupProjects = async (groupId) => {
  try {
    const res = await api.get(`/groups/${groupId}/projects`);
    return res.data;
  } catch (err) {
    console.error('API Error: Could not fetch group projects', err.response || err.message);
    throw err;
  }
};

export const createProject = async (groupId, payload) => {
  try {
    const res = await api.post(`/groups/${groupId}/projects`, payload);
    return res.data;
  } catch (err) {
    console.error('API Error: Could not create project', err.response || err.message);
    throw err;
  }
};

export const uploadProjectFile = async (groupId, projectId, file) => {
  try {
    const fd = new FormData();
    fd.append('file', file);
    const res = await api.post(`/groups/${groupId}/projects/${projectId}/files`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    return res.data;
  } catch (err) {
    console.error('API Error: Could not upload file', err.response || err.message);
    throw err;
  }
};

export const inviteToGroup = async (groupId, email) => {
  try {
    const res = await api.post(`/groups/${groupId}/invite`, { email });
    return res.data;
  } catch (err) {
    console.error('API Error: Could not invite user', err.response || err.message);
    throw err;
  }
};
