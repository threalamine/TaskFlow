import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
    fetchComments,
    createComment,
    deleteComment,
} from '../api/comments';
import getErrorMessage from '../utils/getErrorMessage';
import { timeAgo } from '../utils/timeAgo';
import './Comments.css';

function Comments({ taskId }) {
    const { projectId } = useParams();

    const [comments, setComments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [text, setText] = useState('');
    const [sending, setSending] = useState(false);

    useEffect(() => {
        let ignore = false;

        const load = async () => {
            try {
                const data = await fetchComments(projectId, taskId);
                if (!ignore) setComments(data);
            } catch (err) {
                if (!ignore) setError(getErrorMessage(err));
            } finally {
                if (!ignore) setLoading(false);
            }
        };

        load();

        return () => {
            ignore = true;
        };
    }, [projectId, taskId]);

    const send = async () => {
        const trimmed = text.trim();
        if (!trimmed || sending) return;

        setSending(true);
        setError('');

        try {
            const comment = await createComment(projectId, taskId, trimmed);
            setComments((prev) => [...prev, comment]);
            setText('');
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSending(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            send();
        }
    };

    const remove = async (comment) => {
        setError('');

        try {
            await deleteComment(projectId, taskId, comment._id);
            setComments((prev) => prev.filter((c) => c._id !== comment._id));
        } catch (err) {
            setError(getErrorMessage(err));
        }
    };

    return (
        <section className="comments">
            <h3 className="comments-title">
                Comments
                {comments.length > 0 && <span className="count">{comments.length}</span>}
            </h3>

            {error && <div className="form-error">{error}</div>}

            {loading ? (
                <p className="comments-empty">Loading comments…</p>
            ) : comments.length === 0 ? (
                <p className="comments-empty">No comments yet.</p>
            ) : (
                <ul className="comment-list">
                    {comments.map((comment) => (
                        <li className="comment" key={comment._id}>
                            <span className="avatar">
                                {comment.author?.name?.charAt(0).toUpperCase() ?? '?'}
                            </span>

                            <div className="comment-body">
                                <div className="comment-head">
                                    <span className="comment-author">
                                        {comment.author?.name ?? 'Deleted user'}
                                    </span>
                                    <time
                                        className="comment-time"
                                        dateTime={comment.createdAt}
                                        title={new Date(comment.createdAt).toLocaleString()}
                                    >
                                        {timeAgo(comment.createdAt)}
                                    </time>
                                    {comment.canDelete && (
                                        <button
                                            type="button"
                                            className="text-btn danger"
                                            onClick={() => remove(comment)}
                                        >
                                            Delete
                                        </button>
                                    )}
                                </div>
                                <p className="comment-text">{comment.text}</p>
                            </div>
                        </li>
                    ))}
                </ul>
            )}

            <div className="comment-form">
                <textarea
                    placeholder="Write a comment…"
                    aria-label="Write a comment"
                    maxLength={1000}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={handleKeyDown}
                />
                <div className="comment-actions">
                    <span className="comment-hint">Ctrl + Enter to send</span>
                    <button
                        type="button"
                        className="primary-btn small"
                        onClick={send}
                        disabled={sending || !text.trim()}
                    >
                        {sending ? 'Sending…' : 'Comment'}
                    </button>
                </div>
            </div>
        </section>
    );
}

export default Comments;