import {
    collection,
    doc,
    getDoc,
    onSnapshot,
    query,
    serverTimestamp,
    updateDoc,
    where,
    writeBatch,
} from 'firebase/firestore';
import { db } from './firebase';
import { NICK_REGEX, normalizeNick } from './nick';
import type { Me } from './friends';

export type Task = {
    id: string;
    title: string;
    date: string | null;
    time: string | null;
    done: boolean;
    ownerUid: string;
    members: string[];
    invitedUid?: string | null;
    invitedNick?: string | null;
    public?: boolean;
};

export function todayStr() {
    const d = new Date();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${m}-${day}`;
}

export async function addTask(
    me: Me,
    data: { title: string; date: string | null; time: string | null; isPublic?: boolean },
    rawNick: string
) {
    const title = data.title.trim();
    const date = data.date;
    const time = date ? data.time : null;

    let invitedUid: string | null = null;
    let invitedNick: string | null = null;

    const nick = normalizeNick(rawNick);
    if (nick) {
        if (!NICK_REGEX.test(nick)) throw new Error('invalid');
        const nickSnap = await getDoc(doc(db, 'nicks', nick));
        if (!nickSnap.exists()) throw new Error('notfound');
        const uid = nickSnap.data().uid as string;
        if (uid === me.uid) throw new Error('self');
        const friendSnap = await getDoc(doc(db, 'users', me.uid, 'friends', uid));
        if (!friendSnap.exists()) throw new Error('notfriend');
        invitedUid = uid;
        invitedNick = nick;
    }

    const taskRef = doc(collection(db, 'tasks'));
    const batch = writeBatch(db);

    batch.set(taskRef, {
        title,
        date,
        time,
        done: false,
        ownerUid: me.uid,
        members: [me.uid],
        invitedUid,
        invitedNick,
        public: data.isPublic ?? false,
        createdAt: serverTimestamp(),
    });

    if (invitedUid && invitedNick) {
        batch.set(doc(db, 'invites', taskRef.id), {
            taskId: taskRef.id,
            fromUid: me.uid,
            fromNick: me.nick,
            toUid: invitedUid,
            toNick: invitedNick,
            title,
            date,
            time,
            status: 'pending',
            createdAt: serverTimestamp(),
        });
    }

    await batch.commit();
}

export function toggleDone(task: Task) {
    return updateDoc(doc(db, 'tasks', task.id), { done: !task.done });
}

export function setTaskDate(
    id: string,
    date: string | null,
    time: string | null,
    notifyBy?: string
) {
    const finalTime = date ? time : null;
    return updateDoc(doc(db, 'tasks', id), {
        date,
        time: finalTime,
        reminded: {},
        ...(notifyBy
            ? { dateChange: { by: notifyBy, date, time: finalTime, at: Date.now() } }
            : {}),
    });
}

export async function removeTask(task: Task) {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'tasks', task.id));
    if (task.invitedUid) batch.delete(doc(db, 'invites', task.id));
    await batch.commit();
}

export function listenTasks(uid: string, cb: (list: Task[]) => void) {
    const q = query(collection(db, 'tasks'), where('members', 'array-contains', uid));
    return onSnapshot(q, (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Task)));
}

export function setTaskPublic(id: string, isPublic: boolean) {
    return updateDoc(doc(db, 'tasks', id), { public: isPublic });
}

export function listenFriendPublicTasks(friendUid: string, cb: (list: Task[]) => void) {
    const q = query(
        collection(db, 'tasks'),
        where('ownerUid', '==', friendUid),
        where('public', '==', true)
    );
    return onSnapshot(
        q,
        (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Task)),
        () => cb([])
    );
}
