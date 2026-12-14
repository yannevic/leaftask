import { useEffect, useState, type ReactNode } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import {
    AtSign,
    CalendarDays,
    Check,
    Leaf,
    ListChecks,
    LogIn,
    LogOut,
    Plus,
    Users,
    type LucideIcon,
} from 'lucide-react';
import { auth, db, googleProvider } from './firebase';
import { claimNick, normalizeNick, NICK_REGEX } from './nick';
import InvitesPanel from './InvitesPanel';
import TaskList from './TaskList';
import Calendar from './Calendar';
import FriendsPanel from './FriendsPanel';
import AddTaskSheet from './AddTaskSheet';
import NotifyBanner from './NotifyBanner';
import InstallButton from './InstallButton';

type Tab = 'tasks' | 'calendar' | 'friends';

const TABS: { id: Tab; label: string; Icon: LucideIcon }[] = [
    { id: 'tasks', label: 'Tasks', Icon: ListChecks },
    { id: 'calendar', label: 'Calendário', Icon: CalendarDays },
    { id: 'friends', label: 'Amigos', Icon: Users },
];

function CenterCard({ children }: { children: ReactNode }) {
    return (
        <div className="flex min-h-dvh items-center justify-center p-6">
            <div className="glass-strong w-full max-w-sm rounded-4xl p-7 text-center">
                {children}
            </div>
        </div>
    );
}

function Logo() {
    return (
        <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-3xl bg-linear-to-br from-leaf-600 to-leaf-400 text-white shadow-lg">
            <Leaf size={32} />
        </div>
    );
}

export default function App() {
    const [user, setUser] = useState<User | null>(null);
    const [nick, setNick] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [input, setInput] = useState('');
    const [confirming, setConfirming] = useState(false);
    const [error, setError] = useState('');
    const [tab, setTab] = useState<Tab>('tasks');
    const [adding, setAdding] = useState(false);

    useEffect(() => {
        return onAuthStateChanged(auth, async (u) => {
            setUser(u);
            if (u) {
                const snap = await getDoc(doc(db, 'users', u.uid));
                setNick(snap.exists() ? snap.data().nick : null);
            } else {
                setNick(null);
            }
            setLoading(false);
        });
    }, []);

    function handleContinue() {
        const n = normalizeNick(input);
        if (!NICK_REGEX.test(n)) {
            setError('Use de 3 a 20 caracteres: letras, números e _ (sem espaço ou acento).');
            return;
        }
        setError('');
        setConfirming(true);
    }

    async function handleConfirm() {
        if (!user) return;
        try {
            const n = await claimNick(user.uid, input);
            setNick(n);
        } catch (e) {
            setError(
                e instanceof Error && e.message === 'taken'
                    ? 'Esse nick já está em uso. Escolha outro.'
                    : 'Não foi possível salvar. Tente de novo.'
            );
        }
        setConfirming(false);
    }

    if (loading) {
        return (
            <div className="flex min-h-dvh items-center justify-center text-leaf-600">
                <Leaf size={40} className="animate-pulse" />
            </div>
        );
    }

    if (!user) {
        return (
            <CenterCard>
                <Logo />
                <h1 className="text-3xl font-bold">LeafTask</h1>
                <p className="mb-6 mt-1 text-leaf-600">Suas tarefas, do jeitinho mais simples.</p>
                <button
                    onClick={() => signInWithPopup(auth, googleProvider)}
                    className="btn btn-primary h-12 w-full rounded-2xl px-4"
                >
                    <LogIn size={18} />
                    Entrar com Google
                </button>
            </CenterCard>
        );
    }

    if (!nick) {
        return (
            <CenterCard>
                <Logo />
                <h1 className="text-2xl font-bold">Escolha seu nick</h1>
                <p className="mt-1 text-sm text-leaf-600">
                    Ele é único e não poderá ser mudado depois.
                </p>

                {!confirming ? (
                    <div className="mt-5 space-y-3">
                        <div className="relative">
                            <AtSign
                                size={18}
                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-leaf-400"
                            />
                            <input
                                className="field pl-10"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="seunick"
                                autoCapitalize="none"
                                autoCorrect="off"
                            />
                        </div>
                        <button
                            onClick={handleContinue}
                            className="btn btn-primary h-12 w-full rounded-2xl px-4"
                        >
                            Continuar
                        </button>
                    </div>
                ) : (
                    <div className="mt-5 space-y-3">
                        <p className="text-3xl font-bold text-petal-600">@{normalizeNick(input)}</p>
                        <p className="text-sm text-leaf-600">
                            Esse será o seu nick para sempre. Confirmar?
                        </p>
                        <button
                            onClick={handleConfirm}
                            className="btn btn-primary h-12 w-full rounded-2xl px-4"
                        >
                            <Check size={18} />
                            Sim, confirmar
                        </button>
                        <button
                            onClick={() => setConfirming(false)}
                            className="btn btn-soft h-12 w-full rounded-2xl px-4"
                        >
                            Voltar
                        </button>
                    </div>
                )}

                {error && <p className="mt-3 text-sm font-semibold text-petal-600">{error}</p>}

                <button
                    onClick={() => signOut(auth)}
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-leaf-600"
                >
                    <LogOut size={15} />
                    Sair
                </button>
            </CenterCard>
        );
    }

    const me = { uid: user.uid, nick };

    return (
        <div className="min-h-dvh">
            <header className="glass-strong sticky top-0 z-30 flex items-center gap-3 rounded-b-3xl px-4 pb-3 pt-[calc(env(safe-area-inset-top)+0.75rem)]">
                <div className="flex size-9 items-center justify-center rounded-xl bg-linear-to-br from-leaf-600 to-leaf-400 text-white">
                    <Leaf size={20} />
                </div>
                <h1 className="text-xl font-bold">LeafTask</h1>
                <span className="ml-auto rounded-full bg-petal-200/70 px-3 py-1 text-sm font-semibold text-petal-600">
                    @{nick}
                </span>
                <button
                    aria-label="Sair"
                    onClick={() => signOut(auth)}
                    className="btn btn-soft size-10 rounded-full"
                >
                    <LogOut size={18} />
                </button>
            </header>

            <main className="mx-auto max-w-lg space-y-5 px-4 pb-44 pt-4">
                <InstallButton />
                <NotifyBanner uid={me.uid} />
                <InvitesPanel uid={me.uid} />
                {tab === 'tasks' && <TaskList me={me} />}
                {tab === 'calendar' && <Calendar me={me} />}
                {tab === 'friends' && <FriendsPanel me={me} />}
            </main>

            <button
                aria-label="Nova task"
                onClick={() => setAdding(true)}
                className="btn btn-rose fixed bottom-[calc(env(safe-area-inset-bottom)+6rem)] right-5 z-30 size-14 rounded-full"
            >
                <Plus size={28} />
            </button>

            <nav className="glass-strong fixed inset-x-3 bottom-3 z-30 mx-auto flex max-w-lg items-center justify-around rounded-[1.75rem] p-1.5 pb-[calc(env(safe-area-inset-bottom)+0.375rem)]">
                {TABS.map(({ id, label, Icon }) => (
                    <button
                        key={id}
                        onClick={() => setTab(id)}
                        className={`flex flex-1 flex-col items-center gap-0.5 rounded-2xl py-2 text-xs font-semibold transition ${
                            tab === id ? 'bg-leaf-600 text-white shadow-md' : 'text-leaf-600'
                        }`}
                    >
                        <Icon size={20} />
                        {label}
                    </button>
                ))}
            </nav>

            <AddTaskSheet me={me} open={adding} onClose={() => setAdding(false)} />
        </div>
    );
}
