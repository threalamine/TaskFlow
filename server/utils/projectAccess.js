const Project = require('../models/Project');
const List = require('../models/List');
const createError = require('./createError');

const findAccessibleProject = async (projectId, userId) => {
    const project = await Project.findOne({
        _id: projectId,
        $or: [{ owner: userId }, { members: userId }],
    });

    if (!project) {
        throw createError('Project not found', 404);
    }

    return project;
};

const isProjectOwner = (project, userId) => project.owner.equals(userId);

const findOwnedProject = async (projectId, userId) => {
    const project = await findAccessibleProject(projectId, userId);

    if (!isProjectOwner(project, userId)) {
        throw createError('Only the project owner can do this', 403);
    }

    return project;
};

const findListInProject = async (listId, projectId) => {
    const list = await List.findOne({ _id: listId, project: projectId });

    if (!list) {
        throw createError('List not found', 404);
    }

    return list;
};

module.exports = {
    findAccessibleProject,
    findOwnedProject,
    isProjectOwner,
    findListInProject,
};