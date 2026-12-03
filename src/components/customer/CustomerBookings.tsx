import React, { useState } from 'react';
import {
  CheckCircle2,
  FileText,
  KeyRound,
  RefreshCw,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { Booking, BookingStatus, Technician } from '../../types';
import { formatInr } from '../../utils/formatters';
import { ImgWithFallback } from '../common/ImgWithFallback';

interface CustomerBookingsProps {
  bookings: Booking[];
  technicians: Technician[];
  onViewInvoice: (booking: Booking) => void;
  onBookAgain: (serviceId: string) => void;
  onRateBooking: (bookingId: string, rating: number) => void;
}

const STAGES: BookingStatus[] = [
  'Booked',
  'Technician Assigned',
  'Out for Service',
  'In Progress',
  'Completed',
];

export const CustomerBookings: React.FC<CustomerBookingsProps> = ({
  bookings,
  technicians,
  onViewInvoice,
  onBookAgain,
  onRateBooking,
}) => {
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');

  const filtered = bookings.filter((b) => {
    if (filter === 'active') return b.status !== 'Completed';
    if (filter === 'completed') return b.status === 'Completed';
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-900">
            My Bookings &amp; Live Tracking
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Track your cleaner’s arrival, share your 4-digit start code, and view Before &amp; After photos.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'active', label: 'Active' },
              { id: 'completed', label: 'Completed' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                filter === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
          <p className="text-sm font-medium text-slate-900">No bookings match this filter</p>
          <p className="text-xs text-slate-500 mt-1">Switch filters or create a new Mumbai cleaning booking.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {filtered.map((booking) => {
            const tech = technicians.find((t) => t.id === booking.assignedTechnicianId);
            const currentStageIndex = STAGES.indexOf(booking.status);

            return (
              <article
                key={booking.id}
                className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6"
              >
                {/* Header */}
                <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-100">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-semibold text-slate-800">{booking.id}</span>
                      <span aria-hidden="true">·</span>
                      <span>{booking.scheduledDate}</span>
                      <span aria-hidden="true">·</span>
                      <span>{booking.timeSlot}</span>
                    </div>
                    <h2 className="text-lg font-display font-semibold text-slate-900 mt-1">
                      {booking.serviceName}
                    </h2>
                    <p className="text-xs text-slate-600 mt-1">
                      {booking.addressLine}, {booking.locality} - {booking.pincode}
                    </p>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="text-lg font-mono font-bold text-slate-900 tabular-nums">
                      {formatInr(booking.totalAmount)}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {booking.status} · {booking.paymentStatus}
                    </p>
                  </div>
                </div>

                {/* 5-Stage Live Status Stepper */}
                <div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {STAGES.map((stage, idx) => {
                      const reached = idx <= currentStageIndex;
                      const isCurrent = idx === currentStageIndex;
                      return (
                        <div
                          key={stage}
                          className={`p-3 rounded-lg border text-xs ${
                            isCurrent
                              ? 'bg-teal-50/70 border-teal-700 text-teal-950 font-semibold'
                              : reached
                              ? 'bg-slate-50 border-slate-200 text-slate-800'
                              : 'bg-white border-slate-100 text-slate-400'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono tabular-nums">0{idx + 1}</span>
                            {reached && <CheckCircle2 className="w-3.5 h-3.5 text-teal-700" />}
                          </div>
                          <p className="mt-1.5 leading-snug">{stage}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* OTP & Technician KYC Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* 4-Digit Job Start OTP */}
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                        <KeyRound className="w-3.5 h-3.5 text-teal-700" />
                        <span>4-Digit Safety Start Code (OTP)</span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        {booking.otpVerified
                          ? `Verified at arrival (${booking.startedAt || 'on-site'})`
                          : 'Share this code with your cleaner only after they reach your door.'}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-mono text-2xl font-bold tracking-widest text-slate-900 tabular-nums">
                        {booking.startOtp}
                      </span>
                      <p className="text-[11px] font-medium text-teal-700 mt-0.5">
                        {booking.otpVerified ? 'Verified' : 'Ready for Arrival'}
                      </p>
                    </div>
                  </div>

                  {/* Assigned Technician KYC */}
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                    {tech ? (
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>Verified Cleaner · {tech.id}</span>
                          </div>
                          <p className="text-sm font-semibold text-slate-900 mt-1">{tech.name}</p>
                          <p className="text-xs text-slate-600 mt-0.5">
                            Aadhaar: {tech.aadhaarVerified} · Police Check: {tech.policeVerification}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="text-xs font-mono font-semibold text-slate-900 tabular-nums">
                            {tech.rating} / 5.0
                          </span>
                          <p className="text-[11px] text-slate-500 mt-0.5">{tech.skills[0]}</p>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <p className="text-xs font-medium text-slate-600">Assigning Your Cleaner</p>
                        <p className="text-xs text-slate-500 mt-1">
                          We are matching the closest verified specialist in {booking.locality}.
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Before & After Proof Gallery */}
                {(booking.proofPhotos.beforeUrl || booking.proofPhotos.afterUrl) && (
                  <div className="pt-2">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-semibold text-slate-900">
                        Before &amp; After Completion Proof
                      </h3>
                      {booking.proofPhotos.gpsTag && (
                        <span className="text-xs font-mono text-slate-500 tabular-nums">
                          Geo-tag: {booking.proofPhotos.gpsTag}
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="border border-slate-200 rounded-xl overflow-hidden">
                        <div className="h-44 bg-slate-100">
                          <ImgWithFallback
                            src={booking.proofPhotos.beforeUrl}
                            alt="Before cleaning proof"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <p className="px-3 py-2 text-xs font-medium text-slate-700 bg-white">
                          Before Service · On-site camera capture
                        </p>
                      </div>
                      <div className="border border-slate-200 rounded-xl overflow-hidden">
                        <div className="h-44 bg-slate-100">
                          <ImgWithFallback
                            src={booking.proofPhotos.afterUrl}
                            alt="After cleaning proof"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <p className="px-3 py-2 text-xs font-medium text-emerald-700 bg-white">
                          After Service · Checked &amp; Confirmed {booking.proofPhotos.capturedAt || ''}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Footer Actions & Automated Google Review Rating */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-100">
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onViewInvoice(booking)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>GST Invoice ({booking.invoiceNumber})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onBookAgain(booking.serviceId)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-teal-800 bg-teal-50 border border-teal-200 rounded-lg hover:bg-teal-100 transition-colors"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Book Again (1-Click)</span>
                    </button>
                  </div>

                  {booking.status === 'Completed' && (
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-xs text-slate-600">Rate Service:</span>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => onRateBooking(booking.id, star)}
                            className="p-1 text-amber-500 hover:scale-110 transition-transform"
                            aria-label={`Rate ${star} stars`}
                          >
                            <Star
                              className="w-4 h-4"
                              fill={(booking.rating || 0) >= star ? 'currentColor' : 'none'}
                            />
                          </button>
                        ))}
                      </div>
                      {(booking.rating || 0) >= 4 && (
                        <span className="text-xs font-medium text-emerald-700">
                          WhatsApp Google Review link scheduled (+30m)
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
