import { useEffect, useState } from 'react';
import { Bell, BellOff } from 'lucide-react';
import { enableNotifications, notificationsSupported } from './notifications';

type BannerState = 'hidden' | 'ask' | 'denied';

function initialState(): BannerState {
    if (!notificationsSupported()) return 'hidden';
    if (Notification.permission === 'granted') return 'hidden';
    return Notification.permission === 'denied' ? 'denied' : 'ask';
}

export default function NotifyBanner({ uid }: { uid: string }) {
    const [state, setState] = useState<BannerState>(initialState);
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        if (notificationsSupported() && Notification.permission === 'granted') {
            enableNotifications(uid).catch(() => {});
        }
    }, [uid]);

    async function handleEnable() {
        setBusy(true);
        try {
            await enableNotifications(uid);
            setState('hidden');
        } catch {
            setState(Notification.permission === 'denied' ? 'denied' : 'ask');
        }
        setBusy(false);
    }

    if (state === 'hidden') return null;

    if (state === 'denied') {
        return (
            <div className="glass flex items-center gap-3 rounded-2xl p-3 text-sm">
                <BellOff size={20} className="shrink-0 text-petal-600" />
                <p>
                    Os avisos estão bloqueados. Libere em Configurações do navegador, em permissões
                    do site.
                </p>
            </div>
        );
    }

    return (
        <div className="glass flex items-center gap-3 rounded-2xl p-3">
            <Bell size={20} className="shrink-0 text-leaf-600" />
            <p className="flex-1 text-sm font-semibold">Ative os avisos para não esquecer nada.</p>
            <button
                onClick={handleEnable}
                disabled={busy}
                className="btn btn-primary h-9 rounded-xl px-3 text-sm"
            >
                Ativar
            </button>
        </div>
    );
}
