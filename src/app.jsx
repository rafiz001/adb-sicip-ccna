import React, { useState, useEffect, useMemo } from 'react';
import { createRoot } from 'react-dom/client';

    const FALLBACK_ROUTINE = {
      "program": "VU-SICIP Vendor Certification Training Project",
      "institution": "Varendra University",
      "timezone": "Asia/Dhaka (UTC+6)",
      "courses": [
        { "id": "ccna", "name": "CCNA", "room": "Room-104", "weekly_hours": 15.0, "days": ["Saturday","Sunday","Monday","Wednesday","Friday"] },
        { "id": "jp_batch_1", "name": "Japanese Language Course (Batch 1)", "room": "Room-109", "format": "8 hours in person + 2 hours online", "weekly_hours": 10.0, "days": ["Saturday","Sunday","Monday","Wednesday","Thursday"] }
      ],
      "summary": { "total_weekly_hours": 25.0, "ccna_hours": 15.0, "language_hours": 10.0, "day_off": "Tuesday", "notes": "No Japanese Language online/offline classes on Friday." },
      "schedule": [
        { "day": "Saturday", "is_day_off": false, "classes": [
          { "course_id": "ccna", "course": "CCNA", "activity": "Morning session", "start_time": "10:00", "end_time": "13:00", "display_time": "10:00 AM - 1:00 PM", "duration_hours": 3.0, "location": "Room-104", "mode": "In person" },
          { "course_id": "jp_batch_1", "course": "Japanese Language", "batch": "Batch 1", "activity": "New lessons", "start_time": "14:00", "end_time": "16:00", "display_time": "2:00 PM - 4:00 PM", "duration_hours": 2.0, "location": "Room-109", "mode": "In person" },
          { "course_id": "ccna", "course": "CCNA", "activity": "Afternoon session", "start_time": "16:00", "end_time": "17:00", "display_time": "4:00 PM - 5:00 PM", "duration_hours": 1.0, "location": "Room-104", "mode": "In person" }
        ]},
        { "day": "Sunday", "is_day_off": false, "classes": [
          { "course_id": "jp_batch_1", "course": "Japanese Language", "batch": "Batch 1", "activity": "New lessons", "start_time": "17:00", "end_time": "19:00", "display_time": "5:00 PM - 7:00 PM", "duration_hours": 2.0, "location": "Room-109", "mode": "In person" },
          { "course_id": "ccna", "course": "CCNA", "activity": "Evening session", "start_time": "19:00", "end_time": "21:00", "display_time": "7:00 PM - 9:00 PM", "duration_hours": 2.0, "location": "Room-104", "mode": "In person" }
        ]},
        { "day": "Monday", "is_day_off": false, "classes": [
          { "course_id": "jp_batch_1", "course": "Japanese Language", "batch": "Batch 1", "activity": "New lessons", "start_time": "17:00", "end_time": "19:00", "display_time": "5:00 PM - 7:00 PM", "duration_hours": 2.0, "location": "Room-109", "mode": "In person" },
          { "course_id": "ccna", "course": "CCNA", "activity": "Evening session", "start_time": "19:00", "end_time": "21:00", "display_time": "7:00 PM - 9:00 PM", "duration_hours": 2.0, "location": "Room-104", "mode": "In person" }
        ]},
        { "day": "Tuesday", "is_day_off": true, "classes": [] },
        { "day": "Wednesday", "is_day_off": false, "classes": [
          { "course_id": "jp_batch_1", "course": "Japanese Language", "batch": "Batch 1", "activity": "Practice and review", "start_time": "17:00", "end_time": "19:00", "display_time": "5:00 PM - 7:00 PM", "duration_hours": 2.0, "location": "Room-109", "mode": "In person" },
          { "course_id": "ccna", "course": "CCNA", "activity": "Evening session", "start_time": "19:00", "end_time": "21:00", "display_time": "7:00 PM - 9:00 PM", "duration_hours": 2.0, "location": "Room-104", "mode": "In person" }
        ]},
        { "day": "Thursday", "is_day_off": false, "classes": [
          { "course_id": "jp_batch_1", "course": "Japanese Language", "batch": "Batch 1", "activity": "Joint test and review", "start_time": "19:00", "end_time": "21:00", "display_time": "7:00 PM - 9:00 PM", "duration_hours": 2.0, "location": "Online (Both batches)", "mode": "Online" }
        ]},
        { "day": "Friday", "is_day_off": false, "classes": [
          { "course_id": "ccna", "course": "CCNA", "activity": "Morning session", "start_time": "10:00", "end_time": "12:30", "display_time": "10:00 AM - 12:30 PM", "duration_hours": 2.5, "location": "Room-104", "mode": "In person" },
          { "course_id": "ccna", "course": "CCNA", "activity": "Afternoon session", "start_time": "14:30", "end_time": "17:00", "display_time": "2:30 PM - 5:00 PM", "duration_hours": 2.5, "location": "Room-104", "mode": "In person" }
        ]}
      ]
    };

    const DAY_ORDER = ["Friday","Saturday","Sunday","Monday","Tuesday","Wednesday","Thursday"];
    const DAY_SHORT = { Saturday:"Sat", Sunday:"Sun", Monday:"Mon", Tuesday:"Tue", Wednesday:"Wed", Thursday:"Thu", Friday:"Fri" };

    const courseMeta = {
      ccna: {
        label: "CCNA",
        short: "CCNA",
        color: "indigo",
        dot: "bg-indigo-500",
        badge: "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300",
        card: "border-indigo-200 dark:border-indigo-500/30 bg-white dark:bg-slate-900",
        accent: "bg-indigo-500",
        soft: "bg-indigo-50 dark:bg-indigo-500/10",
        text: "text-indigo-600 dark:text-indigo-400",
        ring: "ring-indigo-400",
        icon: "network"
      },
      jp_batch_1: {
        label: "Japanese",
        short: "Japanese",
        color: "rose",
        dot: "bg-rose-500",
        badge: "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
        card: "border-rose-200 dark:border-rose-500/30 bg-white dark:bg-slate-900",
        accent: "bg-rose-500",
        soft: "bg-rose-50 dark:bg-rose-500/10",
        text: "text-rose-600 dark:text-rose-400",
        ring: "ring-rose-400",
        icon: "language"
      }
    };

    function CourseIcon({ type, className = "w-4 h-4" }) {
      if (type === 'network') {
        return (
          <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="9" y="3" width="6" height="6" rx="1.5" />
            <rect x="3" y="15" width="6" height="6" rx="1.5" />
            <rect x="15" y="15" width="6" height="6" rx="1.5" />
            <path d="M12 9v3m0 0-4 3m4-3 4 3" />
          </svg>
        );
      }
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 6h10a4 4 0 0 1 4 4v8H8a4 4 0 0 0-4 4V6z" />
          <path d="M4 18a4 4 0 0 1 4-4h10" />
          <path d="M8 10h5" />
        </svg>
      );
    }

    function getMeta(id) { return courseMeta[id] || courseMeta.ccna; }

    function useTheme() {
      const [theme, setTheme] = useState(() => {
        const stored = localStorage.getItem('theme');
        if (stored) return stored;
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      });
      useEffect(() => {
        const root = document.documentElement;
        root.classList.add('theme-transition');
        const dark = theme === 'dark';
        root.classList.toggle('dark', dark);
        localStorage.setItem('theme', theme);
        // keep PWA/browser theme color dark to match the app's dark background
      }, [theme]);
      // listen to system changes only if no manual override? we'll keep manual override.
      return [theme, setTheme];
    }

    function formatDuration(h) {
      if (Number.isInteger(h)) return h + (h === 1 ? " hr" : " hrs");
      return h + " hrs";
    }

    function ModePill({ mode }) {
      const isOnline = mode && mode.toLowerCase().includes('online');
      return (
        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wide ${isOnline ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' : 'bg-slate-100 text-slate-600 dark:bg-slate-700/60 dark:text-slate-300'}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-emerald-500' : 'bg-slate-400'}`}></span>
          {mode}
        </span>
      );
    }

    function ClassCard({ cls, compact=false }) {
      const m = getMeta(cls.course_id);
      return (
        <div className={`relative group rounded-xl border ${m.card} shadow-soft hover:shadow-glow transition-all duration-200 overflow-hidden print-break ${compact ? 'p-3' : 'p-4'}`}>
          <div className={`absolute left-0 top-0 bottom-0 w-1 ${m.accent}`}></div>
          <div className="flex items-start justify-between gap-3 pl-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-1.5">
                <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-bold ${m.badge}`}>
                  <CourseIcon type={m.icon} className="w-3.5 h-3.5" />{m.label}
                </span>
                <ModePill mode={cls.mode} />
              </div>
              <p className={`font-semibold text-slate-800 dark:text-slate-100 ${compact ? 'text-sm' : 'text-[15px]'} leading-snug`}>
                {cls.activity}
              </p>
              <div className={`mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 ${compact ? 'text-[11px]' : 'text-xs'} text-slate-500 dark:text-slate-400`}>
                <span className="inline-flex items-center gap-1.5">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>
                  <span className="font-medium text-slate-700 dark:text-slate-200">{cls.display_time}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>
                  {cls.location}
                </span>
              </div>
            </div>
            <div className={`shrink-0 text-right ${compact ? '' : ''}`}>
              <div className={`inline-flex items-center justify-center rounded-lg ${m.soft} ${m.text} font-bold ${compact ? 'text-xs px-2 py-1.5 min-w-[2.8rem]' : 'text-sm px-2.5 py-2 min-w-[3.2rem]'}`}>
                {formatDuration(cls.duration_hours)}
              </div>
            </div>
          </div>
        </div>
      );
    }
    function DaySection({ day, isToday, filterCourse }) {
      const classes = filterCourse === 'all' ? day.classes : day.classes.filter(c => c.course_id === filterCourse);
      const total = classes.reduce((s,c) => s + c.duration_hours, 0);
      return (
        <div className={`print-break rounded-2xl border ${isToday ? 'border-indigo-300 dark:border-indigo-500/40 shadow-glow' : 'border-slate-200/80 dark:border-slate-800'} bg-white/70 dark:bg-slate-900/60 glass overflow-hidden`}>
          <div className={`px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 border-b ${isToday ? 'bg-indigo-50/80 dark:bg-indigo-500/10 border-indigo-100 dark:border-indigo-500/20' : 'bg-slate-50/80 dark:bg-slate-800/40 border-slate-100 dark:border-slate-800'}`}>
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm ${day.is_day_off ? 'bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400' : isToday ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'}`}>
                {DAY_SHORT[day.day].slice(0,2)}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-slate-900 dark:text-white">{day.day}</h3>
                  {isToday && <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-600 text-white">Today</span>}
                  {day.is_day_off && <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">Day off</span>}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {day.is_day_off ? 'No classes scheduled' : `${classes.length} class${classes.length !== 1 ? 'es' : ''} · ${formatDuration(total)}`}
                </p>
              </div>
            </div>
          </div>
          <div className="p-4 sm:p-5">
            {classes.length === 0 ? (
              <div className="py-6 flex flex-col items-center justify-center text-center">
                <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-3">
                  <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path d="M8 7V3m8 4V3M4 11h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/></svg>
                </div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{day.is_day_off ? 'Take a break — it\'s your day off.' : 'No classes for the selected filter.'}</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{day.is_day_off ? 'Recharge for the rest of the week.' : 'Try selecting another course.'}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {classes.map((cls, i) => <ClassCard key={i} cls={cls} />)}
              </div>
            )}
          </div>
        </div>
      );
    }

    function DayWiseView({ schedule, todayName, filterCourse }) {
      const [activeDay, setActiveDay] = useState(todayName && DAY_ORDER.includes(todayName) ? todayName : 'Friday');
      const day = schedule.find(d => d.day === activeDay);
      return (
        <div className="space-y-5">
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
            {schedule.map(d => {
              const active = d.day === activeDay;
              const isToday = d.day === todayName;
              const hasClasses = (filterCourse === 'all' ? d.classes : d.classes.filter(c => c.course_id === filterCourse)).length > 0;
              return (
                <button key={d.day} onClick={() => setActiveDay(d.day)}
                  className={`relative shrink-0 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 border ${active ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900 dark:border-white shadow-soft' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-800'}`}>
                  <span className="flex items-center gap-2">
                    {DAY_SHORT[d.day]}
                    {isToday && <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-indigo-300 dark:bg-indigo-500' : 'bg-indigo-500'}`}></span>}
                    {!hasClasses && !d.is_day_off && filterCourse !== 'all' && <span className="text-[10px] opacity-50">·</span>}
                  </span>
                </button>
              );
            })}
          </div>
          {day && <DaySection day={day} isToday={day.day === todayName} filterCourse={filterCourse} />}
        </div>
      );
    }

    function WeekListView({ schedule, todayName, filterCourse }) {
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {schedule.map(day => (
            <DaySection key={day.day} day={day} isToday={day.day === todayName} filterCourse={filterCourse} />
          ))}
        </div>
      );
    }

    function WeekTableView({ schedule, todayName, filterCourse }) {
      // Build time slots from all classes
      const slots = [];
      const seen = new Set();
      schedule.forEach(d => d.classes.forEach(c => {
        const key = c.start_time + '-' + c.end_time;
        if (!seen.has(key)) { seen.add(key); slots.push({ start: c.start_time, end: c.end_time, label: c.display_time }); }
      }));
      slots.sort((a,b) => a.start.localeCompare(b.start));
      // Group into morning/afternoon/evening by start
      const rows = slots;

      const findClass = (day, slot) => {
        const cls = day.classes.find(c => c.start_time === slot.start && c.end_time === slot.end);
        if (!cls) return null;
        if (filterCourse !== 'all' && cls.course_id !== filterCourse) return 'filtered';
        return cls;
      };

      return (
        <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 glass overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50/90 dark:bg-slate-800/60">
                  <th className="text-left px-4 py-3.5 font-semibold text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 w-40 sticky left-0 bg-slate-50/95 dark:bg-slate-800/90 z-10">Time</th>
                  {schedule.map(d => {
                    const isToday = d.day === todayName;
                    return (
                      <th key={d.day} className={`px-3 py-3.5 font-semibold border-b border-slate-200 dark:border-slate-800 text-center min-w-[120px] ${isToday ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50/60 dark:bg-indigo-500/10' : 'text-slate-600 dark:text-slate-300'}`}>
                        <div className="flex flex-col items-center gap-0.5">
                          <span>{d.day}</span>
                          {isToday && <span className="text-[9px] font-bold uppercase tracking-wider text-indigo-500">Today</span>}
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {rows.map((slot, ri) => (
                  <tr key={ri} className="border-b border-slate-100 dark:border-slate-800/80 last:border-b-0">
                    <td className="px-4 py-3 align-top sticky left-0 bg-white/95 dark:bg-slate-900/95 z-10 border-r border-slate-100 dark:border-slate-800">
                      <div className="font-semibold text-slate-700 dark:text-slate-200 text-xs whitespace-nowrap">{slot.label}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{slot.start} - {slot.end}</div>
                    </td>
                    {schedule.map(d => {
                      const isToday = d.day === todayName;
                      if (d.is_day_off) {
                        if (ri === 0) {
                          return (
                            <td key={d.day} rowSpan={rows.length} className="px-3 py-4 align-middle text-center bg-amber-50/40 dark:bg-amber-500/5">
                              <div className="inline-flex flex-col items-center gap-1 text-amber-600 dark:text-amber-400">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path d="M12 3v2m6.36.64-1.42 1.42M21 12h-2M6.34 6.34 4.92 4.92M5 12H3m3.34 5.66-1.42 1.42M12 19v2m6.36-3.34-1.42-1.42M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/></svg>
                                <span className="text-xs font-semibold">Day Off</span>
                              </div>
                            </td>
                          );
                        }
                        return null;
                      }
                      const found = findClass(d, slot);
                      return (
                        <td key={d.day} className={`px-2 py-2 align-top ${isToday ? 'bg-indigo-50/20 dark:bg-indigo-500/5' : ''}`}>
                          {found && found !== 'filtered' ? (
                            <div className={`rounded-lg border px-2.5 py-2 ${getMeta(found.course_id).card} border-l-0 relative overflow-hidden`}>
                              <div className={`absolute left-0 top-0 bottom-0 w-1 ${getMeta(found.course_id).accent}`}></div>
                              <div className="pl-1.5">
                                <div className="flex items-center gap-1.5 mb-1">
                                  <span className={`w-1.5 h-1.5 rounded-full ${getMeta(found.course_id).dot}`}></span>
                                  <span className={`text-[11px] font-bold ${getMeta(found.course_id).text}`}>{getMeta(found.course_id).label}</span>
                                </div>
                                <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">{found.activity}</p>
                                <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1.5 flex items-center gap-1">
                                  <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>
                                  <span className="truncate">{found.location}</span>
                                </p>
                              </div>
                            </div>
                          ) : found === 'filtered' ? (
                            <div className="h-full min-h-[52px] rounded-lg border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20"></div>
                          ) : (
                            <div className="h-full min-h-[52px] rounded-lg"></div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span>CCNA (Room-104)</span>
            <span className="inline-flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>Japanese (Room-109 / Online Thu)</span>
            <span className="inline-flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>Tuesday off</span>
          </div>
        </div>
      );
    }
    function StatCard({ icon, label, value, sub, color }) {
      const colors = {
        indigo: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400',
        rose: 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400',
        emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400',
        amber: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400',
      };
      return (
        <div className="bg-white/80 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 shadow-soft">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">{label}</p>
              <p className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">{value}</p>
              {sub && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{sub}</p>}
            </div>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colors[color] || colors.indigo}`}>
              {icon}
            </div>
          </div>
        </div>
      );
    }

    function AgendaView({ schedule, todayName, filterCourse }) {
      // Flat list grouped by day but compact
      return (
        <div className="space-y-3">
          {schedule.map(day => {
            const classes = filterCourse === 'all' ? day.classes : day.classes.filter(c => c.course_id === filterCourse);
            const isToday = day.day === todayName;
            return (
              <div key={day.day} className={`rounded-2xl border ${isToday ? 'border-indigo-300 dark:border-indigo-500/40' : 'border-slate-200/80 dark:border-slate-800'} bg-white/70 dark:bg-slate-900/60 overflow-hidden print-break`}>
                <div className={`px-4 py-3 flex items-center gap-3 ${isToday ? 'bg-indigo-50/70 dark:bg-indigo-500/10' : 'bg-slate-50/70 dark:bg-slate-800/30'} border-b border-slate-100 dark:border-slate-800`}>
                  <span className={`text-sm font-bold ${isToday ? 'text-indigo-700 dark:text-indigo-300' : 'text-slate-800 dark:text-slate-100'}`}>{day.day}</span>
                  {isToday && <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-600 text-white">Today</span>}
                  <span className="ml-auto text-xs text-slate-500 dark:text-slate-400">
                    {day.is_day_off ? 'Day off' : `${classes.length} class${classes.length !== 1 ? 'es' : ''}`}
                  </span>
                </div>
                {day.is_day_off ? (
                  <div className="px-4 py-4 text-sm text-slate-500 dark:text-slate-400">No classes scheduled.</div>
                ) : classes.length === 0 ? (
                  <div className="px-4 py-4 text-sm text-slate-500 dark:text-slate-400">No classes for this filter.</div>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {classes.map((cls, i) => {
                      const m = getMeta(cls.course_id);
                      return (
                        <div key={i} className="px-4 py-3 flex items-center gap-3 sm:gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors">
                          <div className="w-28 sm:w-36 shrink-0">
                            <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">{cls.start_time} - {cls.end_time}</p>
                            <p className="text-[11px] text-slate-400 dark:text-slate-500">{formatDuration(cls.duration_hours)}</p>
                          </div>
                          <div className={`w-1 self-stretch rounded-full ${m.accent} shrink-0`}></div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className={`text-sm font-semibold ${m.text}`}>{m.label}</span>
                              <span className="text-slate-300 dark:text-slate-600">·</span>
                              <span className="text-sm text-slate-700 dark:text-slate-200">{cls.activity}</span>
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{cls.location} · {cls.mode}</p>
                          </div>
                          <div className="hidden sm:block">
                            <ModePill mode={cls.mode} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      );
    }

    function App() {
      const [theme, setTheme] = useTheme();
      const [routine, setRoutine] = useState(FALLBACK_ROUTINE);
      const [source, setSource] = useState('embedded');
      const [view, setView] = useState('week'); // day | week | table | agenda
      const [filterCourse, setFilterCourse] = useState('all');
      const [orientationHint, setOrientationHint] = useState('landscape');
      const [installPrompt, setInstallPrompt] = useState(null);
      const [isInstalled, setIsInstalled] = useState(false);

      useEffect(() => {
        // Load the JSON file so the page reflects ./vu_sicip_routine.json.
        // network-first behavior is handled by the service worker when present.
        fetch('./vu_sicip_routine.json', { cache: 'no-store' })
          .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
          .then(data => {
            if (data && Array.isArray(data.schedule)) {
              setRoutine(data);
              setSource('json');
            }
          })
          .catch(() => {
            // Fallback to embedded/cached-app data (works offline or on file://)
            setSource('embedded');
          });
      }, []);

      useEffect(() => {
        // Register service worker for PWA/offline support.
        if ('serviceWorker' in navigator) {
          let refreshing = false;
          navigator.serviceWorker.addEventListener('controllerchange', () => {
            if (!refreshing) {
              refreshing = true;
              window.location.reload();
            }
          });

          const register = async () => {
            try {
              const reg = await navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' });
              if (reg.waiting) {
                reg.waiting.postMessage({ type: 'SKIP_WAITING' });
              }
              reg.addEventListener('updatefound', () => {
                const nw = reg.installing;
                if (!nw) return;
                nw.addEventListener('statechange', () => {
                  if (nw.state === 'installed' && navigator.serviceWorker.controller) {
                    nw.postMessage({ type: 'SKIP_WAITING' });
                  }
                });
              });
              window.addEventListener('online', () => { reg.update().catch(() => {}); });
              reg.update().catch(() => {});
            } catch (e) {
              // ignore
            }
          };

          if (document.readyState === 'complete') register();
          else window.addEventListener('load', register, { once: true });
        }
      }, []);

      useEffect(() => {
        const checkInstalled = () => {
          const standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
          setIsInstalled(standalone);
        };
        checkInstalled();
        window.addEventListener('appinstalled', checkInstalled);
        const mq = window.matchMedia('(display-mode: standalone)');
        if (mq.addEventListener) mq.addEventListener('change', checkInstalled);
        return () => {
          window.removeEventListener('appinstalled', checkInstalled);
          if (mq.removeEventListener) mq.removeEventListener('change', checkInstalled);
        };
      }, []);

      useEffect(() => {
        const handler = (e) => {
          e.preventDefault();
          setInstallPrompt(e);
        };
        window.addEventListener('beforeinstallprompt', handler);
        return () => window.removeEventListener('beforeinstallprompt', handler);
      }, []);

      const handleInstall = async () => {
        if (!installPrompt) return;
        installPrompt.prompt();
        try { await installPrompt.userChoice; } catch (e) {}
        setInstallPrompt(null);
      };

      const todayName = useMemo(() => {
        const days = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
        // Use Dhaka time
        try {
          const dhaka = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Dhaka' }));
          return days[dhaka.getDay()];
        } catch {
          return days[new Date().getDay()];
        }
      }, []);

      useEffect(() => {
        const update = () => {
          setOrientationHint(window.innerHeight > window.innerWidth ? 'portrait' : 'landscape');
        };
        update();
        window.addEventListener('resize', update);
        return () => window.removeEventListener('resize', update);
      }, []);

      // Default view based on orientation on first load
      useEffect(() => {
        const isPortrait = window.innerHeight > window.innerWidth;
        setView(isPortrait ? 'day' : 'table');
      }, []);

      // Refresh routine when back online (keeps content updated without cache issues)
      useEffect(() => {
        const refresh = () => {
          fetch('./vu_sicip_routine.json', { cache: 'no-store' })
            .then(r => r.ok ? r.json() : Promise.reject())
            .then(data => {
              if (data && Array.isArray(data.schedule)) {
                setRoutine(data);
                setSource('json');
              }
            })
            .catch(() => {});
        };
        window.addEventListener('online', refresh);
        return () => window.removeEventListener('online', refresh);
      }, []);

      const orderedSchedule = useMemo(() => {
        const map = new Map((routine.schedule || []).map(d => [d.day, d]));
        return DAY_ORDER.map(day => map.get(day) || { day, is_day_off: false, classes: [] });
      }, [routine]);

      const views = [
        { id: 'day', label: 'Day', icon: (<svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M8 7V3m8 4V3M4 11h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/><path d="M9 15h6"/></svg>) },
        { id: 'week', label: 'Weekly', icon: (<svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M4 5h16v14H4zM4 10h16M9 10v9"/></svg>) },
        { id: 'table', label: 'Table', icon: (<svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18M9 6v12M15 6v12"/></svg>) },
        { id: 'agenda', label: 'Agenda', icon: (<svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>) },
      ];

      const courses = [
        { id: 'all', label: 'All classes' },
        { id: 'ccna', label: 'CCNA' },
        { id: 'jp_batch_1', label: 'Japanese' },
      ];

      const totalClasses = routine.schedule.reduce((s,d) => s + d.classes.length, 0);

      return (
        <div className="min-h-screen">
          {/* decorative background */}
          <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
            <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-indigo-200/40 dark:bg-indigo-500/10 blur-3xl"></div>
            <div className="absolute top-1/2 -left-24 w-80 h-80 rounded-full bg-rose-200/30 dark:bg-rose-500/10 blur-3xl"></div>
            <div className="absolute bottom-0 right-1/4 w-72 h-72 rounded-full bg-amber-200/20 dark:bg-amber-500/5 blur-3xl"></div>
          </div>

          <header className="sticky top-0 z-30 border-b border-slate-200/70 dark:border-slate-800/80 bg-slate-50/80 dark:bg-slate-950/80 glass no-print">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shadow-soft shrink-0 overflow-hidden">
                    <img src="./logo.png" alt="VU logo" className="w-full h-full object-contain p-0.5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 dark:text-white truncate">CCNA Course</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">Varendra University · {routine.timezone}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400">
                    <span className={`w-2 h-2 rounded-full ${orientationHint === 'portrait' ? 'bg-amber-400' : 'bg-emerald-400'}`}></span>
                    <span className="capitalize">{orientationHint}</span>
                  </div>
                  {!isInstalled && installPrompt && (
                    <button onClick={handleInstall}
                      className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-500 transition-colors shadow-soft"
                      aria-label="Install app" title="Install this routine as an app">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M12 3v12m0 0 4-4m-4 4-4-4M5 17v2h14v-2"/></svg>
                      <span className="hidden sm:inline">Install app</span>
                    </button>
                  )}
                  <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                    className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                    aria-label="Toggle theme" title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
                    {theme === 'dark' ? (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M4.22 4.22l1.77 1.77M17.01 17.01l1.77 1.77M2 12h2.5M19.5 12H22M4.22 19.78l1.77-1.77M17.01 6.99l1.77-1.77"/></svg>
                    ) : (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3c.2 0 .4 0 .6.02A7 7 0 0 0 21 12.17c0 .21.01.41 0 .62z"/></svg>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </header>

          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
            {/* Hero */}
            <section className="mb-6 sm:mb-8">
              <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-100/80 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 text-xs font-semibold mb-4 border border-indigo-200/60 dark:border-indigo-500/20">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                    Class Routine · 2026
                  </div>
                  <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    {routine.program}
                  </h1>
                  <p className="mt-3 text-slate-600 dark:text-slate-400 max-w-2xl text-sm sm:text-base leading-relaxed">
                    Weekly schedule for <span className="font-semibold text-slate-800 dark:text-slate-200">CCNA</span> and <span className="font-semibold text-slate-800 dark:text-slate-200">Japanese Language (Batch 1)</span>. View by day, as a weekly grid, or as a compact agenda.
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 bg-white/70 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 rounded-xl px-4 py-3 self-start">
                  <svg className="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>
                  <span>Today: <span className="font-semibold text-slate-700 dark:text-slate-200">{todayName}</span></span>
                  <span className="text-slate-300 dark:text-slate-600">·</span>
                  <span>{routine.summary.day_off} off</span>
                  <span className="text-slate-300 dark:text-slate-600 hidden sm:inline">·</span>
                  <span className="hidden sm:inline" title={source === 'json' ? 'Loaded from vu_sicip_routine.json' : 'Using embedded/cached data'}>
                    {source === 'json' ? 'Synced with JSON' : 'Offline/Cached'}
                  </span>
                </div>
              </div>
            </section>
            {/* Stats */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
              <StatCard color="indigo" label="Total weekly" value={`${routine.summary.total_weekly_hours} hrs`} sub={`${totalClasses} classes per week`}
                icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h10"/></svg>} />
              <StatCard color="indigo" label="CCNA" value={`${routine.summary.ccna_hours} hrs`} sub="Room-104 · 5 days"
                icon={<CourseIcon type="network" className="w-5 h-5" />} />
              <StatCard color="rose" label="Japanese" value={`${routine.summary.language_hours} hrs`} sub="Room-109 · 1 online"
                icon={<CourseIcon type="language" className="w-5 h-5" />} />
              <StatCard color="amber" label="Day off" value={routine.summary.day_off} sub="Weekly rest day"
                icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M12 3v2m6.36.64-1.42 1.42M21 12h-2M6.34 6.34 4.92 4.92M5 12H3m3.34 5.66-1.42 1.42M12 19v2m6.36-3.34-1.42-1.42M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/></svg>} />
            </section>

            {/* Controls */}
            <section className="mb-5 no-print">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">View</p>
                  <div className="inline-flex flex-wrap gap-1 p-1 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 shadow-soft">
                    {views.map(v => (
                      <button key={v.id} onClick={() => setView(v.id)}
                        className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold transition-all ${view === v.id ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
                        {v.icon}
                        <span>{v.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">Filter</p>
                  <div className="inline-flex flex-wrap gap-2">
                    {courses.map(c => {
                      const active = filterCourse === c.id;
                      const meta = c.id === 'all' ? null : getMeta(c.id);
                      return (
                        <button key={c.id} onClick={() => setFilterCourse(c.id)}
                          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium border transition-all ${active ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900 dark:border-white' : 'bg-white/80 dark:bg-slate-900/70 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'}`}>
                          {meta && <span className={`w-2 h-2 rounded-full ${meta.dot}`}></span>}
                          {c.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
              <p className="mt-3 text-xs text-slate-400 dark:text-slate-500">
                Tip: <span className="font-medium text-slate-500 dark:text-slate-400">Day</span> view is great for portrait/phone. <span className="font-medium text-slate-500 dark:text-slate-400">Table</span> and <span className="font-medium text-slate-500 dark:text-slate-400">Weekly</span> are best in landscape.
              </p>
            </section>

            {/* Main view */}
            <section className="mb-8">
              {view === 'day' && <DayWiseView schedule={orderedSchedule} todayName={todayName} filterCourse={filterCourse} />}
              {view === 'week' && <WeekListView schedule={orderedSchedule} todayName={todayName} filterCourse={filterCourse} />}
              {view === 'table' && <WeekTableView schedule={orderedSchedule} todayName={todayName} filterCourse={filterCourse} />}
              {view === 'agenda' && <AgendaView schedule={orderedSchedule} todayName={todayName} filterCourse={filterCourse} />}
            </section>

            {/* Course details / legend */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              {routine.courses.map(course => {
                const m = getMeta(course.id);
                const dayList = course.days.map(d => DAY_SHORT[d]).join(', ');
                return (
                  <div key={course.id} className={`rounded-2xl border ${m.card} shadow-soft p-5 relative overflow-hidden`}>
                    <div className={`absolute top-0 right-0 w-28 h-28 ${m.soft} rounded-full -mr-10 -mt-10`}></div>
                    <div className="relative">
                      <div className="flex items-center gap-3 mb-3">
                        <div className={`w-10 h-10 rounded-xl ${m.soft} ${m.text} flex items-center justify-center`}><CourseIcon type={m.icon} className="w-5 h-5" /></div>
                        <div>
                          <h3 className="font-bold text-slate-900 dark:text-white">{course.name}</h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{course.room}</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2 text-xs">
                        <span className={`px-2.5 py-1 rounded-md ${m.badge} font-semibold`}>{course.weekly_hours} hrs/week</span>
                        <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 font-medium">{dayList}</span>
                        {course.format && <span className="px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300 font-medium">{course.format}</span>}
                      </div>
                    </div>
                  </div>
                );
              })}
            </section>

            <footer className="pt-4 pb-8 border-t border-slate-200 dark:border-slate-800 text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
              <p>
                <span className="font-semibold text-slate-600 dark:text-slate-300">{routine.institution}</span> · {routine.program}
              </p>
              <p className="flex items-center gap-2">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                {routine.summary.notes}
              </p>
            </footer>
          </main>
        </div>
      );
    }

    const root = createRoot(document.getElementById('root'));
    root.render(<App />);
