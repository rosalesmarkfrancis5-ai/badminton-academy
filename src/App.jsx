import React, { useState, useMemo } from "react";
import { motion } from "framer-motion";

// Full app restored: MainMenu, Login, Dashboard (Attendance, Training, Profiles)

function EditableProfileCard({ person, isCoach = false, onUpdate = () => {}, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({ ...person });

  const handleSave = () => {
    onUpdate(formData);
    setEditing(false);
  };

  return (
    <motion.div whileHover={{ scale: 1.03 }} className="border rounded-xl shadow-sm hover:shadow-lg transition p-4 flex flex-col items-center">
      <img
        src={formData.photo || "https://i.pravatar.cc/150?img=12"}
        alt={formData.name || `${formData.firstName || ""} ${formData.lastName || ""}`}
        className="w-24 h-24 rounded-full object-cover mb-3"
      />

      {editing ? (
        <div className="w-full">
          {isCoach ? (
            <>
              <input className="border p-1 rounded w-full mb-2" value={formData.name || ""} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
              <input className="border p-1 rounded w-full mb-2" value={formData.role || ""} onChange={(e) => setFormData({ ...formData, role: e.target.value })} />
              <input className="border p-1 rounded w-full mb-2" value={formData.email || ""} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
            </>
          ) : (
            <>
              <input className="border p-1 rounded w-full mb-2" value={formData.firstName || ""} onChange={(e) => setFormData({ ...formData, firstName: e.target.value })} />
              <input className="border p-1 rounded w-full mb-2" value={formData.lastName || ""} onChange={(e) => setFormData({ ...formData, lastName: e.target.value })} />
              <input className="border p-1 rounded w-full mb-2" value={formData.school || ""} onChange={(e) => setFormData({ ...formData, school: e.target.value })} />
              <input className="border p-1 rounded w-full mb-2" value={formData.birthdate || ""} onChange={(e) => setFormData({ ...formData, birthdate: e.target.value })} />
            </>
          )}

          <div className="flex justify-end gap-2">
            <button onClick={handleSave} className="bg-teal-600 text-white px-3 py-1 rounded">Save</button>
            <button onClick={() => setEditing(false)} className="bg-gray-200 px-3 py-1 rounded">Cancel</button>
          </div>
        </div>
      ) : (
        <>
          <h3 className="font-semibold text-lg">{formData.name || `${formData.firstName || ""} ${formData.lastName || ""}`}</h3>
          <p className="text-sm text-gray-600">{formData.role || `${formData.gender || ""}${formData.school ? ` • ${formData.school}` : ""}`}</p>
          {formData.email && <p className="text-sm text-gray-500">{formData.email}</p>}
          <div className="flex gap-3 mt-3">
            <button onClick={() => setEditing(true)} className="text-sm text-blue-600 underline">Edit</button>
            {typeof onDelete === "function" && (
              <button onClick={() => onDelete(person.id)} className="text-sm text-red-600 underline">Remove</button>
            )}
          </div>
        </>
      )}
    </motion.div>
  );
}

function CalendarSelector({ selectedDate, setSelectedDate, label }) {
  return (
    <div className="flex items-center space-x-2 mb-3">
      <label className="text-sm font-medium">{label}</label>
      <input
        type="date"
        value={selectedDate}
        onChange={(e) => setSelectedDate(e.target.value)}
        className="border rounded px-2 py-1 text-sm"
      />
    </div>
  );
}

function WeeklyAttendance({ players, setPlayers, role }) {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const todayShort = new Date().toLocaleDateString('en-US', { weekday: 'short' });
  const todayIndex = days.indexOf(todayShort) === -1 ? 0 : days.indexOf(todayShort);

  const [weekStart, setWeekStart] = useState("");
  const [weekEnd, setWeekEnd] = useState("");
  const [selectedDay, setSelectedDay] = useState(days[todayIndex]);
  const [showPresentList, setShowPresentList] = useState(false);

  const toggleAttendance = (playerId, dayIndex) => {
    if (role !== 'coach') return;
    setPlayers(prev => prev.map(p => {
      if (p.id !== playerId) return p;
      const att = Array.isArray(p.attendance) ? [...p.attendance] : Array(7).fill(false);
      att[dayIndex] = !att[dayIndex];
      return { ...p, attendance: att };
    }));
  };

  const presentPlayers = useMemo(() => players.filter(p => Array.isArray(p.attendance) && p.attendance[days.indexOf(selectedDay)]), [players, selectedDay]);

  return (
    <div className="bg-white rounded-2xl shadow-md p-4 overflow-x-auto">
      <h2 className="text-xl font-semibold mb-3">Weekly Attendance</h2>

      <div className="flex flex-wrap items-center gap-3 mb-3">
        <label className="text-sm">Week Start</label>
        <input type="date" value={weekStart} onChange={(e) => setWeekStart(e.target.value)} className="border rounded p-1" />
        <label className="text-sm">Week End</label>
        <input type="date" value={weekEnd} onChange={(e) => setWeekEnd(e.target.value)} className="border rounded p-1" />

        <label className="text-sm">Select Day</label>
        <select value={selectedDay} onChange={(e) => setSelectedDay(e.target.value)} className="border rounded p-1">
          {days.map(d => <option key={d} value={d}>{d}</option>)}
        </select>

        {role === 'coach' && (
          <button onClick={() => setShowPresentList(true)} className="bg-teal-600 text-white px-3 py-1 rounded">View Present Players</button>
        )}
      </div>

      <p className="text-sm text-gray-500 mb-2">Today: {new Date().toLocaleDateString()}</p>

      <table className="min-w-full border text-sm">
        <thead>
          <tr className="bg-gray-100">
            <th className="border px-2 py-1">Player</th>
            {days.map((d, idx) => (
              <th key={d} className={`border px-2 py-1 ${idx === todayIndex ? 'bg-yellow-100' : ''}`}>{d}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {players.map(p => (
            <tr key={p.id}>
              <td className="border px-2 py-1 font-medium">{p.firstName} {p.lastName}</td>
              {(Array.isArray(p.attendance) ? p.attendance : Array(7).fill(false)).map((att, i) => (
                <td key={i} className={`border px-2 py-1 text-center ${i === todayIndex ? 'bg-yellow-50' : ''}`}>
                  <input type="checkbox" checked={!!att} disabled={role !== 'coach'} onChange={() => toggleAttendance(p.id, i)} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {showPresentList && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center">
          <div className="bg-white rounded-lg shadow-lg p-4 w-80">
            <h3 className="font-semibold mb-2">Present Players - {selectedDay}</h3>
            <ul className="text-sm text-gray-700 max-h-60 overflow-y-auto">
              {presentPlayers.length ? presentPlayers.map(pp => <li key={pp.id} className="border-b py-1">{pp.firstName} {pp.lastName}</li>) : <li>No players marked present</li>}
            </ul>
            <div className="flex justify-end mt-3">
              <button onClick={() => setShowPresentList(false)} className="px-3 py-1 border rounded">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function TrainingProgram({ role, trainings, setTrainings }) {
  const [newTraining, setNewTraining] = useState({ date: '', name: '', sets: '', count: '', time: '', explanation: '', execution: '' });
  const [weekStart, setWeekStart] = useState("");
  const [weekEnd, setWeekEnd] = useState("");

  const addTraining = () => {
    if (!newTraining.name || !newTraining.date) {
      alert('Please enter date and name');
      return;
    }
    setTrainings(prev => [...prev, { ...newTraining, id: Date.now() }]);
    setNewTraining({ date: '', name: '', sets: '', count: '', time: '', explanation: '', execution: '' });
  };

  const grouped = useMemo(() => trainings.reduce((acc, t) => {
    (acc[t.date] = acc[t.date] || []).push(t);
    return acc;
  }, {}), [trainings]);

  return (
    <div className="bg-white rounded-2xl shadow-md p-4">
      <h2 className="text-xl font-semibold mb-3">Training Program</h2>

      <div className="flex flex-wrap items-center gap-3 mb-3">
        <label className="text-sm">Week Start</label>
        <input type="date" value={weekStart} onChange={(e) => setWeekStart(e.target.value)} className="border rounded p-1" />
        <label className="text-sm">Week End</label>
        <input type="date" value={weekEnd} onChange={(e) => setWeekEnd(e.target.value)} className="border rounded p-1" />
        <p className="text-sm text-gray-500 ml-4">Today: {new Date().toLocaleDateString()}</p>
      </div>

      {role === 'coach' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mb-4">
          <input type="date" value={newTraining.date} onChange={(e) => setNewTraining({ ...newTraining, date: e.target.value })} className="border p-2 rounded" />
          <input placeholder="Name" value={newTraining.name} onChange={(e) => setNewTraining({ ...newTraining, name: e.target.value })} className="border p-2 rounded" />
          <input placeholder="Sets" value={newTraining.sets} onChange={(e) => setNewTraining({ ...newTraining, sets: e.target.value })} className="border p-2 rounded" />
          <input placeholder="Count" value={newTraining.count} onChange={(e) => setNewTraining({ ...newTraining, count: e.target.value })} className="border p-2 rounded" />
          <input placeholder="Time" value={newTraining.time} onChange={(e) => setNewTraining({ ...newTraining, time: e.target.value })} className="border p-2 rounded" />
          <input placeholder="Explanation" value={newTraining.explanation} onChange={(e) => setNewTraining({ ...newTraining, explanation: e.target.value })} className="border p-2 rounded" />
          <input placeholder="Execution" value={newTraining.execution} onChange={(e) => setNewTraining({ ...newTraining, execution: e.target.value })} className="border p-2 rounded" />
          <button onClick={addTraining} className="bg-teal-600 text-white py-2 rounded">Add Training</button>
        </div>
      )}

      {Object.keys(grouped).length === 0 && <p className="text-sm text-gray-500">No trainings added yet.</p>}

      {Object.keys(grouped).sort().map(date => (
        <div key={date} className="mb-4">
          <h3 className="font-semibold text-lg mb-2">{new Date(date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' })}</h3>
          <table className="min-w-full border text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="border px-2 py-1">Name</th>
                <th className="border px-2 py-1">Sets</th>
                <th className="border px-2 py-1">Count</th>
                <th className="border px-2 py-1">Time</th>
                <th className="border px-2 py-1">Explanation</th>
                <th className="border px-2 py-1">Execution</th>
              </tr>
            </thead>
            <tbody>
              {grouped[date].map(t => (
                <tr key={t.id}>
                  <td className="border px-2 py-1">{t.name}</td>
                  <td className="border px-2 py-1">{t.sets}</td>
                  <td className="border px-2 py-1">{t.count}</td>
                  <td className="border px-2 py-1">{t.time}</td>
                  <td className="border px-2 py-1">{t.explanation}</td>
                  <td className="border px-2 py-1">{t.execution}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}

function ProfilesTab({ players, setPlayers, coaches, setCoaches, role }) {
  const [newPlayer, setNewPlayer] = useState({ firstName: '', lastName: '', school: '', gender: 'Male', photo: '' });
  const [newCoach, setNewCoach] = useState({ name: '', role: '', email: '', photo: '' });

  const addPlayer = () => {
    if (!newPlayer.firstName || !newPlayer.lastName) return;
    setPlayers(prev => [...prev, { ...newPlayer, id: Date.now(), attendance: Array(7).fill(false) }]);
    setNewPlayer({ firstName: '', lastName: '', school: '', gender: 'Male', photo: '' });
  };

  const addCoach = () => {
    if (!newCoach.name || !newCoach.role) return;
    setCoaches(prev => [...prev, { ...newCoach, id: Date.now() }]);
    setNewCoach({ name: '', role: '', email: '', photo: '' });
  };

  const updatePlayer = (updated) => setPlayers(prev => prev.map(p => p.id === updated.id ? updated : p));
  const updateCoach = (updated) => setCoaches(prev => prev.map(c => c.id === updated.id ? updated : c));

  const deletePlayer = (id) => setPlayers(prev => prev.filter(p => p.id !== id));
  const deleteCoach = (id) => setCoaches(prev => prev.filter(c => c.id !== id));

  return (
    <div className="bg-white rounded-2xl shadow-md p-4">
      <h2 className="text-xl font-semibold mb-3">Profiles</h2>

      {role === 'coach' && (
        <div className="mb-4 bg-gray-50 p-3 rounded">
          <h3 className="font-semibold mb-2">Add Coach</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
            <input placeholder="Name" className="border p-2 rounded" value={newCoach.name} onChange={(e) => setNewCoach({ ...newCoach, name: e.target.value })} />
            <input placeholder="Role" className="border p-2 rounded" value={newCoach.role} onChange={(e) => setNewCoach({ ...newCoach, role: e.target.value })} />
            <input placeholder="Email" className="border p-2 rounded" value={newCoach.email} onChange={(e) => setNewCoach({ ...newCoach, email: e.target.value })} />
            <button onClick={addCoach} className="bg-teal-600 text-white rounded py-2">Add Coach</button>
          </div>
        </div>
      )}

      <h3 className="font-semibold mb-2">Coaches</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {coaches.map(c => (
          <EditableProfileCard key={c.id} person={c} isCoach={true} onUpdate={updateCoach} onDelete={deleteCoach} />
        ))}
      </div>

      {role === 'coach' && (
        <div className="mb-4 bg-gray-50 p-3 rounded">
          <h3 className="font-semibold mb-2">Add Player</h3>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-2">
            <input placeholder="First Name" className="border p-2 rounded" value={newPlayer.firstName} onChange={(e) => setNewPlayer({ ...newPlayer, firstName: e.target.value })} />
            <input placeholder="Last Name" className="border p-2 rounded" value={newPlayer.lastName} onChange={(e) => setNewPlayer({ ...newPlayer, lastName: e.target.value })} />
            <input placeholder="School" className="border p-2 rounded" value={newPlayer.school} onChange={(e) => setNewPlayer({ ...newPlayer, school: e.target.value })} />
            <select className="border p-2 rounded" value={newPlayer.gender} onChange={(e) => setNewPlayer({ ...newPlayer, gender: e.target.value })}>
              <option>Male</option>
              <option>Female</option>
            </select>
            <button onClick={addPlayer} className="bg-teal-600 text-white rounded py-2">Add Player</button>
          </div>
        </div>
      )}

      <h3 className="font-semibold mb-2">Players</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {players.map(p => (
          <EditableProfileCard key={p.id} person={p} isCoach={false} onUpdate={updatePlayer} onDelete={deletePlayer} />
        ))}
      </div>
    </div>
  );
}

function Dashboard({ role, coach, setTab, players, setPlayers, coaches, setCoaches, trainings, setTrainings }) {
  const [activeTab, setActiveTab] = useState('attendance');

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <header className="flex items-center justify-between mb-6">
        <div>
          <div className="text-sm text-gray-500">Badminton Academy</div>
          <div className="text-2xl font-bold">{role === 'coach' ? `Welcome, Coach ${coach?.name}` : 'Player View'}</div>
        </div>
        {role === 'coach' ? (
          <button onClick={() => setTab('main')} className="bg-red-500 text-white px-3 py-2 rounded-md">Logout</button>
        ) : (
          <button onClick={() => setTab('main')} className="bg-gray-300 text-gray-700 px-3 py-2 rounded-md">Back to Login Menu</button>
        )}
      </header>

      <div className="flex space-x-2 mb-4">
        <button onClick={() => setActiveTab('attendance')} className={`px-4 py-2 rounded-md ${activeTab === 'attendance' ? 'bg-teal-600 text-white' : 'bg-white border'}`}>Weekly Attendance</button>
        <button onClick={() => setActiveTab('training')} className={`px-4 py-2 rounded-md ${activeTab === 'training' ? 'bg-teal-600 text-white' : 'bg-white border'}`}>Training</button>
        <button onClick={() => setActiveTab('profiles')} className={`px-4 py-2 rounded-md ${activeTab === 'profiles' ? 'bg-teal-600 text-white' : 'bg-white border'}`}>Profiles</button>
      </div>

      {activeTab === 'attendance' && <WeeklyAttendance players={players} setPlayers={setPlayers} role={role} />}
      {activeTab === 'training' && <TrainingProgram role={role} trainings={trainings} setTrainings={setTrainings} />}
      {activeTab === 'profiles' && <ProfilesTab players={players} setPlayers={setPlayers} coaches={coaches} setCoaches={setCoaches} role={role} />}
    </div>
  );
}

function MainMenu({ onSelect }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-2xl shadow-md text-center space-y-4">
        <h1 className="text-2xl font-bold">Badminton Academy</h1>
        <button onClick={() => onSelect('coachLogin')} className="bg-teal-600 text-white px-4 py-2 rounded-md w-60">Coach Login</button>
        <button onClick={() => onSelect('viewOnly')} className="border border-teal-600 text-teal-600 px-4 py-2 rounded-md w-60">View Only</button>
      </div>
    </div>
  );
}

function Login({ setRole, setCoach, setTab, onBack, coaches }) {
  const [code, setCode] = useState('');

  const handleLogin = () => {
    if (code === '123456') {
      setCoach(coaches[0]);
      setRole('coach');
      setTab('dashboard');
    } else if (code === '654321') {
      setCoach(coaches[1]);
      setRole('coach');
      setTab('dashboard');
    } else {
      alert('Invalid code. Please try again.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-2xl shadow-md text-center space-y-3">
        <h2 className="text-xl font-semibold">Coach Login</h2>
        <input
          type="password"
          placeholder="Enter coach code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="border rounded px-3 py-2 w-60 text-center"
        />
        <button onClick={handleLogin} className="bg-teal-600 text-white px-4 py-2 rounded-md w-full">Login</button>
        <button onClick={onBack} className="text-gray-500 text-sm underline">Back to Main Menu</button>
      </div>
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState('main');
  const [role, setRole] = useState('');
  const [coach, setCoach] = useState(null);

  const [players, setPlayers] = useState([
    { id: 1, firstName: "Aiden", lastName: "Reyes", birthdate: "2012-04-21", gender: "Male", school: "St. Michael HS", attendance: Array(7).fill(false) },
    { id: 2, firstName: "Maya", lastName: "Lopez", birthdate: "2010-09-12", gender: "Female", school: "Riverside Academy", attendance: Array(7).fill(false) },
    { id: 3, firstName: "Noah", lastName: "Garcia", birthdate: "2013-01-30", gender: "Male", school: "Greenwood Prep", attendance: Array(7).fill(false) }
  ]);

  const [coaches, setCoaches] = useState([
    { id: 1, name: "Alex Johnson", role: "Head Coach", email: "alex.j@academy.com", photo: "https://i.pravatar.cc/150?img=5" },
    { id: 2, name: "Jamie Smith", role: "Assistant Coach", email: "jamie.s@academy.com", photo: "https://i.pravatar.cc/150?img=6" }
  ]);

  const [trainings, setTrainings] = useState([]);

  if (tab === 'main') {
    return <MainMenu onSelect={(view) => setTab(view === 'coachLogin' ? 'login' : 'dashboard')} />;
  }

  if (tab === 'login') {
    return <Login setRole={setRole} setCoach={setCoach} setTab={setTab} onBack={() => setTab('main')} coaches={coaches} />;
  }

  if (tab === 'dashboard') {
    return <Dashboard role={role} coach={coach} setTab={setTab} players={players} setPlayers={setPlayers} coaches={coaches} setCoaches={setCoaches} trainings={trainings} setTrainings={setTrainings} />;
  }

  return null;
}
