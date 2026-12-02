import api from './axios';

const base = (projectId, taskId) =>
    `/projects/${projectId}/tasks/${taskId}/attachments`;

export const fetchAttachments = async (projectId, taskId) => {
    const { data } = await api.get(base(projectId, taskId));
    return data.data;
};

export const uploadAttachment = async (
    projectId,
    taskId,
    file,
    onProgress
) => {
    const formData = new FormData();
    formData.append('file', file);

    const { data } = await api.post(base(projectId, taskId), formData, {
        onUploadProgress: (event) => {
            if (event.total && onProgress) {
                onProgress(Math.round((event.loaded / event.total) * 100));
            }
        },
    });

    return data.data;
};

export const deleteAttachment = async (projectId, taskId, attachmentId) => {
    await api.delete(`${base(projectId, taskId)}/${attachmentId}`);
};