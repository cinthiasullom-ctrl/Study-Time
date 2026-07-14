(function() {
  // Check auth
  const isLoginPage = window.location.pathname.endsWith('studytime.html') || window.location.pathname.endsWith('/');
  const userJson = localStorage.getItem('studytime_user');
  
  if (!userJson) {
    if (!isLoginPage) {
      window.location.href = 'studytime.html';
    }
    return;
  }

  const currentUser = JSON.parse(userJson);
  const email = currentUser.email;

  // User-specific keys
  const SUBJECTS_KEY = `studytime_subjects_${email}`;
  const TASKS_KEY = `studytime_tasks_${email}`;
  const REMINDERS_KEY = `studytime_reminders_${email}`;
  const AGENDA_KEY = `studytime_agenda_${email}`;

  // Default seeds
  const DEFAULT_SUBJECTS = [
    { id: 1, name: 'Matemáticas', icon: 'journal', color: '#7b61f6', progress: 70 },
    { id: 2, name: 'Historia',    icon: 'book',    color: '#f5a623', progress: 35 },
    { id: 3, name: 'Biología',    icon: 'leaf',    color: '#3fb377', progress: 45 },
    { id: 4, name: 'Inglés',      icon: 'globe',   color: '#4a90e2', progress: 60 },
    { id: 5, name: 'Física',      icon: 'bolt',    color: '#f26a4b', progress: 25 },
  ];

  const DEFAULT_TASKS = [
    { id: 1, nombre: 'Resolver ejercicios de derivadas', materia: 'Matemáticas', fecha: getOffsetDate(0), label: 'Hoy', done: false },
    { id: 2, nombre: 'Leer capítulo 5 de Historia', materia: 'Historia', fecha: getOffsetDate(1), label: 'Mañana', done: false },
    { id: 3, nombre: 'Resumen del sistema óseo', materia: 'Biología', fecha: getOffsetDate(1), label: formatLabel(getOffsetDate(1)), done: false },
    { id: 4, nombre: 'Vocabulary words', materia: 'Inglés', fecha: getOffsetDate(2), label: formatLabel(getOffsetDate(2)), done: false },
    { id: 5, nombre: 'Preparar exposición de Historia', materia: 'Historia', fecha: getOffsetDate(4), label: formatLabel(getOffsetDate(4)), done: false },
    { id: 6, nombre: 'Cuestionario de fracciones', materia: 'Matemáticas', fecha: getOffsetDate(-1), label: formatLabel(getOffsetDate(-1)), done: true },
    { id: 7, nombre: 'Mapa mental de la Revolución', materia: 'Historia', fecha: getOffsetDate(-2), label: formatLabel(getOffsetDate(-2)), done: true }
  ];

  const DEFAULT_REMINDERS = [
    { id: 1, title: 'Repasar fórmulas de álgebra',     subjectId: 1, date: getOffsetDate(0), time: '09:45', priority: 'Alta',  active: true,  completed: false, description: 'Revisar ecuaciones cuadráticas antes del examen.' },
    { id: 2, title: 'Leer línea de tiempo colonial',   subjectId: 2, date: getOffsetDate(1), time: '11:45', priority: 'Media', active: true,  completed: false, description: '' },
    { id: 3, title: 'Preparar laboratorio de células', subjectId: 3, date: getOffsetDate(10), time: '15:45', priority: 'Baja',  active: false, completed: false, description: '' },
    { id: 4, title: 'Practicar vocabulario nuevo',     subjectId: 4, date: getOffsetDate(11), time: '17:45', priority: 'Alta',  active: true,  completed: false, description: '' },
  ];

  const DEFAULT_AGENDA = {};
  DEFAULT_AGENDA[getOffsetDate(0)] = [
    { nombre: 'Matemáticas', tarea: 'Práctica de ecuaciones', inicio: '10:00', fin: '11:30', color: '#8b6ff0', estado: 'pendiente' },
    { nombre: 'Historia',    tarea: 'Entregar ensayo',        inicio: '12:00', fin: '13:30', color: '#ffcf5c', estado: 'en progreso' },
    { nombre: 'Biología',    tarea: 'Leer capítulo 5',        inicio: '16:00', fin: '17:00', color: '#57c98b', estado: 'completada'  },
  ];

  function getOffsetDate(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  }

  function formatLabel(fecha) {
    const d = new Date(fecha + 'T00:00:00');
    const dia = d.getDate();
    const meses = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
    return `${dia} ${meses[d.getMonth()]}`;
  }

  // Init storage with default seeds if not present
  if (!localStorage.getItem(SUBJECTS_KEY)) {
    localStorage.setItem(SUBJECTS_KEY, JSON.stringify(DEFAULT_SUBJECTS));
  }
  if (!localStorage.getItem(TASKS_KEY)) {
    localStorage.setItem(TASKS_KEY, JSON.stringify(DEFAULT_TASKS));
  }
  if (!localStorage.getItem(REMINDERS_KEY)) {
    localStorage.setItem(REMINDERS_KEY, JSON.stringify(DEFAULT_REMINDERS));
  }
  if (!localStorage.getItem(AGENDA_KEY)) {
    localStorage.setItem(AGENDA_KEY, JSON.stringify(DEFAULT_AGENDA));
  }

  // Database API
  window.StudyTimeDB = {
    getCurrentUser() {
      return JSON.parse(localStorage.getItem('studytime_user'));
    },
    
    // Subjects
    getSubjects() {
      return JSON.parse(localStorage.getItem(SUBJECTS_KEY)) || [];
    },
    saveSubject(subject) {
      const subjects = this.getSubjects();
      if (!subject.id) {
        subject.id = subjects.length ? Math.max(...subjects.map(s => s.id)) + 1 : 1;
        subjects.push(subject);
      } else {
        const idx = subjects.findIndex(s => s.id === subject.id);
        if (idx !== -1) subjects[idx] = subject;
      }
      localStorage.setItem(SUBJECTS_KEY, JSON.stringify(subjects));
      return subject;
    },
    deleteSubject(id) {
      let subjects = this.getSubjects();
      subjects = subjects.filter(s => s.id !== id);
      localStorage.setItem(SUBJECTS_KEY, JSON.stringify(subjects));
    },

    // Tasks
    getTasks() {
      return JSON.parse(localStorage.getItem(TASKS_KEY)) || [];
    },
    saveTask(task) {
      const tasks = this.getTasks();
      if (!task.id) {
        task.id = tasks.length ? Math.max(...tasks.map(t => t.id)) + 1 : 1;
        tasks.push(task);
      } else {
        const idx = tasks.findIndex(t => t.id === task.id);
        if (idx !== -1) tasks[idx] = task;
      }
      localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
      
      // Auto-sync: also create/update calendar event in agenda
      this.syncTaskToAgenda(task);
      return task;
    },
    deleteTask(id) {
      const tasks = this.getTasks();
      const task = tasks.find(t => t.id === id);
      const filtered = tasks.filter(t => t.id !== id);
      localStorage.setItem(TASKS_KEY, JSON.stringify(filtered));
      
      if (task) {
        this.removeTaskFromAgenda(task);
      }
    },
    toggleTask(id) {
      const tasks = this.getTasks();
      const t = tasks.find(x => x.id === id);
      if (t) {
        t.done = !t.done;
        localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
        this.syncTaskToAgenda(t);
      }
      return t;
    },

    // Reminders
    getReminders() {
      return JSON.parse(localStorage.getItem(REMINDERS_KEY)) || [];
    },
    saveReminder(reminder) {
      const reminders = this.getReminders();
      if (!reminder.id) {
        reminder.id = reminders.length ? Math.max(...reminders.map(r => r.id)) + 1 : 1;
        reminders.push(reminder);
      } else {
        const idx = reminders.findIndex(r => r.id === reminder.id);
        if (idx !== -1) reminders[idx] = reminder;
      }
      localStorage.setItem(REMINDERS_KEY, JSON.stringify(reminders));
      
      // Auto-sync: also create/update calendar event in agenda if active
      this.syncReminderToAgenda(reminder);
      return reminder;
    },
    deleteReminder(id) {
      const reminders = this.getReminders();
      const reminder = reminders.find(r => r.id === id);
      const filtered = reminders.filter(r => r.id !== id);
      localStorage.setItem(REMINDERS_KEY, JSON.stringify(filtered));
      
      if (reminder) {
        this.removeReminderFromAgenda(reminder);
      }
    },

    // Agenda (Calendar Events)
    getAgenda() {
      return JSON.parse(localStorage.getItem(AGENDA_KEY)) || {};
    },
    saveAgenda(agenda) {
      localStorage.setItem(AGENDA_KEY, JSON.stringify(agenda));
    },

    // Synchronizers for Tasks & Reminders -> Agenda
    syncTaskToAgenda(task) {
      const agenda = this.getAgenda();
      const date = task.fecha; // YYYY-MM-DD
      if (!agenda[date]) agenda[date] = [];
      
      // Find subject color
      const subjects = this.getSubjects();
      const subject = subjects.find(s => s.name.toLowerCase() === task.materia.toLowerCase());
      const color = subject ? subject.color : '#8b6ff0';

      // Check if already in agenda
      const key = `task_${task.id}`;
      const idx = agenda[date].findIndex(item => item.syncKey === key);
      
      const agendaItem = {
        syncKey: key,
        nombre: task.materia,
        tarea: task.nombre,
        inicio: '08:00',
        fin: '09:00',
        color: color,
        estado: task.done ? 'completada' : 'pendiente'
      };

      if (idx === -1) {
        agenda[date].push(agendaItem);
      } else {
        agenda[date][idx] = agendaItem;
      }
      this.saveAgenda(agenda);
    },
    removeTaskFromAgenda(task) {
      const agenda = this.getAgenda();
      const date = task.fecha;
      if (agenda[date]) {
        const key = `task_${task.id}`;
        agenda[date] = agenda[date].filter(item => item.syncKey !== key);
        if (agenda[date].length === 0) delete agenda[date];
        this.saveAgenda(agenda);
      }
    },

    syncReminderToAgenda(reminder) {
      const agenda = this.getAgenda();
      const date = reminder.date; // YYYY-MM-DD
      if (!agenda[date]) agenda[date] = [];

      const subjects = this.getSubjects();
      const subject = subjects.find(s => s.id === reminder.subjectId);
      const color = subject ? subject.color : '#8b6ff0';
      const subjName = subject ? subject.name : 'Recordatorio';

      const key = `reminder_${reminder.id}`;
      const idx = agenda[date].findIndex(item => item.syncKey === key);

      // Only show in agenda if not deleted and active
      if (reminder.active) {
        const agendaItem = {
          syncKey: key,
          nombre: subjName,
          tarea: reminder.title,
          inicio: reminder.time,
          fin: addMinutes(reminder.time, 30),
          color: color,
          estado: reminder.completed ? 'completada' : 'pendiente'
        };

        if (idx === -1) {
          agenda[date].push(agendaItem);
        } else {
          agenda[date][idx] = agendaItem;
        }
      } else {
        if (idx !== -1) {
          agenda[date].splice(idx, 1);
        }
      }
      this.saveAgenda(agenda);
    },
    removeReminderFromAgenda(reminder) {
      const agenda = this.getAgenda();
      const date = reminder.date;
      if (agenda[date]) {
        const key = `reminder_${reminder.id}`;
        agenda[date] = agenda[date].filter(item => item.syncKey !== key);
        if (agenda[date].length === 0) delete agenda[date];
        this.saveAgenda(agenda);
      }
    }
  };

  function addMinutes(timeStr, mins) {
    if (!timeStr) return '';
    const [h, m] = timeStr.split(':').map(Number);
    const date = new Date();
    date.setHours(h, m + mins);
    return `${String(date.getHours()).padStart(2,'0')}:${String(date.getMinutes()).padStart(2,'0')}`;
  }
})();
