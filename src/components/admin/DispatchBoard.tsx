import React, { useMemo, useState } from 'react';
import { CalendarClock, MapPin, Search, UserPlus, X } from 'lucide-react';
import { TIME_SLOTS } from '../../data/mockData';
import { Booking, BookingStatus, MumbaiZone, MumbaiZoneId, Technician } from '../../types';
import { formatInr } from '../../utils/formatters';

interface DispatchBoardProps {
  bookings: Booking[];
  zones: MumbaiZone[];
  technicians: Technician[];
  onAssignTechnician: (bookingId: string, technicianId: string) => void;
  onRescheduleBooking: (bookingId: string, newDate: string, newSlot: string) => void;
  onUpdateStatus: (bookingId: string, status: BookingStatus) => void;
}

const STATUS_OPTIONS: ('All' | BookingStatus)[] = [
  'All',
  'Booked',
  'Technician Assigned',
  'Out for Service',
  'In Progress',
  'Completed',
];

export const DispatchBoard: React.FC<DispatchBoardProps> = ({
  bookings,
  zones,
  technicians,
  onAssignTechnician,
  onRescheduleBooking,
  onUpdateStatus,
}) => {
  const [zoneFilter, setZoneFilter] = useState<'all' | MumbaiZoneId>('all');
  const [statusFilter, setStatusFilter] = useState<'All' | BookingStatus>('All');
  const [dateFilter, setDateFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const [assignModalBooking, setAssignModalBooking] = useState<Booking | null>(null);
  const [rescheduleModalBooking, setRescheduleModalBooking] = useState<Booking | null>(null);
  const [nextDate, setNextDate] = useState('');
  const [nextSlot, setNextSlot] = useState(TIME_SLOTS[0]);

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (zoneFilter !== 'all' && b.zoneId !== zoneFilter) return false;
      if (statusFilter !== 'All' && b.status !== statusFilter) return false;
      if (dateFilter && b.scheduledDate !== dateFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hit =
          b.id.toLowerCase().includes(q) ||
          b.customerName.toLowerCase().includes(q) ||
          b.locality.toLowerCase().includes(q) ||
          b.serviceName.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [bookings, zoneFilter, statusFilter, dateFilter, searchQuery]);

  const statusCounts = useMemo(() => {
    return {
      total: bookings.length,
      unassigned: bookings.filter((b) => !b.assignedTechnicianId && b.status === 'Booked').length,
      inProgress: bookings.filter((b) => b.status === 'In Progress' || b.status === 'Out for Service')
        .length,
      completed: bookings.filter((b) => b.status === 'Completed').length,
    };
  }, [bookings]);

  const statusTone = (status: BookingStatus) => {
    if (status === 'Completed') return 'text-emerald-700';
    if (status === 'In Progress' || status === 'Out for Service') return 'text-amber-700';
    if (status === 'Booked') return 'text-red-700';
    return 'text-slate-700';
  };

  return (
    <div className="space-y-6">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Total Active Queue</p>
          <p className="text-2xl font-mono font-bold text-slate-900 tabular-nums mt-1">
            {statusCounts.total}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Unassigned Bookings</p>
          <p className="text-2xl font-mono font-bold text-red-700 tabular-nums mt-1">
            {statusCounts.unassigned}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">On-Site / En Route</p>
          <p className="text-2xl font-mono font-bold text-amber-700 tabular-nums mt-1">
            {statusCounts.inProgress}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Completed Jobs</p>
          <p className="text-2xl font-mono font-bold text-emerald-700 tabular-nums mt-1">
            {statusCounts.completed}
          </p>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Booking ID, customer, locality..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
          />
        </div>

        <select
          value={zoneFilter}
          onChange={(e) => setZoneFilter(e.target.value as 'all' | MumbaiZoneId)}
          className="px-3 py-2 text-xs font-medium border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
          aria-label="Filter by Mumbai Zone"
        >
          <option value="all">All Mumbai Zones</option>
          {zones.map((z) => (
            <option key={z.id} value={z.id}>
              {z.name}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'All' | BookingStatus)}
          className="px-3 py-2 text-xs font-medium border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
          aria-label="Filter by Status"
        >
          {STATUS_OPTIONS.map((st) => (
            <option key={st} value={st}>
              {st === 'All' ? 'All Statuses' : st}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
          aria-label="Filter by Date"
        />

        {dateFilter && (
          <button
            type="button"
            onClick={() => setDateFilter('')}
            className="text-xs font-medium text-teal-700 hover:underline whitespace-nowrap"
          >
            Clear Date
          </button>
        )}
      </div>

      {/* Master Dispatch Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                <th className="py-3 px-4">Booking &amp; Slot</th>
                <th className="py-3 px-4">Customer &amp; Mumbai Zone</th>
                <th className="py-3 px-4">Service</th>
                <th className="py-3 px-4">Assigned Staff</th>
                <th className="py-3 px-4">Status &amp; OTP</th>
                <th className="py-3 px-4 text-right">Amount</th>
                <th className="py-3 px-4 text-right">Dispatch Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredBookings.map((booking) => {
                const tech = technicians.find((t) => t.id === booking.assignedTechnicianId);
                return (
                  <tr key={booking.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 align-top">
                      <p className="font-mono font-semibold text-slate-900 tabular-nums">
                        {booking.id}
                      </p>
                      <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                        {booking.scheduledDate}
                      </p>
                      <p className="text-xs text-slate-500 whitespace-nowrap">{booking.timeSlot}</p>
                    </td>
                    <td className="py-3.5 px-4 align-top">
                      <p className="font-medium text-slate-900">{booking.customerName}</p>
                      <p className="text-xs text-slate-600 mt-0.5">
                        {booking.locality} · {booking.pincode}
                      </p>
                      {booking.societyNote && (
                        <p className="text-[11px] text-slate-500 mt-0.5 max-w-xs truncate">
                          Note: {booking.societyNote}
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 px-4 align-top">
                      <p className="font-medium text-slate-900">{booking.serviceName}</p>
                      {booking.addonNames.length > 0 && (
                        <p className="text-xs text-slate-500 mt-0.5">
                          +{booking.addonNames.length} add-on(s)
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 px-4 align-top">
                      {tech ? (
                        <div>
                          <p className="font-medium text-slate-900">{tech.name}</p>
                          <p className="text-xs text-slate-500 font-mono">{tech.id}</p>
                        </div>
                      ) : (
                        <span className="text-xs font-medium text-red-700">Unassigned</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 align-top">
                      <select
                        value={booking.status}
                        onChange={(e) => onUpdateStatus(booking.id, e.target.value as BookingStatus)}
                        className={`text-xs font-semibold bg-transparent border border-slate-200 rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-teal-700 ${statusTone(
                          booking.status
                        )}`}
                      >
                        {STATUS_OPTIONS.filter((s) => s !== 'All').map((st) => (
                          <option key={st} value={st} className="text-slate-900">
                            {st}
                          </option>
                        ))}
                      </select>
                      <p className="text-[11px] font-mono text-slate-500 tabular-nums mt-1">
                        Start OTP: {booking.startOtp} {booking.otpVerified ? '(Verified)' : ''}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 align-top text-right">
                      <p className="font-mono font-semibold text-slate-900 tabular-nums">
                        {formatInr(booking.totalAmount)}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">{booking.paymentStatus}</p>
                    </td>
                    <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setAssignModalBooking(booking)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>{tech ? 'Reassign' : 'Assign'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRescheduleModalBooking(booking);
                            setNextDate(booking.scheduledDate);
                            setNextSlot(booking.timeSlot);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                        >
                          <CalendarClock className="w-3.5 h-3.5" />
                          <span>Reschedule</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredBookings.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-slate-500">
                    No bookings found matching the active filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 1-Click Technician Assignment Modal */}
      {assignModalBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-xl max-h-[85vh] overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Assign Technician · {assignModalBooking.id}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {assignModalBooking.serviceName} in {assignModalBooking.locality}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAssignModalBooking(null)}
                className="p-2 text-slate-500 hover:text-slate-900 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-3">
              {technicians.map((tech) => {
                const isZoneMatch = tech.homeZoneId === assignModalBooking.zoneId;
                const isAssigned = assignModalBooking.assignedTechnicianId === tech.id;
                return (
                  <div
                    key={tech.id}
                    className={`p-4 rounded-xl border flex flex-wrap items-center justify-between gap-4 ${
                      isAssigned
                        ? 'border-teal-700 bg-teal-50/40'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                        <span>{tech.name}</span>
                        <span className="font-mono text-xs text-slate-500">· {tech.id}</span>
                        {isZoneMatch && (
                          <span className="text-xs font-medium text-teal-700">· Zone Match</span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>{tech.currentLocation}</span>
                      </p>
                      <p className="text-xs text-slate-500">
                        Skills: {tech.skills.join(' · ')}
                      </p>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-xs font-mono font-semibold text-slate-900 tabular-nums">
                          {tech.activeWorkload}/{tech.maxDailyJobs} jobs
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {tech.punchedInToday ? 'Punched In' : 'Not Punched In'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onAssignTechnician(assignModalBooking.id, tech.id);
                          setAssignModalBooking(null);
                        }}
                        className="px-3.5 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap"
                      >
                        {isAssigned ? 'Assigned' : '1-Click Assign'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleModalBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 space-y-5 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">
                Reschedule {rescheduleModalBooking.id}
              </h3>
              <button
                type="button"
                onClick={() => setRescheduleModalBooking(null)}
                className="p-1.5 text-slate-500 hover:text-slate-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">New Date</label>
                <input
                  type="date"
                  value={nextDate}
                  onChange={(e) => setNextDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  New Arrival Window
                </label>
                <select
                  value={nextSlot}
                  onChange={(e) => setNextSlot(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRescheduleModalBooking(null)}
                className="px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onRescheduleBooking(rescheduleModalBooking.id, nextDate, nextSlot);
                  setRescheduleModalBooking(null);
                }}
                className="px-4 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800"
              >
                Save Schedule
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
