import api from './axios';

const base = (projectId, taskId) =>
    `/projects/${projectId}/tasks/${taskId}/comments`;

export const fetchComments = async (projectId, taskId) => {
    const { data } = await api.get(base(projectId, taskId));
    return data.data;
};

export const createComment = async (projectId, taskId, text) => {
    const { data } = await api.post(base(projectId, taskId), { text });
    return data.data;
};

export const deleteComment = async (projectId, taskId, commentId) => {
    await api.delete(`${base(projectId, taskId)}/${commentId}`);
};