const mongoose = require('mongoose');
const User = require('../models/User');
const {
    findAccessibleProject,
    findOwnedProject,
    isProjectOwner,
} = require('../utils/projectAccess');
const createError = require('../utils/createError');

const MAX_MEMBERS = 20;

const addMember = async (req, res) => {
    const project = await findOwnedProject(req.params.projectId, req.user._id);
    const { email } = req.body || {};

    if (typeof email !== 'string' || !email.trim()) {
        throw createError('Please provide the email of the person to add', 400);
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (!user) {
        throw createError('No TaskFlow account uses this email', 404);
    }

    if (project.owner.equals(user._id)) {
        throw createError('This person is the project owner', 400);
    }

    if (project.members.some((id) => id.equals(user._id))) {
        throw createError('This person is already a member', 400);
    }

    if (project.members.length >= MAX_MEMBERS) {
        throw createError(`A project can have at most ${MAX_MEMBERS} members`, 400);
    }

    project.members.push(user._id);
    await project.save();
    await project.populate({ path: 'members', select: 'name email' });

    res.status(201).json({ success: true, data: project.members });
};

const removeMember = async (req, res) => {
    const project = await findAccessibleProject(
        req.params.projectId,
        req.user._id
    );
    const { userId } = req.params;

    if (!mongoose.isValidObjectId(userId)) {
        throw createError('Invalid user id', 400);
    }

    const isOwner = isProjectOwner(project, req.user._id);
    const isSelf = req.user._id.equals(userId);

    if (!isOwner && !isSelf) {
        throw createError('Only the project owner can remove other members', 403);
    }

    if (project.owner.equals(userId)) {
        throw createError('The project owner cannot be removed', 400);
    }

    if (!project.members.some((id) => id.equals(userId))) {
        throw createError('Member not found', 404);
    }

    project.members.pull(userId);
    await project.save();

    res.json({ success: true, message: 'Member removed' });
};

module.exports = { addMember, removeMember };