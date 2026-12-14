import { useEffect, useState, type ReactNode } from 'react';
import { CalendarClock, CheckCheck, Sprout, Sun, type LucideIcon } from 'lucide-react';
import { listenFriends, type Friend, type Me } from './friends';
import { listenTasks, todayStr, type Task } from './tasks';
import TaskItem from './TaskItem';

function byDateTime(a: Task, b: Task) {
    const ka = `${a.date ?? ''} ${a.time ?? '99:99'}`;
    const kb = `${b.date ?? ''} ${b.time ?? '99:99'}`;
    return ka.localeCompare(kb);
}

function Section({
    title,
    Icon,
    count,
    empty,
    children,
}: {
    title: string;
    Icon: LucideIcon;
    count: number;
    empty: string;
    children: ReactNode;
}) {
    return (
        <section>
            <div className="mb-2 flex items-center gap-2 px-1">
                <Icon size={18} className="text-leaf-600" />
                <h2 className="text-lg font-bold">{title}</h2>
                <span className="rounded-full bg-white/60 px-2 text-xs font-semibold text-leaf-600">
                    {count}
                </span>
            </div>
            <div className="space-y-2">
                {count === 0 ? (
                    <p className="glass rounded-2xl px-4 py-3 text-sm text-leaf-600">{empty}</p>
                ) : (
                    children
                )}
            </div>
        </section>
    );
}

export default function TaskList({ me }: { me: Me }) {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [friends, setFriends] = useState<Friend[]>([]);

    useEffect(() => {
        const unsubs = [listenTasks(me.uid, setTasks), listenFriends(me.uid, setFriends)];
        return () => unsubs.forEach((u) => u());
    }, [me.uid]);

    const names: Record<string, string> = {};
    friends.forEach((f) => {
        names[f.uid] = f.nick;
    });

    const today = todayStr();
    const pending = tasks.filter((t) => !t.done);
    const hoje = pending.filter((t) => t.date && t.date <= today).sort(byDateTime);
    const proximas = pending.filter((t) => t.date && t.date > today).sort(byDateTime);
    const algumDia = pending.filter((t) => !t.date);
    const feitas = tasks.filter((t) => t.done);

    const item = (t: Task) => (
        <TaskItem key={t.id} task={t} today={today} meUid={me.uid} names={names} />
    );

    return (
        <div className="space-y-6">
            <Section title="Hoje" Icon={Sun} count={hoje.length} empty="Nada para hoje. Que calma!">
                {hoje.map(item)}
            </Section>

            <Section
                title="Próximas"
                Icon={CalendarClock}
                count={proximas.length}
                empty="Nenhuma task marcada para os próximos dias."
            >
                {proximas.map(item)}
            </Section>

            <Section
                title="Algum dia"
                Icon={Sprout}
                count={algumDia.length}
                empty="Nenhuma task sem data."
            >
                {algumDia.map(item)}
            </Section>

            {feitas.length > 0 && (
                <Section title="Concluídas" Icon={CheckCheck} count={feitas.length} empty="">
                    {feitas.map(item)}
                </Section>
            )}
        </div>
    );
}
