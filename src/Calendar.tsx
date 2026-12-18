import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Clock, Globe } from 'lucide-react';
import { listenFriends, type Friend, type Me } from './friends';
import { listenFriendPublicTasks, listenTasks, todayStr, type Task } from './tasks';
import TaskItem from './TaskItem';

const WEEKDAYS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

function pad(n: number) {
    return String(n).padStart(2, '0');
}

function dateStr(y: number, m: number, d: number) {
    return `${y}-${pad(m + 1)}-${pad(d)}`;
}

export default function Calendar({ me }: { me: Me }) {
    const now = new Date();
    const [year, setYear] = useState(now.getFullYear());
    const [month, setMonth] = useState(now.getMonth());
    const [selected, setSelected] = useState(todayStr());
    const [tasks, setTasks] = useState<Task[]>([]);
    const [friends, setFriends] = useState<Friend[]>([]);
    const [friendTasks, setFriendTasks] = useState<Record<string, Task[]>>({});

    useEffect(() => {
        const unsubs = [listenTasks(me.uid, setTasks), listenFriends(me.uid, setFriends)];
        return () => unsubs.forEach((u) => u());
    }, [me.uid]);

    const friendsKey = friends
        .map((f) => f.uid)
        .sort()
        .join(',');

    useEffect(() => {
        const uids = friendsKey ? friendsKey.split(',') : [];
        const unsubs = uids.map((uid) =>
            listenFriendPublicTasks(uid, (list) =>
                setFriendTasks((prev) => ({ ...prev, [uid]: list }))
            )
        );
        return () => unsubs.forEach((u) => u());
    }, [friendsKey]);

    const names: Record<string, string> = {};
    friends.forEach((f) => {
        names[f.uid] = f.nick;
    });

    const myIds = new Set(tasks.map((t) => t.id));
    const friendList: Task[] = Object.values(friendTasks)
        .flat()
        .filter((t) => !myIds.has(t.id));

    function changeMonth(delta: number) {
        const d = new Date(year, month + delta, 1);
        setYear(d.getFullYear());
        setMonth(d.getMonth());
    }

    function goToday() {
        const d = new Date();
        setYear(d.getFullYear());
        setMonth(d.getMonth());
        setSelected(todayStr());
    }

    const today = todayStr();
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: (number | null)[] = [
        ...Array<null>(firstWeekday).fill(null),
        ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
    ];

    const pendingByDate: Record<string, number> = {};
    const doneByDate: Record<string, number> = {};
    tasks.forEach((t) => {
        if (!t.date) return;
        if (t.done) doneByDate[t.date] = (doneByDate[t.date] ?? 0) + 1;
        else pendingByDate[t.date] = (pendingByDate[t.date] ?? 0) + 1;
    });

    const friendByDate: Record<string, number> = {};
    friendList.forEach((t) => {
        if (t.date && !t.done) friendByDate[t.date] = (friendByDate[t.date] ?? 0) + 1;
    });

    const dayTasks = tasks
        .filter((t) => t.date === selected)
        .sort((a, b) => (a.time ?? '99:99').localeCompare(b.time ?? '99:99'));

    const dayFriendTasks = friendList
        .filter((t) => t.date === selected)
        .sort((a, b) => (a.time ?? '99:99').localeCompare(b.time ?? '99:99'));

    const monthTitle = new Date(year, month, 1).toLocaleDateString('pt-BR', {
        month: 'long',
        year: 'numeric',
    });

    const selectedTitle = new Date(selected + 'T00:00:00').toLocaleDateString('pt-BR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
    });

    return (
        <div className="space-y-5">
            <div className="glass rounded-3xl p-4">
                <div className="mb-3 flex items-center justify-between">
                    <button
                        aria-label="Mês anterior"
                        onClick={() => changeMonth(-1)}
                        className="btn btn-soft size-10 rounded-full"
                    >
                        <ChevronLeft size={20} />
                    </button>
                    <div className="text-center">
                        <h2 className="text-lg font-bold first-letter:uppercase">{monthTitle}</h2>
                        <button onClick={goToday} className="text-xs font-semibold text-petal-600">
                            Ir para hoje
                        </button>
                    </div>
                    <button
                        aria-label="Próximo mês"
                        onClick={() => changeMonth(1)}
                        className="btn btn-soft size-10 rounded-full"
                    >
                        <ChevronRight size={20} />
                    </button>
                </div>

                <div className="grid grid-cols-7 gap-1">
                    {WEEKDAYS.map((w, i) => (
                        <div
                            key={i}
                            className="py-1 text-center text-xs font-semibold text-leaf-600"
                        >
                            {w}
                        </div>
                    ))}

                    {cells.map((day, i) => {
                        if (day === null) return <div key={i} />;
                        const ds = dateStr(year, month, day);
                        const isSelected = ds === selected;
                        const isToday = ds === today;
                        const hasPending = (pendingByDate[ds] ?? 0) > 0;
                        const hasDone = (doneByDate[ds] ?? 0) > 0;
                        const hasFriend = (friendByDate[ds] ?? 0) > 0;

                        let style = 'text-leaf-800';
                        if (isSelected) style = 'bg-leaf-600 text-white shadow-md';
                        else if (isToday) style = 'bg-petal-200/80 text-petal-600';

                        return (
                            <button
                                key={i}
                                onClick={() => setSelected(ds)}
                                className={`relative flex aspect-square items-center justify-center rounded-2xl text-sm font-semibold transition ${style}`}
                            >
                                {day}
                                {(hasPending || hasDone || hasFriend) && (
                                    <span className="absolute bottom-1.5 flex gap-0.5">
                                        {hasPending && (
                                            <span
                                                className={`size-1.5 rounded-full ${
                                                    isSelected ? 'bg-white' : 'bg-petal-600'
                                                }`}
                                            />
                                        )}
                                        {hasDone && (
                                            <span
                                                className={`size-1.5 rounded-full ${
                                                    isSelected ? 'bg-white/60' : 'bg-leaf-400'
                                                }`}
                                            />
                                        )}
                                        {hasFriend && (
                                            <span
                                                className={`size-1.5 rounded-full ${
                                                    isSelected ? 'bg-bark-100' : 'bg-wood-400'
                                                }`}
                                            />
                                        )}
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-leaf-600">
                    <span className="inline-flex items-center gap-1.5">
                        <span className="size-1.5 rounded-full bg-petal-600" />
                        Pendente
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                        <span className="size-1.5 rounded-full bg-leaf-400" />
                        Concluída
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                        <span className="size-1.5 rounded-full bg-wood-400" />
                        Amigos
                    </span>
                </div>
            </div>

            <section>
                <h3 className="mb-2 px-1 text-lg font-bold first-letter:uppercase">
                    {selectedTitle}
                </h3>
                <div className="space-y-2">
                    {dayTasks.length === 0 ? (
                        <p className="glass rounded-2xl px-4 py-3 text-sm text-leaf-600">
                            Nenhuma task neste dia.
                        </p>
                    ) : (
                        dayTasks.map((t) => (
                            <TaskItem
                                key={t.id}
                                task={t}
                                today={today}
                                meUid={me.uid}
                                names={names}
                            />
                        ))
                    )}
                </div>
            </section>

            {dayFriendTasks.length > 0 && (
                <section>
                    <h3 className="mb-2 flex items-center gap-1.5 px-1 text-base font-bold text-bark-700">
                        <Globe size={16} />
                        Tasks públicas dos amigos
                    </h3>
                    <div className="space-y-2">
                        {dayFriendTasks.map((t) => (
                            <div
                                key={t.id}
                                className="glass rounded-2xl border-l-4 border-wood-400 p-3"
                            >
                                <p
                                    className={`wrap-break-word font-semibold ${
                                        t.done ? 'text-leaf-600/60 line-through' : ''
                                    }`}
                                >
                                    {t.title}
                                </p>
                                <div className="mt-0.5 flex flex-wrap items-center gap-x-3 text-xs text-bark-700">
                                    <span className="font-semibold">
                                        @{names[t.ownerUid] ?? '?'}
                                    </span>
                                    {t.time && (
                                        <span className="inline-flex items-center gap-1">
                                            <Clock size={13} />
                                            {t.time}
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
}
