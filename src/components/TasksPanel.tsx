import React, { useState } from 'react';
import { Task, LanguageCode, Priority } from '../types';
import { translations } from '../i18n';
import { Plus, Check, Clock, MapPin, CalendarCheck, ShieldAlert, Lock } from 'lucide-react';

interface TasksPanelProps {
  tasks: Task[];
  onToggleTask: (id: string) => void;
  onAddTask: (task: Omit<Task, 'id'>) => void;
  lang: LanguageCode;
}

export const TasksPanel: React.FC<TasksPanelProps> = ({ tasks, onToggleTask, onAddTask, lang }) => {
  const t = translations[lang] || translations.pt;
  const [showNewModal, setShowNewModal] = useState(false);
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('Fazenda Rio Verde, Setor B');
  const [priority, setPriority] = useState<Priority>('alta');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddTask({
      title: title.trim(),
      locationName: location,
      lat: -23.5505 + (Math.random() - 0.5) * 0.1,
      lng: -46.6333 + (Math.random() - 0.5) * 0.1,
      priority,
      completed: false,
      countdown: priority === 'alta' ? 'EM 1h' : priority === 'moderada' ? 'HOJE' : 'AMANHÃ',
      calendarSynced: true,
      biometricProtected: priority === 'alta'
    });
    setTitle('');
    setShowNewModal(false);
  };

  const borderColors: Record<Priority, string> = {
    alta: 'border-red-400 dark:border-red-500 bg-red-50/40 dark:bg-red-950/20',
    moderada: 'border-blue-400 dark:border-blue-500 bg-blue-50/40 dark:bg-blue-950/20',
    baixa: 'border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800/50'
  };

  return (
    <section className="col-span-12 lg:col-span-4 bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 flex flex-col justify-between shadow-xs relative min-h-[220px]">
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-bold text-slate-800 dark:text-slate-100 tracking-tight flex items-center gap-2">
            <span>{t.tasksTitle}</span>
            <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-full font-mono">
              {tasks.filter(t => !t.completed).length}
            </span>
          </h3>
          <button
            onClick={() => setShowNewModal(true)}
            className="p-1 text-[#87ceeb] hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            title={t.newTask}
          >
            <Plus className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>

        <div className="space-y-3 flex-1 max-h-[280px] overflow-y-auto pr-1">
          {tasks.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-400 italic">
              Nenhuma tarefa pendente no setor georreferenciado.
            </div>
          ) : (
            tasks.map((task) => (
              <div
                key={task.id}
                onClick={() => onToggleTask(task.id)}
                className={`flex items-center space-x-3 p-2.5 rounded-xl border-l-4 transition-all cursor-pointer select-none group ${
                  task.completed ? 'opacity-50 line-through bg-slate-50 dark:bg-slate-800/30 border-slate-300 dark:border-slate-700' : borderColors[task.priority]
                }`}
              >
                <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${task.completed ? 'bg-[#87ceeb] border-[#87ceeb] text-slate-900' : 'border-slate-400 bg-white dark:bg-slate-800'}`}>
                  {task.completed && <Check className="w-3 h-3 stroke-[3]" />}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate flex items-center gap-1.5">
                    <span>{task.title}</span>
                    {task.biometricProtected && <Lock className="w-3 h-3 text-amber-500 shrink-0" title="Proteção Biométrica Ativa" />}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate flex items-center gap-1 mt-0.5">
                    <MapPin className="w-2.5 h-2.5 shrink-0" />
                    <span>{task.locationName}</span>
                    <span>•</span>
                    <span className="uppercase font-semibold text-slate-600 dark:text-slate-300">{task.priority}</span>
                  </div>
                </div>

                {task.countdown && !task.completed && (
                  <div className={`text-[10px] font-bold italic shrink-0 px-1.5 py-0.5 rounded ${task.priority === 'alta' ? 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/40' : 'text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/40'}`}>
                    {task.countdown}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      <div className="mt-4 pt-3 flex items-center justify-between border-t border-slate-100 dark:border-slate-800">
        <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
          <CalendarCheck className="w-3 h-3 text-emerald-500" />
          <span>SYC: 0.2s ago</span>
        </span>
        
        <div className="flex -space-x-1.5">
          <div className="w-5 h-5 rounded-full bg-slate-200 dark:bg-slate-700 border border-white dark:border-slate-900 flex items-center justify-center text-[8px] font-bold">JD</div>
          <div className="w-5 h-5 rounded-full bg-[#87ceeb] border border-white dark:border-slate-900 flex items-center justify-center text-[8px] font-bold text-slate-900">IA</div>
        </div>
      </div>

      {/* New Task Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-xs p-4" onClick={(e) => { if(e.target === e.currentTarget) setShowNewModal(false); }}>
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-800 p-6 shadow-2xl border border-slate-200 dark:border-slate-700">
            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-4">{t.newTask}</h4>
            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">Descrição</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex: Inspeção Barragem Sul"
                  className="w-full rounded-lg bg-slate-100 dark:bg-slate-700 p-2 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-[#87ceeb]"
                  required
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">Setor Georreferenciado</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full rounded-lg bg-slate-100 dark:bg-slate-700 p-2 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-[#87ceeb]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">Prioridade</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as Priority)}
                  className="w-full rounded-lg bg-slate-100 dark:bg-slate-700 p-2 text-xs text-slate-800 dark:text-slate-100"
                >
                  <option value="alta">{t.highPriority}</option>
                  <option value="moderada">{t.modPriority}</option>
                  <option value="baixa">{t.lowPriority}</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowNewModal(false)} className="px-3 py-1.5 rounded text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer">Cancelar</button>
                <button type="submit" className="px-4 py-1.5 rounded bg-[#87ceeb] text-slate-900 font-bold text-xs shadow hover:bg-[#72bde0] cursor-pointer">Adicionar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
