import { useEffect, useState } from 'react';
import { AtSign, Check, Hourglass, Send, UserPlus, Users, X } from 'lucide-react';
import {
    acceptRequest,
    declineRequest,
    dismissRequest,
    listenFriends,
    listenIncoming,
    listenSent,
    sendFriendRequest,
    type Friend,
    type FriendRequest,
    type Me,
} from './friends';

const ERRORS: Record<string, string> = {
    invalid: 'Nick inválido. Use letras, números e _ (3 a 20 caracteres).',
    notfound: 'Nick não encontrado.',
    self: 'Esse é o seu próprio nick.',
    already: 'Vocês já são amigos.',
    pending: 'Você já enviou um pedido para essa pessoa.',
    theyrequested: 'Essa pessoa já te enviou um pedido. Aceite na lista abaixo.',
};

function Avatar({ nick }: { nick: string }) {
    return (
        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-petal-200 to-petal-400 font-bold uppercase text-white">
            {nick.charAt(0)}
        </div>
    );
}

export default function FriendsPanel({ me }: { me: Me }) {
    const [input, setInput] = useState('');
    const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
    const [incoming, setIncoming] = useState<FriendRequest[]>([]);
    const [sent, setSent] = useState<FriendRequest[]>([]);
    const [friends, setFriends] = useState<Friend[]>([]);

    useEffect(() => {
        const unsubs = [
            listenIncoming(me.uid, setIncoming),
            listenSent(me.uid, setSent),
            listenFriends(me.uid, setFriends),
        ];
        return () => unsubs.forEach((u) => u());
    }, [me.uid]);

    async function handleSend() {
        if (!input.trim()) return;
        setMsg(null);
        try {
            await sendFriendRequest(me, input);
            setInput('');
            setMsg({ ok: true, text: 'Pedido enviado!' });
        } catch (e) {
            const code = e instanceof Error ? e.message : '';
            setMsg({
                ok: false,
                text: ERRORS[code] ?? 'Não foi possível enviar. Tente de novo.',
            });
        }
    }

    return (
        <div className="space-y-6">
            <section className="glass rounded-3xl p-4">
                <h2 className="mb-3 flex items-center gap-2 text-lg font-bold">
                    <UserPlus size={18} className="text-leaf-600" />
                    Adicionar pessoa
                </h2>
                <div className="flex gap-2">
                    <div className="relative flex-1">
                        <AtSign
                            size={18}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-leaf-400"
                        />
                        <input
                            className="field pl-10"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                            placeholder="nick do amigo"
                            autoCapitalize="none"
                            autoCorrect="off"
                        />
                    </div>
                    <button
                        aria-label="Enviar pedido"
                        onClick={handleSend}
                        className="btn btn-primary size-11 shrink-0 rounded-2xl"
                    >
                        <Send size={18} />
                    </button>
                </div>
                {msg && (
                    <p
                        className={`mt-2 text-sm font-semibold ${
                            msg.ok ? 'text-leaf-600' : 'text-petal-600'
                        }`}
                    >
                        {msg.text}
                    </p>
                )}
            </section>

            {incoming.length > 0 && (
                <section className="space-y-2">
                    <h2 className="px-1 text-lg font-bold">Pedidos recebidos</h2>
                    {incoming.map((r) => (
                        <div key={r.id} className="glass flex items-center gap-3 rounded-2xl p-3">
                            <Avatar nick={r.fromNick} />
                            <p className="min-w-0 flex-1 text-sm">
                                <span className="font-bold text-petal-600">@{r.fromNick}</span> quer
                                ser seu amigo
                            </p>
                            <button
                                aria-label="Aceitar"
                                onClick={() => acceptRequest(me, r)}
                                className="btn btn-primary size-10 rounded-full"
                            >
                                <Check size={18} />
                            </button>
                            <button
                                aria-label="Recusar"
                                onClick={() => declineRequest(r)}
                                className="btn btn-soft size-10 rounded-full"
                            >
                                <X size={18} />
                            </button>
                        </div>
                    ))}
                </section>
            )}

            {sent.length > 0 && (
                <section className="space-y-2">
                    <h2 className="px-1 text-lg font-bold">Pedidos enviados</h2>
                    {sent.map((r) => (
                        <div key={r.id} className="glass flex items-center gap-3 rounded-2xl p-3">
                            <Avatar nick={r.toNick} />
                            {r.status === 'pending' ? (
                                <p className="flex min-w-0 flex-1 items-center gap-1.5 text-sm text-leaf-600">
                                    <Hourglass size={15} />
                                    Aguardando @{r.toNick}
                                </p>
                            ) : (
                                <>
                                    <p className="min-w-0 flex-1 text-sm">
                                        <span className="font-bold text-petal-600">
                                            @{r.toNick}
                                        </span>{' '}
                                        recusou o pedido
                                    </p>
                                    <button
                                        aria-label="Dispensar aviso"
                                        onClick={() => dismissRequest(r)}
                                        className="btn btn-soft size-10 rounded-full"
                                    >
                                        <Check size={18} />
                                    </button>
                                </>
                            )}
                        </div>
                    ))}
                </section>
            )}

            <section className="space-y-2">
                <h2 className="flex items-center gap-2 px-1 text-lg font-bold">
                    <Users size={18} className="text-leaf-600" />
                    Amigos
                    <span className="rounded-full bg-white/60 px-2 text-xs font-semibold text-leaf-600">
                        {friends.length}
                    </span>
                </h2>
                {friends.length === 0 ? (
                    <p className="glass rounded-2xl px-4 py-3 text-sm text-leaf-600">
                        Nenhum amigo ainda. Envie um pedido usando o nick de alguém.
                    </p>
                ) : (
                    friends.map((f) => (
                        <div key={f.uid} className="glass flex items-center gap-3 rounded-2xl p-3">
                            <Avatar nick={f.nick} />
                            <p className="font-semibold">@{f.nick}</p>
                        </div>
                    ))
                )}
            </section>
        </div>
    );
}
