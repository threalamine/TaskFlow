import api from './axios';

export const addMember = async (projectId, email) => {
    const { data } = await api.post(`/projects/${projectId}/members`, { email });
    return data.data;
};

export const removeMember = async (projectId, userId) => {
    await api.delete(`/projects/${projectId}/members/${userId}`);
};