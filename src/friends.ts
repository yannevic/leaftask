import {
    collection,
    deleteDoc,
    doc,
    getDoc,
    onSnapshot,
    query,
    serverTimestamp,
    setDoc,
    updateDoc,
    where,
    writeBatch,
} from 'firebase/firestore';
import { db } from './firebase';
import { NICK_REGEX, normalizeNick } from './nick';

export type Me = { uid: string; nick: string };

export type FriendRequest = {
    id: string;
    fromUid: string;
    toUid: string;
    fromNick: string;
    toNick: string;
    status: 'pending' | 'accepted' | 'declined';
};

export type Friend = { uid: string; nick: string };

export async function sendFriendRequest(me: Me, rawNick: string) {
    const nick = normalizeNick(rawNick);
    if (!NICK_REGEX.test(nick)) throw new Error('invalid');

    const nickSnap = await getDoc(doc(db, 'nicks', nick));
    if (!nickSnap.exists()) throw new Error('notfound');

    const toUid: string = nickSnap.data().uid;
    if (toUid === me.uid) throw new Error('self');

    const friendSnap = await getDoc(doc(db, 'users', me.uid, 'friends', toUid));
    if (friendSnap.exists()) throw new Error('already');

    const reverse = await getDoc(doc(db, 'friendRequests', `${toUid}_${me.uid}`));
    if (reverse.exists() && reverse.data().status === 'pending') {
        throw new Error('theyrequested');
    }

    const ref = doc(db, 'friendRequests', `${me.uid}_${toUid}`);
    const existing = await getDoc(ref);
    if (existing.exists()) {
        if (existing.data().status === 'pending') throw new Error('pending');
        await deleteDoc(ref);
    }

    await setDoc(ref, {
        fromUid: me.uid,
        toUid,
        fromNick: me.nick,
        toNick: nick,
        status: 'pending',
        createdAt: serverTimestamp(),
    });
}

export async function acceptRequest(me: Me, req: FriendRequest) {
    const batch = writeBatch(db);
    batch.update(doc(db, 'friendRequests', req.id), { status: 'accepted' });
    batch.set(doc(db, 'users', me.uid, 'friends', req.fromUid), {
        nick: req.fromNick,
        since: serverTimestamp(),
    });
    batch.set(doc(db, 'users', req.fromUid, 'friends', me.uid), {
        nick: me.nick,
        since: serverTimestamp(),
    });
    await batch.commit();
}

export function declineRequest(req: FriendRequest) {
    return updateDoc(doc(db, 'friendRequests', req.id), { status: 'declined' });
}

export function dismissRequest(req: FriendRequest) {
    return deleteDoc(doc(db, 'friendRequests', req.id));
}

export function listenIncoming(uid: string, cb: (list: FriendRequest[]) => void) {
    const q = query(
        collection(db, 'friendRequests'),
        where('toUid', '==', uid),
        where('status', '==', 'pending')
    );
    return onSnapshot(q, (snap) =>
        cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as FriendRequest))
    );
}

export function listenSent(uid: string, cb: (list: FriendRequest[]) => void) {
    const q = query(collection(db, 'friendRequests'), where('fromUid', '==', uid));
    return onSnapshot(q, (snap) =>
        cb(
            snap.docs
                .map((d) => ({ id: d.id, ...d.data() }) as FriendRequest)
                .filter((r) => r.status !== 'accepted')
        )
    );
}

export function listenFriends(uid: string, cb: (list: Friend[]) => void) {
    return onSnapshot(collection(db, 'users', uid, 'friends'), (snap) =>
        cb(snap.docs.map((d) => ({ uid: d.id, nick: d.data().nick }) as Friend))
    );
}
