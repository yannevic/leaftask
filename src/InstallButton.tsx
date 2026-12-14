import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';

type InstallEvent = Event & { prompt: () => Promise<void> };

let saved: InstallEvent | null = null;

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    saved = e as InstallEvent;
    window.dispatchEvent(new Event('can-install'));
});

export default function InstallButton() {
    const [event, setEvent] = useState(saved);

    useEffect(() => {
        const update = () => setEvent(saved);
        update();
        window.addEventListener('can-install', update);
        return () => window.removeEventListener('can-install', update);
    }, []);

    if (!event) return null;

    async function install() {
        await event?.prompt();
        saved = null;
        setEvent(null);
    }

    return (
        <button onClick={install} className="btn btn-primary h-12 w-full rounded-2xl px-4">
            <Download size={18} />
            Instalar app
        </button>
    );
}
