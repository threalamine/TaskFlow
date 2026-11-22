import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from './Modal.jsx';
import { useAuth } from '../hooks/useAuth';
import { addMember, removeMember } from '../api/members';
import getErrorMessage from '../utils/getErrorMessage';
import './Share.css';

function Avatar({ person }) {
    return (
        <span className="avatar" title={person.name}>
            {person.name.charAt(0).toUpperCase()}
        </span>
    );
}

function ShareBody({
    project,
    isOwner,
    currentUserId,
    onProjectChange,
    onLeft,
    onClose,
}) {
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    const handleAdd = async (e) => {
        e.preventDefault();
        setError('');
        setBusy(true);

        try {
            const members = await addMember(project._id, email);
            onProjectChange({ ...project, members });
            setEmail('');
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setBusy(false);
        }
    };

    const handleRemove = async (person) => {
        setError('');
        setBusy(true);

        try {
            await removeMember(project._id, person._id);

            if (person._id === currentUserId) {
                onLeft();
                return;
            }

            onProjectChange({
                ...project,
                members: project.members.filter((m) => m._id !== person._id),
            });
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setBusy(false);
        }
    };

    return (
        <>
            {error && <div className="form-error">{error}</div>}

            <ul className="people">
                <li className="person">
                    <Avatar person={project.owner} />
                    <div className="person-info">
                        <span className="person-name">
                            {project.owner.name}
                            {project.owner._id === currentUserId ? ' (you)' : ''}
                        </span>
                        <span className="person-email">{project.owner.email}</span>
                    </div>
                    <span className="role-tag">Owner</span>
                </li>

                {project.members.map((member) => {
                    const isSelf = member._id === currentUserId;

                    return (
                        <li className="person" key={member._id}>
                            <Avatar person={member} />
                            <div className="person-info">
                                <span className="person-name">
                                    {member.name}
                                    {isSelf ? ' (you)' : ''}
                                </span>
                                <span className="person-email">{member.email}</span>
                            </div>
                            <span className="role-tag">Member</span>
                            {(isOwner || isSelf) && (
                                <button
                                    className="text-btn danger"
                                    disabled={busy}
                                    onClick={() => handleRemove(member)}
                                >
                                    {isSelf ? 'Leave' : 'Remove'}
                                </button>
                            )}
                        </li>
                    );
                })}
            </ul>

            {isOwner && (
                <>
                    <form className="add-member" onSubmit={handleAdd}>
                        <input
                            type="email"
                            placeholder="Add someone by email"
                            aria-label="Email of the person to add"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                        <button
                            type="submit"
                            className="primary-btn small"
                            disabled={busy || !email.trim()}
                        >
                            Add
                        </button>
                    </form>
                    <p className="share-hint">They need a TaskFlow account already.</p>
                </>
            )}

            <div className="modal-actions">
                <button className="ghost-btn" onClick={onClose}>
                    Done
                </button>
            </div>
        </>
    );
}

function ShareControls({ project, onProjectChange }) {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [open, setOpen] = useState(false);

    const isOwner = project.owner._id === user.id;
    const people = [project.owner, ...project.members];
    const visible = people.slice(0, 4);

    return (
        <>
            <div className="share-controls">
                <div className="avatar-stack">
                    {visible.map((person) => (
                        <Avatar key={person._id} person={person} />
                    ))}
                    {people.length > visible.length && (
                        <span className="avatar">+{people.length - visible.length}</span>
                    )}
                </div>
                <button className="ghost-btn" onClick={() => setOpen(true)}>
                    Share
                </button>
            </div>

            <Modal open={open} onClose={() => setOpen(false)} title="Share project">
                <ShareBody
                    project={project}
                    isOwner={isOwner}
                    currentUserId={user.id}
                    onProjectChange={onProjectChange}
                    onLeft={() => navigate('/projects')}
                    onClose={() => setOpen(false)}
                />
            </Modal>
        </>
    );
}

export default ShareControls;