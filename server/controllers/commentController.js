const Comment = require('../models/Comment');
const Task = require('../models/Task');
const {
    findAccessibleProject,
    isProjectOwner,
} = require('../utils/projectAccess');
const createError = require('../utils/createError');

const AUTHOR_FIELDS = 'name email';
const MAX_COMMENTS = 200;

const findTaskInProject = async (taskId, projectId) => {
    const task = await Task.findOne({ _id: taskId, project: projectId });

    if (!task) {
        throw createError('Task not found', 404);
    }

    return task;
};

const serialize = (comment, userId, isOwner) => ({
    ...comment.toObject(),
    canDelete: isOwner || Boolean(comment.author?._id?.equals(userId)),
});

const getComments = async (req, res) => {
    const project = await findAccessibleProject(
        req.params.projectId,
        req.user._id
    );
    const task = await findTaskInProject(req.params.taskId, project._id);
    const isOwner = isProjectOwner(project, req.user._id);

    const comments = await Comment.find({ task: task._id })
        .sort({ createdAt: 1 })
        .populate('author', AUTHOR_FIELDS);

    res.json({
        success: true,
        count: comments.length,
        data: comments.map((comment) => serialize(comment, req.user._id, isOwner)),
    });
};

const createComment = async (req, res) => {
    const project = await findAccessibleProject(
        req.params.projectId,
        req.user._id
    );
    const task = await findTaskInProject(req.params.taskId, project._id);
    const { text } = req.body || {};

    if (typeof text !== 'string' || !text.trim()) {
        throw createError('Comment text is required', 400);
    }

    const count = await Comment.countDocuments({ task: task._id });

    if (count >= MAX_COMMENTS) {
        throw createError(
            `A card can have at most ${MAX_COMMENTS} comments`,
            400
        );
    }

    const comment = await Comment.create({
        task: task._id,
        author: req.user._id,
        text,
    });

    await comment.populate('author', AUTHOR_FIELDS);

    res.status(201).json({
        success: true,
        data: serialize(comment, req.user._id, isProjectOwner(project, req.user._id)),
    });
};

const deleteComment = async (req, res) => {
    const project = await findAccessibleProject(
        req.params.projectId,
        req.user._id
    );
    const task = await findTaskInProject(req.params.taskId, project._id);

    const comment = await Comment.findOne({
        _id: req.params.id,
        task: task._id,
    });

    if (!comment) {
        throw createError('Comment not found', 404);
    }

    const isOwner = isProjectOwner(project, req.user._id);
    const isAuthor = comment.author.equals(req.user._id);

    if (!isOwner && !isAuthor) {
        throw createError('You can only delete your own comments', 403);
    }

    await comment.deleteOne();

    res.json({ success: true, message: 'Comment deleted' });
};

module.exports = { getComments, createComment, deleteComment };