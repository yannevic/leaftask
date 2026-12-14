import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { getMessaging, getToken, isSupported, onMessage } from 'firebase/messaging';
import { app, db } from './firebase';

let foregroundListening = false;

export function notificationsSupported() {
    return 'Notification' in window && 'serviceWorker' in navigator;
}

export async function enableNotifications(uid: string) {
    if (!notificationsSupported() || !(await isSupported())) {
        throw new Error('unsupported');
    }

    const permission = await Notification.requestPermission();
    if (permission !== 'granted') throw new Error('denied');

    const reg = await navigator.serviceWorker.register('/firebase-messaging-sw.js');
    await navigator.serviceWorker.ready;

    const messaging = getMessaging(app);
    const token = await getToken(messaging, {
        vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY,
        serviceWorkerRegistration: reg,
    });
    if (!token) throw new Error('notoken');

    await setDoc(doc(db, 'users', uid, 'tokens', token), {
        createdAt: serverTimestamp(),
    });

    if (!foregroundListening) {
        foregroundListening = true;
        onMessage(messaging, (payload) => {
            const n = payload.notification;
            if (!n) return;
            reg.showNotification(n.title ?? 'LeafTask', { body: n.body });
        });
    }
}
