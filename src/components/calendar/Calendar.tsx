import { useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { X, Plus, Check, XCircle, Clock, Calendar as CalendarIcon } from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Card, CardBody, CardHeader } from '../ui/Card';
import useEvents, { CalendarEvent } from '../../hooks/useEvents';

// ── Helper ────────────────────────────────────────────────────────────────────
function addOneHour(iso: string): string {
  const d = new Date(iso);
  d.setHours(d.getHours() + 1);
  return d.toISOString().slice(0, 16);
}

function formatDisplay(iso: string): string {
  return new Date(iso).toLocaleString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

// ── Color map ─────────────────────────────────────────────────────────────────
const TYPE_COLORS: Record<CalendarEvent['type'], { bg: string; border: string }> = {
  availability: { bg: '#6366f1', border: '#4f46e5' },
  pending:      { bg: '#f59e0b', border: '#d97706' },
  confirmed:    { bg: '#22c55e', border: '#16a34a' },
};

const TYPE_LABELS: Record<CalendarEvent['type'], string> = {
  availability: '🟣 Availability',
  pending:      '⏳ Pending',
  confirmed:    '✅ Confirmed',
};

// ── Modal types ───────────────────────────────────────────────────────────────
type ModalType = 'addSlot' | 'sendRequest' | 'viewEvent' | null;

interface ModalState {
  type: ModalType;
  event?: CalendarEvent;
  dateStr?: string;
}

// ── Main Component ─────────────────────────────────────────────────────────────
const MeetingCalendar = () => {
  const { events, addEvent, updateEvent, deleteEvent } = useEvents();
  const [modal, setModal] = useState<ModalState>({ type: null });

  // Form state
  const [form, setForm] = useState({
    title: '',
    start: '',
    end: '',
    requesterName: '',
    message: '',
    type: 'availability' as CalendarEvent['type'],
  });

  // Build FullCalendar events array
  const fcEvents = events.map(ev => ({
    id: ev.id,
    title: `${TYPE_LABELS[ev.type].split(' ')[0]} ${ev.title}`,
    start: ev.start,
    end: ev.end,
    backgroundColor: TYPE_COLORS[ev.type].bg,
    borderColor: TYPE_COLORS[ev.type].border,
    extendedProps: { data: ev },
  }));

  // Handlers
  const handleDateClick = (info: any) => {
    setForm({ ...form, title: '', start: info.dateStr + 'T09:00', end: info.dateStr + 'T10:00', type: 'availability' });
    setModal({ type: 'addSlot', dateStr: info.dateStr });
  };

  const handleEventClick = (info: any) => {
    setModal({ type: 'viewEvent', event: info.event.extendedProps.data });
  };

  const saveSlot = () => {
    if (!form.title || !form.start || !form.end) return;
    addEvent({
      id: `ev_${Date.now()}`,
      title: form.title,
      start: form.start,
      end: form.end,
      type: form.type,
      requesterName: form.requesterName || undefined,
      message: form.message || undefined,
    });
    setModal({ type: null });
    setForm({ title: '', start: '', end: '', requesterName: '', message: '', type: 'availability' });
  };

  const handleAccept = (id: string) => {
    updateEvent(id, { type: 'confirmed' });
    setModal({ type: null });
  };

  const handleDecline = (id: string) => {
    deleteEvent(id);
    setModal({ type: null });
  };

  // Derived counts
  const pending   = events.filter(e => e.type === 'pending');
  const confirmed = events.filter(e => e.type === 'confirmed');

  return (
    <div className="space-y-6 animate-fade-in">

      {/* FullCalendar dark-theme overrides */}
      <style>{`
        .fc { color: inherit; }
        .fc-theme-standard td,
        .fc-theme-standard th,
        .fc-theme-standard .fc-scrollgrid { border-color: #e5e7eb !important; }
        .fc .fc-toolbar-title { font-size: 1rem; font-weight: 700; }
        .fc .fc-button {
          background: white !important; border: 1px solid #e5e7eb !important;
          color: #374151 !important; border-radius: 8px !important;
          font-size: 12px !important; box-shadow: none !important;
        }
        .fc .fc-button:hover { background: #f3f4f6 !important; }
        .fc .fc-button-primary:not(:disabled).fc-button-active {
          background: #6366f1 !important; color: white !important;
          border-color: #6366f1 !important;
        }
        .fc-col-header-cell-cushion { color: #6b7280 !important; text-decoration: none !important; font-size: 12px; }
        .fc-daygrid-day-number { color: #374151 !important; text-decoration: none !important; }
        .fc-daygrid-day.fc-day-today { background: #eef2ff !important; }
        .fc-event { border-radius: 6px !important; font-size: 11px !important; padding: 2px 4px !important; cursor: pointer; }
      `}</style>

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Meeting Scheduler</h1>
          <p className="text-gray-600">Manage availability and meeting requests</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            leftIcon={<Plus size={16} />}
            onClick={() => {
              const now = new Date().toISOString().slice(0, 16);
              setForm({ ...form, title: '', start: now, end: addOneHour(now), type: 'pending', requesterName: '', message: '' });
              setModal({ type: 'sendRequest' });
            }}
          >
            Send Request
          </Button>
          <Button
            leftIcon={<Plus size={16} />}
            onClick={() => {
              const now = new Date().toISOString().slice(0, 16);
              setForm({ ...form, title: 'Available', start: now, end: addOneHour(now), type: 'availability' });
              setModal({ type: 'addSlot' });
            }}
          >
            Add Availability
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Availability Slots', value: events.filter(e => e.type === 'availability').length, color: 'bg-indigo-50 border-indigo-100', textColor: 'text-indigo-700', dot: 'bg-indigo-500' },
          { label: 'Pending Requests',   value: pending.length,   color: 'bg-amber-50 border-amber-100',   textColor: 'text-amber-700',   dot: 'bg-amber-500'  },
          { label: 'Confirmed Meetings', value: confirmed.length, color: 'bg-green-50 border-green-100',   textColor: 'text-green-700',   dot: 'bg-green-500'  },
        ].map(({ label, value, color, textColor, dot }) => (
          <Card key={label} className={`border ${color}`}>
            <CardBody>
              <div className="flex items-center gap-3">
                <span className={`w-3 h-3 rounded-full ${dot}`} />
                <div>
                  <p className={`text-sm font-medium ${textColor}`}>{label}</p>
                  <h3 className={`text-2xl font-bold ${textColor}`}>{value}</h3>
                </div>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Calendar */}
        <div className="lg:col-span-2">
          <Card>
            <CardBody>
              <FullCalendar
                plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                initialView="dayGridMonth"
                headerToolbar={{ left: 'prev,next today', center: 'title', right: 'dayGridMonth,timeGridWeek,timeGridDay' }}
                events={fcEvents}
                dateClick={handleDateClick}
                eventClick={handleEventClick}
                height="500px"
                editable={true}
                selectable={true}
              />
              {/* Legend */}
              <div className="flex gap-4 mt-3 flex-wrap">
                {(Object.entries(TYPE_COLORS) as [CalendarEvent['type'], any][]).map(([type, colors]) => (
                  <div key={type} className="flex items-center gap-1.5 text-xs text-gray-500">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ background: colors.bg }} />
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Side panel */}
        <div className="space-y-4">

          {/* Pending requests */}
          <Card>
            <CardHeader className="flex justify-between items-center">
              <h2 className="text-base font-semibold text-gray-900">Pending Requests</h2>
              <Badge variant="warning">{pending.length}</Badge>
            </CardHeader>
            <CardBody>
              {pending.length === 0 ? (
                <div className="text-center py-6 text-gray-400 text-sm">No pending requests 🎉</div>
              ) : (
                <div className="space-y-3">
                  {pending.map(ev => (
                    <div key={ev.id} className="p-3 bg-amber-50 border border-amber-200 rounded-xl">
                      <p className="font-semibold text-gray-900 text-sm">{ev.requesterName || 'Unknown'}</p>
                      <p className="text-xs text-gray-500 mb-1">{ev.title}</p>
                      <p className="text-xs text-gray-400 mb-2 flex items-center gap-1">
                        <Clock size={11} /> {formatDisplay(ev.start)}
                      </p>
                      {ev.message && <p className="text-xs text-gray-600 italic mb-2">"{ev.message}"</p>}
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleAccept(ev.id)}
                          className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg bg-green-600 text-white text-xs font-semibold hover:bg-green-700 transition-colors"
                        >
                          <Check size={12} /> Accept
                        </button>
                        <button
                          onClick={() => handleDecline(ev.id)}
                          className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg bg-red-100 text-red-700 text-xs font-semibold hover:bg-red-200 transition-colors"
                        >
                          <XCircle size={12} /> Decline
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>

          {/* Confirmed meetings */}
          <Card>
            <CardHeader className="flex justify-between items-center">
              <h2 className="text-base font-semibold text-gray-900">Confirmed Meetings</h2>
              <Badge variant="success">{confirmed.length}</Badge>
            </CardHeader>
            <CardBody>
              {confirmed.length === 0 ? (
                <div className="text-center py-6 text-gray-400 text-sm">No confirmed meetings yet</div>
              ) : (
                <div className="space-y-2">
                  {confirmed.map(ev => (
                    <div key={ev.id} className="flex items-center gap-3 py-2 border-b border-gray-100 last:border-0">
                      <div className="w-2 h-2 rounded-full bg-green-500 flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{ev.title}</p>
                        <p className="text-xs text-gray-400">{formatDisplay(ev.start)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      </div>

      {/* ── Modals ──────────────────────────────────────────────────────────── */}
      {modal.type && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setModal({ type: null })}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6"
            onClick={e => e.stopPropagation()}
          >
            {/* Add Availability Slot */}
            {modal.type === 'addSlot' && (
              <>
                <ModalHeader title="🟣 Add Availability Slot" onClose={() => setModal({ type: null })} />
                <div className="space-y-3">
                  <FormField label="Slot Title">
                    <input className={inputCls} placeholder="e.g. Open for meetings"
                      value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
                  </FormField>
                  <FormField label="Start">
                    <input type="datetime-local" className={inputCls}
                      value={form.start} onChange={e => setForm({ ...form, start: e.target.value, end: addOneHour(e.target.value) })} />
                  </FormField>
                  <FormField label="End">
                    <input type="datetime-local" className={inputCls}
                      value={form.end} onChange={e => setForm({ ...form, end: e.target.value })} />
                  </FormField>
                  <div className="flex gap-2 pt-2">
                    <Button className="flex-1" onClick={saveSlot}>Save Slot</Button>
                    <Button variant="outline" className="flex-1" onClick={() => setModal({ type: null })}>Cancel</Button>
                  </div>
                </div>
              </>
            )}

            {/* Send Meeting Request */}
            {modal.type === 'sendRequest' && (
              <>
                <ModalHeader title="📨 Send Meeting Request" onClose={() => setModal({ type: null })} />
                <div className="space-y-3">
                  <FormField label="Recipient Name">
                    <input className={inputCls} placeholder="e.g. Ahmed Raza"
                      value={form.requesterName} onChange={e => setForm({ ...form, requesterName: e.target.value })} />
                  </FormField>
                  <FormField label="Meeting Topic">
                    <input className={inputCls} placeholder="e.g. Investment Discussion"
                      value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
                  </FormField>
                  <FormField label="Proposed Date & Time">
                    <input type="datetime-local" className={inputCls}
                      value={form.start} onChange={e => setForm({ ...form, start: e.target.value, end: addOneHour(e.target.value) })} />
                  </FormField>
                  <FormField label="Message (optional)">
                    <textarea className={`${inputCls} resize-none`} rows={2} placeholder="Short note..."
                      value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} />
                  </FormField>
                  <div className="flex gap-2 pt-2">
                    <Button className="flex-1" onClick={saveSlot}>Send Request</Button>
                    <Button variant="outline" className="flex-1" onClick={() => setModal({ type: null })}>Cancel</Button>
                  </div>
                </div>
              </>
            )}

            {/* View Event */}
            {modal.type === 'viewEvent' && modal.event && (
              <>
                <ModalHeader title="📋 Meeting Details" onClose={() => setModal({ type: null })} />
                <div className="space-y-3">
                  {[
                    ['Title',   modal.event.title],
                    ['Type',    modal.event.type],
                    ['From',    modal.event.requesterName || '—'],
                    ['Start',   formatDisplay(modal.event.start)],
                    ['End',     formatDisplay(modal.event.end)],
                    ['Message', modal.event.message || '—'],
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between py-2 border-b border-gray-100 last:border-0">
                      <span className="text-sm text-gray-500">{k}</span>
                      <span className="text-sm font-medium text-gray-900">
                        {k === 'Type'
                          ? <Badge variant={modal.event!.type === 'confirmed' ? 'success' : modal.event!.type === 'pending' ? 'warning' : 'primary'}>{v}</Badge>
                          : v}
                      </span>
                    </div>
                  ))}
                  {modal.event.type === 'pending' && (
                    <div className="flex gap-2 pt-2">
                      <button onClick={() => handleAccept(modal.event!.id)}
                        className="flex-1 py-2 rounded-xl bg-green-600 text-white text-sm font-semibold hover:bg-green-700 transition-colors">
                        ✓ Accept
                      </button>
                      <button onClick={() => handleDecline(modal.event!.id)}
                        className="flex-1 py-2 rounded-xl bg-red-100 text-red-700 text-sm font-semibold hover:bg-red-200 transition-colors">
                        ✗ Decline
                      </button>
                    </div>
                  )}
                  {modal.event.type !== 'pending' && (
                    <div className="flex gap-2 pt-2">
                      <Button variant="outline" className="flex-1" onClick={() => setModal({ type: null })}>Close</Button>
                      <button onClick={() => { deleteEvent(modal.event!.id); setModal({ type: null }); }}
                        className="flex-1 py-2 rounded-xl bg-red-50 text-red-600 text-sm font-semibold hover:bg-red-100 transition-colors">
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// ── Small helper components ───────────────────────────────────────────────────
const inputCls = "w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent";

const ModalHeader = ({ title, onClose }: { title: string; onClose: () => void }) => (
  <div className="flex justify-between items-center mb-4">
    <h3 className="text-lg font-bold text-gray-900">{title}</h3>
    <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600">
      <X size={18} />
    </button>
  </div>
);

const FormField = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div>
    <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
    {children}
  </div>
);

export default MeetingCalendar;