const Attachment = require('../models/Attachment');
const { cloudinary, isConfigured } = require('../config/cloudinary');

const deleteAttachmentsForTasks = async (taskIds) => {
    const attachments = await Attachment.find({
        task: { $in: taskIds },
    }).select('publicId');

    if (attachments.length === 0) return;

    if (isConfigured) {
        const publicIds = attachments.map((attachment) => attachment.publicId);

        for (let i = 0; i < publicIds.length; i += 100) {
            try {
                await cloudinary.api.delete_resources(publicIds.slice(i, i + 100), {
                    resource_type: 'image',
                });
            } catch (error) {
                console.error('Could not delete files from Cloudinary:', error.message);
            }
        }
    }

    await Attachment.deleteMany({ task: { $in: taskIds } });
};

module.exports = { deleteAttachmentsForTasks };