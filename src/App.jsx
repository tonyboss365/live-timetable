/*
LiveTimetable - Single-file React app (Tailwind)

UPDATED: Professors mapping + details modal integrated + PRELOADED timetable + class types (Lecture, Practical, Skill, Tutorial) and lecturer field.

What's new:
- Each class object now includes `type` (Lecture / Practical / Skill / Tutorial / Lab) and `lecturer` (editable).
- The details modal shows both Professor and Lecturer, and the card displays the class `type` badge.
- The Add/Edit form includes fields for Lecturer and Type.
- Initial classes are populated with a best-effort `type` inferred from the original HTML markers (P, L, S, T). Lecturer defaults to the mapped professor but is editable.

Note: You can change `profMap` and individual `lecturer` values. The app still persists to localStorage. If you want the preloaded data to reappear after edits, clear localStorage key `live-timetable-classes` or modify the code to always reset.
*/

import React, { useEffect, useState, useRef } from 'react';

export default function App() {
  // professor mapping (edit these names if you want different ones)
  const profMap = {
    networks: 'Sheik Asif',
    algorithms: 'Dr. R. Kumar',
    optimization: 'Prof. Meera Nair',
    fullstack: 'Ms. Anjali Verma',
    datastruct: 'Dr. S. Reddy',
    cloud: 'Prof. Amit Sharma',
    logic: 'Mr. Karthik Rao'
  };

  // map short codes (as found in your table) to readable class types
  const codeToType = {
    P: 'Practical',
    L: 'Lecture',
    S: 'Skill',
    T: 'Tutorial'
  };

  // helper to map subject text to a key in profMap
  function mapProfessorBySubject(subject) {
    if (!subject) return '';
    const s = subject.toLowerCase();
    if (s.includes('network')) return profMap.networks;
    if (s.includes('algorithm')) return profMap.algorithms;
    if (s.includes('optimization')) return profMap.optimization;
    if (s.includes('full stack') || s.includes('fullstack')) return profMap.fullstack;
    if (s.includes('data structure') || s.includes('datastruct') || s.includes('data')) return profMap.datastruct;
    if (s.includes('cloud')) return profMap.cloud;
    if (s.includes('logic') || s.includes('contest')) return profMap.logic;
    return '';
  }

  // PRELOADED classes extracted from the HTML table you provided
  // I added `type` (inferred from the second-line token like P/L/S/T) and `lecturer` (defaults to professor mapping)
  const initialClasses = [
    // Monday
    { id: 'm1', subject: 'Computer Networks', professor: '', lecturer: '', type: 'Practical', room: 'HC-15C', day: 'Monday', start: '08:10', end: '09:00' },
    { id: 'm2', subject: 'Computer Networks', professor: '', lecturer: '', type: 'Practical', room: 'HC-15C', day: 'Monday', start: '09:00', end: '09:50' },
    { id: 'm3', subject: 'Mathematical Optimization', professor: '', lecturer: '', type: 'Lecture', room: 'H103', day: 'Monday', start: '10:00', end: '10:50' },
    { id: 'm4', subject: 'Mathematical Optimization', professor: '', lecturer: '', type: 'Lecture', room: 'H103', day: 'Monday', start: '10:50', end: '11:40' },
    { id: 'm5', subject: 'Design & Analysis of Algorithms', professor: '', lecturer: '', type: 'Lecture', room: 'H006', day: 'Monday', start: '11:50', end: '12:40' },
    { id: 'm7', subject: 'Full Stack App Dev', professor: '', lecturer: '', type: 'Skill', room: 'H103', day: 'Monday', start: '13:20', end: '14:10' },
    { id: 'm8', subject: 'Full Stack App Dev', professor: '', lecturer: '', type: 'Skill', room: 'H103', day: 'Monday', start: '14:10', end: '15:00' },

    // Tuesday
    { id: 't1', subject: 'Advanced Data Structures', professor: '', lecturer: '', type: 'Practical', room: 'H007', day: 'Tuesday', start: '08:10', end: '09:00' },
    { id: 't2', subject: 'Advanced Data Structures', professor: '', lecturer: '', type: 'Practical', room: 'H007', day: 'Tuesday', start: '09:00', end: '09:50' },
    { id: 't3', subject: 'Computer Networks', professor: '', lecturer: '', type: 'Lecture', room: 'H103', day: 'Tuesday', start: '10:00', end: '10:50' },
    { id: 't4', subject: 'Computer Networks', professor: '', lecturer: '', type: 'Lecture', room: 'H103', day: 'Tuesday', start: '10:50', end: '11:40' },
    { id: 't5', subject: 'Design & Analysis of Algorithms', professor: '', lecturer: '', type: 'Skill', room: 'H103', day: 'Tuesday', start: '11:50', end: '12:40' },
    { id: 't7', subject: 'Design & Analysis of Algorithms', professor: '', lecturer: '', type: 'Skill', room: 'H103', day: 'Tuesday', start: '13:20', end: '14:10' },

    // Wednesday
    { id: 'w1', subject: 'Full Stack App Dev', professor: '', lecturer: '', type: 'Skill', room: 'HC-14C', day: 'Wednesday', start: '08:10', end: '09:00' },
    { id: 'w2', subject: 'Full Stack App Dev', professor: '', lecturer: '', type: 'Skill', room: 'HC-14C', day: 'Wednesday', start: '09:00', end: '09:50' },
    { id: 'w3', subject: 'Cloud Infrastructure & Services', professor: '', lecturer: '', type: 'Lecture', room: 'H107', day: 'Wednesday', start: '10:00', end: '10:50' },
    { id: 'w4', subject: 'Cloud Infrastructure & Services', professor: '', lecturer: '', type: 'Lecture', room: 'H107', day: 'Wednesday', start: '10:50', end: '11:40' },

    // Thursday
    { id: 'th1', subject: 'Advanced Data Structures', professor: '', lecturer: '', type: 'Lecture', room: 'H305', day: 'Thursday', start: '08:10', end: '09:00' },
    { id: 'th2', subject: 'Advanced Data Structures', professor: '', lecturer: '', type: 'Lecture', room: 'H305', day: 'Thursday', start: '09:00', end: '09:50' },
    { id: 'th3', subject: 'Design & Analysis of Algorithms', professor: '', lecturer: '', type: 'Lecture', room: 'H006', day: 'Thursday', start: '10:00', end: '10:50' },
    { id: 'th4', subject: 'Design & Analysis of Algorithms', professor: '', lecturer: '', type: 'Lecture', room: 'H006', day: 'Thursday', start: '10:50', end: '11:40' },
    { id: 'th5', subject: 'Global Logic Contest Practicum', professor: '', lecturer: '', type: 'Skill', room: 'HC-14C', day: 'Thursday', start: '11:50', end: '12:40' },
    { id: 'th7', subject: 'Cloud Infrastructure & Services', professor: '', lecturer: '', type: 'Skill', room: 'H005', day: 'Thursday', start: '13:20', end: '14:10' },
    { id: 'th8', subject: 'Cloud Infrastructure & Services', professor: '', lecturer: '', type: 'Skill', room: 'H005', day: 'Thursday', start: '14:10', end: '15:00' },

    // Friday
    { id: 'f1', subject: 'Mathematical Optimization', professor: '', lecturer: '', type: 'Tutorial', room: 'H102', day: 'Friday', start: '08:10', end: '09:00' },
    { id: 'f2', subject: 'Mathematical Optimization', professor: '', lecturer: '', type: 'Tutorial', room: 'H102', day: 'Friday', start: '09:00', end: '09:50' },
    { id: 'f3', subject: 'Full Stack App Dev', professor: '', lecturer: '', type: 'Lecture', room: 'H103', day: 'Friday', start: '10:00', end: '10:50' },
    { id: 'f4', subject: 'Design & Analysis of Algorithms', professor: '', lecturer: '', type: 'Practical', room: 'H004', day: 'Friday', start: '10:50', end: '11:40' },
    { id: 'f5', subject: 'Design & Analysis of Algorithms', professor: '', lecturer: '', type: 'Practical', room: 'H004', day: 'Friday', start: '11:50', end: '12:40' },

    // Saturday
    { id: 's1', subject: 'Cloud Infrastructure & Services', professor: '', lecturer: '', type: 'Practical', room: 'H007', day: 'Saturday', start: '08:10', end: '09:00' },
    { id: 's2', subject: 'Cloud Infrastructure & Services', professor: '', lecturer: '', type: 'Practical', room: 'H007', day: 'Saturday', start: '09:00', end: '09:50' },
    { id: 's3', subject: 'Cloud Infrastructure & Services', professor: '', lecturer: '', type: 'Lecture', room: 'H107', day: 'Saturday', start: '10:00', end: '10:50' },
    { id: 's5', subject: 'Computer Networks', professor: '', lecturer: '', type: 'Lecture', room: 'H006', day: 'Saturday', start: '11:50', end: '12:40' },
    { id: 's7', subject: 'Global Logic Contest Practicum', professor: '', lecturer: '', type: 'Skill', room: 'H305', day: 'Saturday', start: '13:20', end: '14:10' }
  ];

  // Basic app state
  const [classes, setClasses] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('live-timetable-classes') || 'null');
      return saved && saved.length ? saved : initialClasses;
    } catch (e) { return initialClasses; }
  });
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [webhook, setWebhook] = useState(() => localStorage.getItem('live-timetable-webhook') || '');
  const [secret, setSecret] = useState(() => localStorage.getItem('live-timetable-secret') || '');
  const [reminderMinutes, setReminderMinutes] = useState(() => Number(localStorage.getItem('live-timetable-offset') || 10));
  const timersRef = useRef({});

  // modal state for details
  const [selectedClass, setSelectedClass] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    // ensure every class has professor (auto-fill where blank)
    setClasses(prev => prev.map(c => ({ ...c, professor: c.professor || mapProfessorBySubject(c.subject) || '', lecturer: c.lecturer || mapProfessorBySubject(c.subject) || '' })));
    localStorage.setItem('live-timetable-classes', JSON.stringify(classes));
    scheduleAllReminders();
  }, []); // run once on mount

  useEffect(() => { localStorage.setItem('live-timetable-webhook', webhook); }, [webhook]);
  useEffect(() => { localStorage.setItem('live-timetable-offset', String(reminderMinutes)); }, [reminderMinutes]);
  useEffect(() => { localStorage.setItem('live-timetable-secret', secret); }, [secret]);

  // Ask notification permission on first load
  useEffect(() => {
    if (Notification && Notification.permission === 'default') {
      // don't auto-request; do it when user toggles — but show hint
    }
  }, []);

  function requestPermission() {
    if (!('Notification' in window)) return alert('This browser does not support notifications.');
    Notification.requestPermission().then(p => {
      if (p === 'granted') alert('Notifications allowed. You will get reminders while this page is open.');
      else alert('Notifications blocked. You can enable them from browser settings.');
    });
  }

  function addOrUpdateClass(evt) {
    evt.preventDefault();
    const form = evt.target;
    const data = Object.fromEntries(new FormData(form).entries());

    // auto-fill professor if empty using mapping
    const autoProf = mapProfessorBySubject(data.subject || '');

    const cls = {
      id: editing?.id || String(Date.now()),
      subject: data.subject || 'Untitled',
      professor: data.professor?.trim() || autoProf || '',
      lecturer: data.lecturer?.trim() || data.professor?.trim() || autoProf || '',
      room: data.room || '',
      type: data.type || '',
      day: data.day,
      start: data.start, // 'HH:MM'
      end: data.end,
    };

    setClasses(prev => {
      const others = prev.filter(p => p.id !== cls.id);
      return [...others, cls].sort((a,b) => a.day.localeCompare(b.day) || a.start.localeCompare(b.start));
    });
    setShowForm(false);
    setEditing(null);
  }

  function editClass(c) { setEditing(c); setShowForm(true); }
  function deleteClass(id) { setClasses(prev => prev.filter(p => p.id !== id)); }

  // Helpers for DD/MM
  function minutesUntil(dt) { return Math.max(0, dt.getTime() - Date.now()); }

  async function postWebhook(payload) {
    if (!webhook) return;
    try {
      await fetch(webhook, {
        method: 'POST',
        headers: {
          'Content-Type':'application/json',
          ...(secret ? {'x-tt-secret': secret} : {})
        },
        body: JSON.stringify(payload),
      });
    } catch (e) {
      console.warn('Webhook POST failed', e);
    }
  }

  function scheduleReminderForClass(c) {
    // Clear old timer
    if (timersRef.current[c.id]) { clearTimeout(timersRef.current[c.id]); delete timersRef.current[c.id]; }

  

    // compute next occurrence for this class
    const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
    const dayIndex = days.indexOf(c.day);
    if (dayIndex === -1) return; // invalid

    const now = new Date();
    // compute this week's target date
    const target = new Date(now);
    let found = false;
    for (let add=0; add<7; add++){
      const d = new Date(now); d.setDate(now.getDate()+add);
      const weekday = d.toLocaleDateString(undefined,{ weekday: 'long' });
      if (weekday === c.day) { target.setDate(d.getDate()); found = true; break; }
    }
    if (!found) return;

    // set target time to start time
    const [hh, mm] = c.start.split(':').map(s=>Number(s));
    target.setHours(hh); target.setMinutes(mm); target.setSeconds(0); target.setMilliseconds(0);

    // subtract offset
    const offsetMs = reminderMinutes * 60 * 1000;
    const fireAt = new Date(target.getTime() - offsetMs);

    // if fireAt already past for this week, schedule for next week's same day
    if (fireAt.getTime() <= Date.now()) {
      fireAt.setDate(fireAt.getDate() + 7);
    }

    const ms = minutesUntil(fireAt);
    // schedule
    timersRef.current[c.id] = setTimeout(async () => {
      showNotification(c);
      // also POST to webhook for always-on delivery
      await postWebhook({subject:c.subject, professor:c.professor, lecturer:c.lecturer, type:c.type, room:c.room, start:c.start, day:c.day, message: `${c.subject} (${c.type}) with ${c.lecturer || c.professor} in ${c.room} at ${c.start}`});
      // After firing, schedule next week
      scheduleReminderForClass(c);
    }, ms);
  }

  function scheduleAllReminders() {
    // clear existing
    Object.values(timersRef.current).forEach(t => clearTimeout(t));
    timersRef.current = {};
    // schedule for each class
    classes.forEach(scheduleReminderForClass);
  }

  async function showNotification(c) {
    const title = `Upcoming: ${c.subject} @ ${c.room}`;
    const body = `${c.type ? c.type + ' - ' : ''}${c.lecturer || c.professor || 'Instructor'} — starts at ${c.start} (in ${reminderMinutes} min)`;
    if (Notification && Notification.permission === 'granted') {
      new Notification(title, { body });
    } else {
      // fallback in-page toast
      alert(`${title}
${body}`);
    }
  }

  // UI bits
  const daysOrder = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
  const classesByDay = daysOrder.map(d => ({ day:d, items: classes.filter(c => c.day === d) }));

  // modal controls
  function openClassModal(c) {
    setSelectedClass(c);
    setModalOpen(true);
  }
  function closeClassModal() {
    setSelectedClass(null);
    setModalOpen(false);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 to-violet-50 p-6">
      <div className="max-w-6xl mx-auto">
        <header className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Live Timetable</h1>
            <p className="text-sm text-gray-600">Beautiful, interactive, and reminder-ready — host on GitHub Pages.</p>
          </div>
          <div className="flex gap-3 items-center">
            <button onClick={() => { setShowForm(true); setEditing(null); }} className="px-4 py-2 bg-violet-600 text-white rounded-lg shadow">Add Class</button>
            <button onClick={requestPermission} className="px-4 py-2 border rounded-lg">Enable Notifications</button>
          </div>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="col-span-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {classesByDay.map(col => (
                <div key={col.day} className="bg-white/80 backdrop-blur p-4 rounded-2xl shadow-md">
                  <h3 className="font-semibold mb-3">{col.day}</h3>
                  {col.items.length === 0 ? <p className="text-xs text-gray-500">No classes</p> : col.items.map(c => (
                    <div key={c.id} className="mb-3 p-3 rounded-lg border hover:shadow-sm cursor-pointer" onClick={() => openClassModal(c)}>
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="font-bold">{c.subject}</div>
                          <div className="text-xs text-gray-600">{c.lecturer || c.professor || mapProfessorBySubject(c.subject) || 'TBA'} · Room {c.room || 'TBA'}</div>
                        </div>
                        <div className="text-sm font-mono">{c.start} - {c.end}</div>
                      </div>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="flex gap-2">
                          <button onClick={(e)=>{ e.stopPropagation(); editClass(c); }} className="text-xs px-2 py-1 border rounded">Edit</button>
                          <button onClick={(e)=>{ e.stopPropagation(); deleteClass(c.id); }} className="text-xs px-2 py-1 border rounded">Delete</button>
                          <button onClick={(e)=>{ e.stopPropagation(); openClassModal(c); }} className="text-xs px-2 py-1 border rounded">Details</button>
                        </div>
                        <div className="text-xs px-2 py-1 rounded-full border bg-white/70">{c.type || 'Class'}</div>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <aside className="space-y-4">
            <div className="bg-white/90 p-4 rounded-2xl shadow">
              <h4 className="font-semibold">Settings</h4>
              <div className="mt-3 space-y-2 text-sm">
                <label className="block">Reminder (minutes before)</label>
                <input type="number" value={reminderMinutes} onChange={e=>setReminderMinutes(Number(e.target.value))} className="w-full border p-2 rounded" min={1} />
                <label className="block mt-2">Webhook URL (IFTTT / Zapier / Twilio Function)</label>
                <input value={webhook} onChange={e=>setWebhook(e.target.value)} placeholder="https://example.com/webhook" className="w-full border p-2 rounded" />
                <label className="block mt-2">Optional secret token (x-tt-secret)</label>
                <input value={secret} onChange={e=>setSecret(e.target.value)} placeholder="paste a secret token" className="w-full border p-2 rounded" />
                <p className="text-xs text-gray-500">If you provide a webhook, the app will POST reminder details to it when a reminder fires. Use the optional secret to protect your endpoint.</p>
              </div>
            </div>

            <div className="bg-white/90 p-4 rounded-2xl shadow">
              <h4 className="font-semibold">Quick tips</h4>
              <ul className="text-sm mt-2 space-y-2 list-disc ml-5 text-gray-600">
                <li>Enable notifications and keep the tab open (or install as PWA on mobile) for in-browser reminders.</li>
                <li>Use an IFTTT webhook to forward reminders to SMS or the IFTTT app on your phone.</li>
                <li>For rock-solid SMS use Twilio + a small serverless function to accept webhooks and send SMS.</li>
                <li>Set the optional secret token in the app and verify it on your server to avoid spam.</li>
              </ul>
            </div>

          </aside>
        </section>

        {/* Form Modal */}
        {showForm && (
          <div className="fixed inset-0 flex items-center justify-center z-50">
            <div className="absolute inset-0 bg-black/40" onClick={() => { setShowForm(false); setEditing(null); }} />
            <form onSubmit={addOrUpdateClass} className="relative p-6 bg-white rounded-2xl shadow-xl w-full max-w-lg">
              <h3 className="text-lg font-semibold mb-3">{editing ? 'Edit Class' : 'Add Class'}</h3>
              <div className="grid grid-cols-2 gap-3">
                <input name="subject" defaultValue={editing?.subject || ''} placeholder="Subject" className="col-span-2 border p-2 rounded" required />
                <input name="professor" defaultValue={editing?.professor || ''} placeholder="Professor" className="border p-2 rounded" />
                <input name="lecturer" defaultValue={editing?.lecturer || ''} placeholder="Lecturer (optional)" className="border p-2 rounded" />
                <input name="room" defaultValue={editing?.room || ''} placeholder="Room" className="border p-2 rounded" />
                <select name="type" defaultValue={editing?.type || ''} className="border p-2 rounded">
                  <option value="">Select type</option>
                  <option value="Lecture">Lecture</option>
                  <option value="Practical">Practical</option>
                  <option value="Skill">Skill</option>
                  <option value="Tutorial">Tutorial</option>
                  <option value="Lab">Lab</option>
                </select>
                <select name="day" defaultValue={editing?.day || 'Monday'} className="border p-2 rounded">
                  {daysOrder.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
                <input type="time" name="start" defaultValue={editing?.start || '09:00'} className="border p-2 rounded" required />
                <input type="time" name="end" defaultValue={editing?.end || '10:00'} className="border p-2 rounded" required />
              </div>

              <div className="mt-4 flex justify-end gap-3">
                <button type="button" onClick={() => { setShowForm(false); setEditing(null); }} className="px-4 py-2">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-violet-600 text-white rounded">Save</button>
              </div>
            </form>
          </div>
        )}

        {/* Details Modal */}
        {modalOpen && selectedClass && (
          <div className="fixed inset-0 flex items-center justify-center z-50">
            <div className="absolute inset-0 bg-black/40" onClick={closeClassModal} />
            <div className="relative p-6 bg-white rounded-2xl shadow-xl w-full max-w-md z-10">
              <button onClick={closeClassModal} className="absolute right-3 top-3 text-lg">×</button>
              <h3 className="text-xl font-semibold mb-2">{selectedClass.subject}</h3>
              <div className="text-sm text-gray-700 space-y-2">
                <div><strong>Type:</strong> {selectedClass.type || 'TBA'}</div>
                <div><strong>Professor:</strong> {selectedClass.professor || mapProfessorBySubject(selectedClass.subject) || 'TBA'}</div>
                <div><strong>Lecturer:</strong> {selectedClass.lecturer || selectedClass.professor || mapProfessorBySubject(selectedClass.subject) || 'TBA'}</div>
                <div><strong>Room:</strong> {selectedClass.room || 'TBA'}</div>
                <div><strong>Slot / Time:</strong> {selectedClass.start} - {selectedClass.end} ({selectedClass.day})</div>
              </div>
            </div>
          </div>
        )}

        <footer className="mt-8 text-center text-xs text-gray-500">Made for GitHub Pages • Remember: for SMS use IFTTT/Zapier/Twilio</footer>
      </div>
    </div>
  );
}

