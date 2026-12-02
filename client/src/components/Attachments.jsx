import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
    fetchAttachments,
    uploadAttachment,
    deleteAttachment,
} from '../api/attachments';
import getErrorMessage from '../utils/getErrorMessage';
import './Attachments.css';

const MAX_SIZE = 5 * 1024 * 1024;
const MAX_ATTACHMENTS = 10;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

const thumbnail = (url) =>
    url.replace('/upload/', '/upload/c_fill,w_240,h_160,q_auto,f_auto/');

const formatSize = (bytes) =>
    bytes < 1024 * 1024
        ? `${Math.max(1, Math.round(bytes / 1024))} KB`
        : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

function Attachments({ taskId }) {
    const { projectId } = useParams();
    const inputRef = useRef(null);

    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [progress, setProgress] = useState(null);

    const uploading = progress !== null;

    useEffect(() => {
        let ignore = false;

        const load = async () => {
            try {
                const data = await fetchAttachments(projectId, taskId);
                if (!ignore) setItems(data);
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

    const handleFile = async (e) => {
        const file = e.target.files[0];
        e.target.value = '';

        if (!file) return;

        if (!ALLOWED_TYPES.includes(file.type)) {
            setError('Only JPG, PNG, WebP and GIF images are allowed');
            return;
        }

        if (file.size > MAX_SIZE) {
            setError('This image is larger than 5 MB');
            return;
        }

        setError('');
        setProgress(0);

        try {
            const attachment = await uploadAttachment(
                projectId,
                taskId,
                file,
                setProgress
            );
            setItems((prev) => [...prev, attachment]);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setProgress(null);
        }
    };

    const remove = async (item) => {
        setError('');

        try {
            await deleteAttachment(projectId, taskId, item._id);
            setItems((prev) => prev.filter((a) => a._id !== item._id));
        } catch (err) {
            setError(getErrorMessage(err));
        }
    };

    return (
        <section className="attachments">
            <div className="attachments-head">
                <h3 className="attachments-title">
                    Attachments
                    {items.length > 0 && <span className="count">{items.length}</span>}
                </h3>

                <button
                    type="button"
                    className="ghost-btn"
                    onClick={() => inputRef.current.click()}
                    disabled={uploading || items.length >= MAX_ATTACHMENTS}
                >
                    Add image
                </button>
                <input
                    ref={inputRef}
                    type="file"
                    accept={ALLOWED_TYPES.join(',')}
                    onChange={handleFile}
                    hidden
                />
            </div>

            {error && <div className="form-error">{error}</div>}

            {uploading && (
                <div className="upload-status">
                    <div
                        className="upload-bar"
                        role="progressbar"
                        aria-valuenow={progress}
                        aria-valuemin={0}
                        aria-valuemax={100}
                    >
                        <span style={{ width: `${progress}%` }} />
                    </div>
                    <span className="upload-label">
                        {progress < 100 ? `Uploading… ${progress}%` : 'Processing…'}
                    </span>
                </div>
            )}

            {loading ? (
                <p className="attachments-empty">Loading attachments…</p>
            ) : items.length === 0 && !uploading ? (
                <p className="attachments-empty">No attachments yet.</p>
            ) : (
                <ul className="attachment-grid">
                    {items.map((item) => (
                        <li className="attachment" key={item._id}>
                            <a
                                className="attachment-thumb"
                                href={item.url}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <img src={thumbnail(item.url)} alt={item.name} loading="lazy" />
                            </a>

                            <div className="attachment-info">
                                <span className="attachment-name" title={item.name}>
                                    {item.name}
                                </span>
                                <span className="attachment-meta">
                                    {formatSize(item.size)} ·{' '}
                                    {item.uploadedBy?.name ?? 'Deleted user'}
                                </span>
                            </div>

                            {item.canDelete && (
                                <button
                                    type="button"
                                    className="text-btn danger"
                                    onClick={() => remove(item)}
                                >
                                    Delete
                                </button>
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}

export default Attachments;