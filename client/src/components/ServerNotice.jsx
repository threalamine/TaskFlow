import { useEffect, useState } from 'react';
import './ServerNotice.css';

function ServerNotice() {
    const [slow, setSlow] = useState(false);

    useEffect(() => {
        const handleSlow = (event) => setSlow(event.detail);

        window.addEventListener('api:slow', handleSlow);

        return () => window.removeEventListener('api:slow', handleSlow);
    }, []);

    if (!slow) return null;

    return (
        <div className="server-notice" role="status">
            <span className="server-notice-dot" />
            Still working… the free server may be waking up, which can take up to a
            minute.
        </div>
    );
}

export default ServerNotice;