import { useEffect, useState } from 'react';
import { Check, Globe, Lock, Users, X } from 'lucide-react';
import Switch from './Switch';
import { listenFriends, type Friend, type Me } from './friends';
import { addTask, todayStr } from './tasks';

const ERRORS: Record<string, string> = {
    invalid: 'Nick inválido.',
    notfound: 'Nick não encontrado.',
    self: 'Você não pode se marcar.',
    notfriend: 'Essa pessoa ainda não é sua amiga.',
};

function pad(n: number) {
    return String(n).padStart(2, '0');
}

function offsetDate(days: number) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export default function AddTaskSheet({
    me,
    open,
    onClose,
}: {
    me: Me;
    open: boolean;
    onClose: () => void;
}) {
    const [friends, setFriends] = useState<Friend[]>([]);
    const [title, setTitle] = useState('');
    const [date, setDate] = useState('');
    const [time, setTime] = useState('');
    const [tag, setTag] = useState('');
    const [isPublic, setIsPublic] = useState(false);
    const [msg, setMsg] = useState('');
    const [saving, setSaving] = useState(false);

    useEffect(() => listenFriends(me.uid, setFriends), [me.uid]);

    if (!open) return null;

    const today = todayStr();
    const tomorrow = offsetDate(1);

    async function handleSave() {
        if (!title.trim() || saving) return;
        setSaving(true);
        setMsg('');
        try {
            await addTask(
                me,
                { title, date: date || null, time: date && time ? time : null, isPublic },
                tag
            );
            setTitle('');
            setDate('');
            setTime('');
            setTag('');
            setIsPublic(false);
            onClose();
        } catch (e) {
            const code = e instanceof Error ? e.message : '';
            setMsg(ERRORS[code] ?? 'Não foi possível salvar. Tente de novo.');
        }
        setSaving(false);
    }

    const chipClass = (on: boolean) => `chip ${on ? 'chip-on' : 'chip-off'}`;

    return (
        <>
            <div
                onClick={onClose}
                className="fixed inset-0 z-40 animate-fade bg-leaf-950/30 backdrop-blur-sm"
            />
            <div className="glass-strong fixed inset-x-0 bottom-0 z-50 mx-auto max-w-lg animate-sheet rounded-t-4xl p-5 pb-[calc(env(safe-area-inset-bottom)+1.25rem)]">
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-xl font-bold">Nova task</h2>
                    <button
                        aria-label="Fechar"
                        onClick={onClose}
                        className="btn btn-soft size-9 rounded-full"
                    >
                        <X size={18} />
                    </button>
                </div>

                <input
                    autoFocus
                    className="field pl-4"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSave()}
                    placeholder="O que você precisa fazer?"
                    maxLength={200}
                />

                <div className="mt-4 flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={() => setDate('')}
                        className={chipClass(date === '')}
                    >
                        Sem data
                    </button>
                    <button
                        type="button"
                        onClick={() => setDate(today)}
                        className={chipClass(date === today)}
                    >
                        Hoje
                    </button>
                    <button
                        type="button"
                        onClick={() => setDate(tomorrow)}
                        className={chipClass(date === tomorrow)}
                    >
                        Amanhã
                    </button>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2">
                    <input
                        type="date"
                        className="field pl-3"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                    />
                    {date ? (
                        <input
                            type="time"
                            className="field pl-3"
                            value={time}
                            onChange={(e) => setTime(e.target.value)}
                        />
                    ) : (
                        <div />
                    )}
                </div>

                {friends.length > 0 && (
                    <div className="mt-4">
                        <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-leaf-600">
                            <Users size={15} />
                            Marcar amigo
                        </p>
                        <div className="flex flex-wrap gap-2">
                            {friends.map((f) => (
                                <button
                                    key={f.uid}
                                    type="button"
                                    onClick={() => setTag(tag === f.nick ? '' : f.nick)}
                                    className={chipClass(tag === f.nick)}
                                >
                                    @{f.nick}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
                <div className="mt-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-sm font-semibold text-leaf-600">
                        {isPublic ? <Globe size={16} /> : <Lock size={16} />}
                        {isPublic ? 'Pública: amigos veem no calendário' : 'Privada: só você vê'}
                    </div>
                    <Switch on={isPublic} onChange={setIsPublic} label="Task pública" />
                </div>
                {msg && <p className="mt-3 text-sm font-semibold text-petal-600">{msg}</p>}

                <button
                    onClick={handleSave}
                    disabled={!title.trim() || saving}
                    className="btn btn-primary mt-5 h-12 w-full rounded-2xl px-4"
                >
                    <Check size={18} />
                    Salvar
                </button>
            </div>
        </>
    );
}
