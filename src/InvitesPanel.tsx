import { useEffect, useState } from 'react';
import { Bell, Check, RotateCcw, Trash2, User, X } from 'lucide-react';
import {
    acceptInvite,
    cancelTask,
    declineInvite,
    keepTaskSolo,
    listenDeclinedInvites,
    listenIncomingInvites,
    retryInvite,
    type Invite,
} from './invites';

function when(inv: Invite) {
    if (!inv.date) return '';
    const d = new Date(inv.date + 'T00:00:00').toLocaleDateString('pt-BR', {
        day: 'numeric',
        month: 'short',
    });
    return inv.time ? `${d} às ${inv.time}` : d;
}

export default function InvitesPanel({ uid }: { uid: string }) {
    const [incoming, setIncoming] = useState<Invite[]>([]);
    const [declined, setDeclined] = useState<Invite[]>([]);
    const [error, setError] = useState('');

    useEffect(() => {
        const unsubs = [
            listenIncomingInvites(uid, setIncoming),
            listenDeclinedInvites(uid, setDeclined),
        ];
        return () => unsubs.forEach((u) => u());
    }, [uid]);

    async function run(action: () => Promise<unknown>) {
        setError('');
        try {
            await action();
        } catch {
            setError('Não foi possível concluir. A task pode ter sido apagada.');
        }
    }

    if (incoming.length === 0 && declined.length === 0) return null;

    return (
        <section className="space-y-2">
            <div className="flex items-center gap-2 px-1">
                <Bell size={18} className="text-petal-600" />
                <h2 className="text-lg font-bold">Avisos</h2>
            </div>

            {incoming.map((inv) => (
                <div key={inv.id} className="glass rounded-2xl p-3">
                    <p className="text-sm">
                        <span className="font-bold text-petal-600">@{inv.fromNick}</span> quer te
                        marcar em
                    </p>
                    <p className="font-semibold">{inv.title}</p>
                    {inv.date && <p className="text-xs text-leaf-600">{when(inv)}</p>}
                    <div className="mt-3 flex gap-2">
                        <button
                            onClick={() => run(() => acceptInvite(uid, inv))}
                            className="btn btn-primary h-9 flex-1 rounded-xl px-3 text-sm"
                        >
                            <Check size={16} />
                            Aceitar
                        </button>
                        <button
                            onClick={() => run(() => declineInvite(inv))}
                            className="btn btn-soft h-9 flex-1 rounded-xl px-3 text-sm"
                        >
                            <X size={16} />
                            Recusar
                        </button>
                    </div>
                </div>
            ))}

            {declined.map((inv) => (
                <div key={inv.id} className="glass rounded-2xl p-3">
                    <p className="text-sm">
                        <span className="font-bold text-petal-600">@{inv.toNick}</span> recusou
                    </p>
                    <p className="font-semibold">{inv.title}</p>
                    {inv.date && <p className="text-xs text-leaf-600">{when(inv)}</p>}
                    <div className="mt-3 flex flex-wrap gap-2">
                        <button
                            onClick={() => run(() => retryInvite(inv))}
                            className="btn btn-primary h-9 rounded-xl px-3 text-sm"
                        >
                            <RotateCcw size={15} />
                            Tentar novamente
                        </button>
                        <button
                            onClick={() => run(() => keepTaskSolo(inv))}
                            className="btn btn-soft h-9 rounded-xl px-3 text-sm"
                        >
                            <User size={15} />
                            Manter só pra mim
                        </button>
                        <button
                            onClick={() => run(() => cancelTask(inv))}
                            className="btn btn-soft h-9 rounded-xl px-3 text-sm"
                        >
                            <Trash2 size={15} />
                            Cancelar task
                        </button>
                    </div>
                </div>
            ))}

            {error && <p className="px-1 text-sm font-semibold text-petal-600">{error}</p>}
        </section>
    );
}
