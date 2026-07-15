import { initializeApp, type FirebaseApp } from 'firebase/app';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getFirestore,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  type Firestore,
  type Timestamp,
} from 'firebase/firestore';

export type TaskStatus = 'todo' | 'progress' | 'done';

export type LiveTask = {
  id: string;
  title: string;
  status: TaskStatus;
  completed: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
};

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const firebaseReady = Object.values(firebaseConfig).every(Boolean);

let app: FirebaseApp | null = null;
let db: Firestore | null = null;

function getDb() {
  if (!firebaseReady) {
    throw new Error('Firebase is not configured. Fill VITE_FIREBASE_* values in .env.');
  }

  app ??= initializeApp(firebaseConfig);
  db ??= getFirestore(app);
  return db;
}

function taskCollection(userSub: string) {
  return collection(getDb(), 'users', userSub, 'tasks');
}

export function subscribeToTasks(userSub: string, onNext: (tasks: LiveTask[]) => void, onError: (error: Error) => void) {
  const tasksQuery = query(taskCollection(userSub), orderBy('createdAt', 'asc'));

  return onSnapshot(
    tasksQuery,
    (snapshot) => {
      onNext(snapshot.docs.map((item) => ({ id: item.id, ...item.data() } as LiveTask)));
    },
    onError
  );
}

export function createTask(userSub: string, title: string, status: TaskStatus) {
  return addDoc(taskCollection(userSub), {
    title,
    status,
    completed: status === 'done',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export function updateTaskStatus(userSub: string, task: LiveTask, status: TaskStatus) {
  return updateDoc(doc(getDb(), 'users', userSub, 'tasks', task.id), {
    status,
    completed: status === 'done',
    updatedAt: serverTimestamp(),
  });
}

export function toggleTaskComplete(userSub: string, task: LiveTask) {
  const completed = !task.completed;

  return updateDoc(doc(getDb(), 'users', userSub, 'tasks', task.id), {
    completed,
    status: completed ? 'done' : task.status === 'done' ? 'todo' : task.status,
    updatedAt: serverTimestamp(),
  });
}

export function deleteTask(userSub: string, taskId: string) {
  return deleteDoc(doc(getDb(), 'users', userSub, 'tasks', taskId));
}
