import { collection, addDoc, updateDoc, deleteDoc, doc, onSnapshot, query, where } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { db, auth } from './firebase';
import { Task, Priority } from '../types';

const COLLECTION_NAME = 'tasks';

/**
 * Uid do usuário autenticado no Firebase Auth, ou null.
 * Sem usuário real (modo demonstração/offline), as tarefas ficam só no
 * localStorage deste navegador e nunca vão para o Firestore.
 */
function currentUid(): string | null {
  try {
    return auth?.currentUser?.uid ?? null;
  } catch {
    return null;
  }
}

const initialDemoTasks: Task[] = [
  {
    id: 'task-demo-1',
    title: 'Inspeção Campo Solar A',
    locationName: 'SP-310 • Setor Norte',
    lat: -23.5489,
    lng: -46.6388,
    priority: 'alta',
    completed: false,
    countdown: 'EM 2h',
    calendarSynced: true,
    biometricProtected: true
  },
  {
    id: 'task-demo-2',
    title: 'Relatório de Marés - Santos',
    locationName: 'Santos, SP • Porto Cais 4',
    lat: -23.9618,
    lng: -46.3322,
    priority: 'moderada',
    completed: false,
    calendarSynced: true
  },
  {
    id: 'task-demo-3',
    title: 'Manutenção Sensor pluviométrico',
    locationName: 'Campinas, SP • Estação Agrícola',
    lat: -22.9099,
    lng: -47.0626,
    priority: 'baixa',
    completed: true
  }
];

function subscribeLocal(onUpdate: (tasks: Task[]) => void): () => void {
  const local = localStorage.getItem('nowcast_tasks_mvp');
  if (local) {
    try { onUpdate(JSON.parse(local)); } catch { onUpdate(initialDemoTasks); }
  } else {
    localStorage.setItem('nowcast_tasks_mvp', JSON.stringify(initialDemoTasks));
    onUpdate(initialDemoTasks);
  }
  return () => {};
}

function subscribeFirestore(uid: string, onUpdate: (tasks: Task[]) => void): () => void {
  try {
    // Só as tarefas do próprio usuário. As regras do Firestore recusam
    // qualquer consulta que não tenha este filtro.
    const q = query(collection(db, COLLECTION_NAME), where('userId', '==', uid));
    return onSnapshot(q, (snapshot) => {
      const list: Task[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        list.push({
          id: docSnap.id,
          title: data.title || 'Tarefa sem título',
          locationName: data.locationName || 'Local não informado',
          lat: Number(data.lat) || -23.5505,
          lng: Number(data.lng) || -46.6333,
          priority: (data.priority as Priority) || 'moderada',
          completed: Boolean(data.completed),
          countdown: data.countdown,
          calendarSynced: Boolean(data.calendarSynced),
          biometricProtected: Boolean(data.biometricProtected)
        });
      });
      onUpdate(list);
    }, (err) => {
      console.warn('Firestore snapshot error:', err);
      onUpdate([]);
    });
  } catch (e) {
    console.warn('Firestore subscription error:', e);
    onUpdate([]);
    return () => {};
  }
}

export function subscribeTasks(onUpdate: (tasks: Task[]) => void): () => void {
  if (!db || !auth) {
    return subscribeLocal(onUpdate);
  }

  // Acompanha a sessão: ao entrar, sair ou trocar de conta, a lista muda junto.
  let unsubscribeData: () => void = () => {};
  const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
    unsubscribeData();
    unsubscribeData = user ? subscribeFirestore(user.uid, onUpdate) : subscribeLocal(onUpdate);
  });

  return () => {
    unsubscribeData();
    unsubscribeAuth();
  };
}

export async function createTaskFirestore(task: Omit<Task, 'id'>): Promise<string> {
  const uid = currentUid();
  if (!db || !uid) {
    const list: Task[] = JSON.parse(localStorage.getItem('nowcast_tasks_mvp') || '[]');
    const newTask = { ...task, id: `local-${Date.now()}` };
    list.unshift(newTask);
    localStorage.setItem('nowcast_tasks_mvp', JSON.stringify(list));
    return newTask.id;
  }

  try {
    const docRef = await addDoc(collection(db, COLLECTION_NAME), {
      title: task.title,
      locationName: task.locationName,
      lat: task.lat,
      lng: task.lng,
      priority: task.priority,
      completed: task.completed,
      countdown: task.countdown || '',
      calendarSynced: task.calendarSynced || false,
      biometricProtected: task.biometricProtected || false,
      userId: uid,
      createdAt: new Date().toISOString()
    });
    return docRef.id;
  } catch (err) {
    console.warn('Create task error:', err);
    throw new Error('Não foi possível salvar a tarefa. Tente de novo.');
  }
}

export async function updateTaskStatusFirestore(id: string, completed: boolean): Promise<void> {
  if (id.startsWith('local-') || id.startsWith('task-demo-') || !db || !currentUid()) {
    const list: Task[] = JSON.parse(localStorage.getItem('nowcast_tasks_mvp') || '[]');
    const updated = list.map(t => t.id === id ? { ...t, completed } : t);
    localStorage.setItem('nowcast_tasks_mvp', JSON.stringify(updated));
    return;
  }

  try {
    const ref = doc(db, COLLECTION_NAME, id);
    await updateDoc(ref, { completed });
  } catch (e) {
    console.warn('Update doc error:', e);
  }
}

export async function deleteTaskFirestore(id: string): Promise<void> {
  if (id.startsWith('local-') || id.startsWith('task-demo-') || !db || !currentUid()) {
    const list: Task[] = JSON.parse(localStorage.getItem('nowcast_tasks_mvp') || '[]');
    const filtered = list.filter(t => t.id !== id);
    localStorage.setItem('nowcast_tasks_mvp', JSON.stringify(filtered));
    return;
  }

  try {
    await deleteDoc(doc(db, COLLECTION_NAME, id));
  } catch (e) {
    console.warn('Delete doc error:', e);
  }
}
