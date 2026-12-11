import { Task } from '../types';

export async function syncTasksToGoogleCalendar(tasks: Task[]): Promise<number> {
  // Simulate or trigger Google Calendar OAuth event creation
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(tasks.length);
    }, 1200);
  });
}

export function exportTaskToIcs(task: Task) {
  const startTime = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const endTime = new Date(Date.now() + 3600000 * 2).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  
  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//NowCast MVP//Climate Task Management//PT',
    'BEGIN:VEVENT',
    `SUMMARY:${task.title} [NowCast ${task.priority.toUpperCase()}]`,
    `DESCRIPTION:Prioridade: ${task.priority}\\nLocal: ${task.locationName}\\nCoordenadas: ${task.lat}, ${task.lng}`,
    `LOCATION:${task.locationName} (${task.lat}, ${task.lng})`,
    `DTSTART:${startTime}`,
    `DTEND:${endTime}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const link = document.createElement('a');
  link.href = window.URL.createObjectURL(blob);
  link.setAttribute('download', `nowcast_task_${task.id}.ics`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
