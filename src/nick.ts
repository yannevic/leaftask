import { doc, runTransaction, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';

export const NICK_REGEX = /^[a-z0-9_]{3,20}$/;

export function normalizeNick(raw: string) {
    return raw.trim().toLowerCase().replace(/^@/, '');
}

export async function claimNick(uid: string, raw: string) {
    const nick = normalizeNick(raw);
    if (!NICK_REGEX.test(nick)) throw new Error('invalid');

    const nickRef = doc(db, 'nicks', nick);
    const userRef = doc(db, 'users', uid);

    await runTransaction(db, async (tx) => {
        const snap = await tx.get(nickRef);
        if (snap.exists()) throw new Error('taken');
        tx.set(nickRef, { uid });
        tx.set(userRef, { nick, createdAt: serverTimestamp() });
    });

    return nick;
}
