import { collection, addDoc, updateDoc, deleteDoc, doc, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from './firebase';
import { Task, Priority } from '../types';

const COLLECTION_NAME = 'tasks';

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

export function subscribeTasks(onUpdate: (tasks: Task[]) => void): () => void {
  if (!db) {
    const local = localStorage.getItem('nowcast_tasks_mvp');
    if (local) {
      try { onUpdate(JSON.parse(local)); } catch { onUpdate(initialDemoTasks); }
    } else {
      localStorage.setItem('nowcast_tasks_mvp', JSON.stringify(initialDemoTasks));
      onUpdate(initialDemoTasks);
    }
    return () => {};
  }

  try {
    const q = query(collection(db, COLLECTION_NAME));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (snapshot.empty) {
        // Seed demo tasks if empty
        initialDemoTasks.forEach(t => createTaskFirestore(t));
      } else {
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
      }
    }, (err) => {
      console.warn('Firestore snapshot error, falling back to local:', err);
      const local = localStorage.getItem('nowcast_tasks_mvp');
      onUpdate(local ? JSON.parse(local) : initialDemoTasks);
    });

    return unsubscribe;
  } catch (e) {
    console.warn('Firestore subscription fallback:', e);
    onUpdate(initialDemoTasks);
    return () => {};
  }
}

export async function createTaskFirestore(task: Omit<Task, 'id'>): Promise<string> {
  if (!db) {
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
      createdAt: new Date().toISOString()
    });
    return docRef.id;
  } catch (err) {
    console.warn('Create task offline fallback:', err);
    const list: Task[] = JSON.parse(localStorage.getItem('nowcast_tasks_mvp') || '[]');
    const newTask = { ...task, id: `local-${Date.now()}` };
    list.unshift(newTask);
    localStorage.setItem('nowcast_tasks_mvp', JSON.stringify(list));
    return newTask.id;
  }
}

export async function updateTaskStatusFirestore(id: string, completed: boolean): Promise<void> {
  if (id.startsWith('local-') || id.startsWith('task-demo-') || !db) {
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
  if (id.startsWith('local-') || id.startsWith('task-demo-') || !db) {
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
