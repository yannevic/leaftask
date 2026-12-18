import { useState } from 'react';
import {
    CalendarDays,
    CalendarOff,
    CalendarPlus,
    Check,
    Clock,
    Globe,
    Hourglass,
    Lock,
    Sun,
    Trash2,
    Users,
} from 'lucide-react';
import { removeTask, setTaskDate, setTaskPublic, toggleDone, type Task } from './tasks';
import Switch from './Switch';

function formatDate(d: string) {
    return new Date(d + 'T00:00:00').toLocaleDateString('pt-BR', {
        day: 'numeric',
        month: 'short',
    });
}

export default function TaskItem({
    task,
    today,
    meUid,
    names,
}: {
    task: Task;
    today: string;
    meUid: string;
    names: Record<string, string>;
}) {
    const [open, setOpen] = useState(false);
    const [confirmDel, setConfirmDel] = useState(false);
    const [picking, setPicking] = useState(false);
    const [pDate, setPDate] = useState(task.date ?? '');
    const [pTime, setPTime] = useState(task.time ?? '');

    const others = task.members.filter((u) => u !== meUid).map((u) => '@' + (names[u] ?? '?'));
    const overdue = !task.done && task.date !== null && task.date < today;
    const notifyBy = task.members.length > 1 ? meUid : undefined;

    function toggleOpen() {
        setOpen(!open);
        setConfirmDel(false);
        setPicking(false);
    }

    async function savePicked() {
        if (!pDate) return;
        await setTaskDate(task.id, pDate, pTime || null, notifyBy);
        setPicking(false);
    }

    return (
        <div className="glass rounded-2xl p-3">
            <div className="flex items-start gap-3">
                <button
                    aria-label={task.done ? 'Desmarcar' : 'Concluir'}
                    onClick={() => toggleDone(task)}
                    className={`mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border-2 transition ${
                        task.done
                            ? 'border-leaf-600 bg-leaf-600 text-white'
                            : 'border-leaf-400 bg-white/60 text-transparent'
                    }`}
                >
                    <Check size={16} strokeWidth={3} />
                </button>

                <button onClick={toggleOpen} className="min-w-0 flex-1 text-left">
                    <p
                        className={`wrap-break-word font-semibold ${
                            task.done ? 'text-leaf-600/60 line-through' : ''
                        }`}
                    >
                        {task.title}
                    </p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-leaf-600">
                        {task.date && (
                            <span
                                className={`inline-flex items-center gap-1 ${
                                    overdue ? 'font-bold text-petal-600' : ''
                                }`}
                            >
                                <CalendarDays size={13} />
                                {task.date === today ? 'Hoje' : formatDate(task.date)}
                                {overdue && ' (atrasada)'}
                            </span>
                        )}
                        {task.time && (
                            <span className="inline-flex items-center gap-1">
                                <Clock size={13} />
                                {task.time}
                            </span>
                        )}
                        {task.invitedNick && (
                            <span className="inline-flex items-center gap-1 text-bark-700">
                                <Hourglass size={13} />
                                aguardando @{task.invitedNick}
                            </span>
                        )}
                        {others.length > 0 && (
                            <span className="inline-flex items-center gap-1 text-petal-600">
                                <Users size={13} />
                                {others.join(', ')}
                            </span>
                        )}
                        {task.public && (
                            <span className="inline-flex items-center gap-1">
                                <Globe size={13} />
                                pública
                            </span>
                        )}
                    </div>
                </button>
            </div>

            {open && (
                <div className="mt-3 flex flex-wrap gap-2 border-t border-white/70 pt-3">
                    {!task.done && (
                        <button
                            onClick={() => setPicking(!picking)}
                            className="btn btn-soft h-9 rounded-xl px-3 text-sm"
                        >
                            <CalendarPlus size={15} />
                            {task.date ? 'Mudar data' : 'Escolher data'}
                        </button>
                    )}
                    {!task.done && task.date !== today && (
                        <button
                            onClick={() => setTaskDate(task.id, today, task.time, notifyBy)}
                            className="btn btn-soft h-9 rounded-xl px-3 text-sm"
                        >
                            <Sun size={15} />
                            Fazer hoje
                        </button>
                    )}
                    {!task.done && task.date && (
                        <button
                            onClick={() => setTaskDate(task.id, null, null, notifyBy)}
                            className="btn btn-soft h-9 rounded-xl px-3 text-sm"
                        >
                            <CalendarOff size={15} />
                            Sem data
                        </button>
                    )}
                    {task.ownerUid === meUid &&
                        (confirmDel ? (
                            <button
                                onClick={() => removeTask(task)}
                                className="btn btn-rose h-9 rounded-xl px-3 text-sm"
                            >
                                <Trash2 size={15} />
                                Confirmar
                            </button>
                        ) : (
                            <button
                                onClick={() => setConfirmDel(true)}
                                className="btn btn-soft h-9 rounded-xl px-3 text-sm"
                            >
                                <Trash2 size={15} />
                                Apagar
                            </button>
                        ))}
                    {task.ownerUid === meUid && (
                        <div className="flex w-full items-center justify-between gap-3 text-sm font-semibold text-leaf-600">
                            <span className="inline-flex items-center gap-1.5">
                                {task.public ? <Globe size={15} /> : <Lock size={15} />}
                                {task.public ? 'Pública' : 'Privada'}
                            </span>
                            <Switch
                                on={task.public === true}
                                onChange={(v) => setTaskPublic(task.id, v)}
                                label="Task pública"
                            />
                        </div>
                    )}
                    {picking && (
                        <div className="flex w-full items-center gap-2">
                            <input
                                type="date"
                                className="field pl-3"
                                value={pDate}
                                onChange={(e) => setPDate(e.target.value)}
                            />
                            <input
                                type="time"
                                className="field pl-3"
                                value={pTime}
                                onChange={(e) => setPTime(e.target.value)}
                            />
                            <button
                                aria-label="Salvar data"
                                onClick={savePicked}
                                disabled={!pDate}
                                className="btn btn-primary size-11 shrink-0 rounded-2xl"
                            >
                                <Check size={18} />
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
