const Attachment = require('../models/Attachment');
const Task = require('../models/Task');
const { cloudinary, isConfigured } = require('../config/cloudinary');
const {
    findAccessibleProject,
    isProjectOwner,
} = require('../utils/projectAccess');
const createError = require('../utils/createError');

const MAX_ATTACHMENTS = 10;
const ALLOWED_FORMATS = ['jpg', 'jpeg', 'png', 'webp', 'gif'];

const loadContext = async (req, res, next) => {
    const project = await findAccessibleProject(
        req.params.projectId,
        req.user._id
    );
    const task = await Task.findOne({
        _id: req.params.taskId,
        project: project._id,
    });

    if (!task) {
        throw createError('Task not found', 404);
    }

    req.project = project;
    req.task = task;
    next();
};

const ensureConfigured = (req, res, next) => {
    if (!isConfigured) {
        throw createError('File uploads are not configured on the server', 503);
    }

    next();
};

const uploadToCloudinary = (buffer, folder) =>
    new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder,
                resource_type: 'image',
                allowed_formats: ALLOWED_FORMATS,
            },
            (error, result) => (error ? reject(error) : resolve(result))
        );

        stream.end(buffer);
    });

const serialize = (attachment, userId, isOwner) => ({
    ...attachment.toObject(),
    canDelete:
        isOwner || Boolean(attachment.uploadedBy?._id?.equals(userId)),
});

const getAttachments = async (req, res) => {
    const isOwner = isProjectOwner(req.project, req.user._id);

    const attachments = await Attachment.find({ task: req.task._id })
        .sort({ createdAt: 1 })
        .populate('uploadedBy', 'name');

    res.json({
        success: true,
        count: attachments.length,
        data: attachments.map((a) => serialize(a, req.user._id, isOwner)),
    });
};

const createAttachment = async (req, res) => {
    if (!req.file) {
        throw createError('Please choose an image to upload', 400);
    }

    const count = await Attachment.countDocuments({ task: req.task._id });

    if (count >= MAX_ATTACHMENTS) {
        throw createError(
            `A card can have at most ${MAX_ATTACHMENTS} attachments`,
            400
        );
    }

    let result;

    try {
        result = await uploadToCloudinary(
            req.file.buffer,
            `taskflow/${req.project._id}/${req.task._id}`
        );
    } catch (error) {
        console.error('Cloudinary upload failed:', error.message);
        throw createError('Could not upload the file. Please try again.', 502);
    }

    let attachment;

    try {
        attachment = await Attachment.create({
            task: req.task._id,
            uploadedBy: req.user._id,
            name: req.file.originalname.slice(0, 120),
            size: result.bytes,
            url: result.secure_url,
            publicId: result.public_id,
            width: result.width,
            height: result.height,
        });
    } catch (error) {
        await cloudinary.uploader
            .destroy(result.public_id, { resource_type: 'image' })
            .catch(() => { });
        throw error;
    }

    await attachment.populate('uploadedBy', 'name');

    res.status(201).json({
        success: true,
        data: serialize(
            attachment,
            req.user._id,
            isProjectOwner(req.project, req.user._id)
        ),
    });
};

const deleteAttachment = async (req, res) => {
    const attachment = await Attachment.findOne({
        _id: req.params.id,
        task: req.task._id,
    });

    if (!attachment) {
        throw createError('Attachment not found', 404);
    }

    const isOwner = isProjectOwner(req.project, req.user._id);
    const isUploader = attachment.uploadedBy.equals(req.user._id);

    if (!isOwner && !isUploader) {
        throw createError('You can only delete your own attachments', 403);
    }

    if (isConfigured) {
        try {
            await cloudinary.uploader.destroy(attachment.publicId, {
                resource_type: 'image',
            });
        } catch (error) {
            console.error('Cloudinary delete failed:', error.message);
            throw createError('Could not delete the file. Please try again.', 502);
        }
    }

    await attachment.deleteOne();

    res.json({ success: true, message: 'Attachment deleted' });
};

module.exports = {
    loadContext,
    ensureConfigured,
    getAttachments,
    createAttachment,
    deleteAttachment,
};