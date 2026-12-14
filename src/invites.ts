import {
    arrayUnion,
    collection,
    doc,
    onSnapshot,
    query,
    updateDoc,
    where,
    writeBatch,
} from 'firebase/firestore';
import { db } from './firebase';

export type Invite = {
    id: string;
    taskId: string;
    fromUid: string;
    fromNick: string;
    toUid: string;
    toNick: string;
    title: string;
    date: string | null;
    time: string | null;
    status: 'pending' | 'accepted' | 'declined';
};

export function listenIncomingInvites(uid: string, cb: (list: Invite[]) => void) {
    const q = query(
        collection(db, 'invites'),
        where('toUid', '==', uid),
        where('status', '==', 'pending')
    );
    return onSnapshot(q, (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Invite)));
}

export function listenDeclinedInvites(uid: string, cb: (list: Invite[]) => void) {
    const q = query(
        collection(db, 'invites'),
        where('fromUid', '==', uid),
        where('status', '==', 'declined')
    );
    return onSnapshot(q, (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Invite)));
}

export async function acceptInvite(uid: string, inv: Invite) {
    const batch = writeBatch(db);
    batch.update(doc(db, 'invites', inv.id), { status: 'accepted' });
    batch.update(doc(db, 'tasks', inv.taskId), {
        members: arrayUnion(uid),
        invitedUid: null,
        invitedNick: null,
    });
    await batch.commit();
}

export function declineInvite(inv: Invite) {
    return updateDoc(doc(db, 'invites', inv.id), { status: 'declined' });
}

export function retryInvite(inv: Invite) {
    return updateDoc(doc(db, 'invites', inv.id), { status: 'pending' });
}

export async function keepTaskSolo(inv: Invite) {
    const batch = writeBatch(db);
    batch.update(doc(db, 'tasks', inv.taskId), {
        invitedUid: null,
        invitedNick: null,
    });
    batch.delete(doc(db, 'invites', inv.id));
    await batch.commit();
}

export async function cancelTask(inv: Invite) {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'tasks', inv.taskId));
    batch.delete(doc(db, 'invites', inv.id));
    await batch.commit();
}
