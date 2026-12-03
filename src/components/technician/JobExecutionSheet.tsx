import React, { useEffect, useState } from 'react';
import {
  Camera,
  Check,
  CheckCircle2,
  Clock,
  KeyRound,
  MapPin,
  Navigation,
  QrCode,
  ShieldCheck,
} from 'lucide-react';
import { IMAGE_ASSETS } from '../../data/mockData';
import { Booking, PaymentCollectionMethod } from '../../types';
import { formatInr, maskPhoneNumber } from '../../utils/formatters';
import { ImgWithFallback } from '../common/ImgWithFallback';

interface JobExecutionSheetProps {
  booking: Booking;
  onArriveAtLocation: (bookingId: string, gps: string) => void;
  onVerifyStartOtp: (bookingId: string, otpInput: string) => boolean;
  onToggleSopStep: (bookingId: string, stepId: string) => void;
  onCaptureProof: (bookingId: string, type: 'before' | 'after', url: string) => void;
  onCompleteJob: (bookingId: string, paymentMethod?: PaymentCollectionMethod) => void;
}

export const JobExecutionSheet: React.FC<JobExecutionSheetProps> = ({
  booking,
  onArriveAtLocation,
  onVerifyStartOtp,
  onToggleSopStep,
  onCaptureProof,
  onCompleteJob,
}) => {
  const [otpInput, setOtpInput] = useState('');
  const [otpError, setOtpError] = useState('');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [paymentChoice, setPaymentChoice] = useState<'upi' | 'cash'>('upi');

  useEffect(() => {
    setOtpInput('');
    setOtpError('');
    setElapsedSeconds(0);
  }, [booking.id]);

  useEffect(() => {
    if (booking.status !== 'In Progress') return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [booking.status]);

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const allSopChecked = booking.sopChecklist.every((s) => s.completed);
  const hasBefore = Boolean(booking.proofPhotos.beforeUrl);
  const hasAfter = Boolean(booking.proofPhotos.afterUrl);
  const canComplete =
    booking.otpVerified && allSopChecked && hasBefore && hasAfter && booking.status !== 'Completed';

  const mapsQuery = encodeURIComponent(
    `${booking.addressLine}, ${booking.locality}, Mumbai ${booking.pincode}`
  );

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = onVerifyStartOtp(booking.id, otpInput.trim());
    if (!ok) {
      setOtpError(`Invalid Start OTP. Ask customer for their 4-digit code (Demo: ${booking.startOtp}).`);
    } else {
      setOtpError('');
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-6">
      {/* Header & Masked Customer Contact */}
      <div className="pb-4 border-b border-slate-100 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-mono text-slate-500">
              {booking.id} · {booking.timeSlot}
            </p>
            <h2 className="text-lg font-display font-bold text-slate-900 mt-0.5">
              {booking.serviceName}
            </h2>
          </div>
          <span className="text-xs font-semibold text-teal-700 whitespace-nowrap">
            {booking.status}
          </span>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-slate-900">{booking.customerName}</span>
            <span className="font-mono text-slate-600 tabular-nums">
              {maskPhoneNumber(booking.customerPhone)} (Masked)
            </span>
          </div>
          <p className="text-slate-600 leading-relaxed">
            {booking.addressLine}, {booking.locality} - {booking.pincode}
          </p>
          {booking.societyNote && (
            <p className="text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
              Gate Note: {booking.societyNote}
            </p>
          )}
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[44px] mt-1 inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <Navigation className="w-4 h-4" />
            <span>Open in Google Maps</span>
          </a>
        </div>
      </div>

      {/* Step 1: GPS Arrival Check-In */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">1. Geo-Stamped Arrival Check-In</h3>
          {booking.arrivedGps && (
            <span className="text-xs font-medium text-emerald-700 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Arrived {booking.arrivedAt}
            </span>
          )}
        </div>

        {booking.arrivedGps ? (
          <div className="text-xs font-mono text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-teal-700 shrink-0" />
            <span>Logged GPS: {booking.arrivedGps}</span>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onArriveAtLocation(booking.id, '19.1364° N, 72.8296° E')}
            className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-teal-700 rounded-xl hover:bg-teal-800 transition-colors"
          >
            <MapPin className="w-4 h-4" />
            <span>Arrived at Location (Log GPS)</span>
          </button>
        )}
      </section>

      {/* Step 2: 4-Digit Start OTP Handshake */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">2. Customer 4-Digit Start OTP</h3>
          {booking.status === 'In Progress' && (
            <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-teal-700 tabular-nums">
              <Clock className="w-3.5 h-3.5" /> Timer {formatTimer(elapsedSeconds)}
            </span>
          )}
        </div>

        {booking.otpVerified ? (
          <div className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3.5 py-2.5 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              Start OTP Verified ({booking.startOtp})
            </span>
            <span className="font-mono">Started {booking.startedAt || 'on-site'}</span>
          </div>
        ) : (
          <form onSubmit={handleOtpSubmit} className="space-y-2">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  maxLength={4}
                  disabled={!booking.arrivedGps}
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value)}
                  placeholder={booking.arrivedGps ? `Enter OTP (${booking.startOtp})` : 'Log arrival first'}
                  className="w-full min-h-[44px] pl-9 pr-3 text-sm font-mono tracking-[0.25em] border border-slate-300 rounded-xl disabled:bg-slate-100"
                />
              </div>
              <button
                type="submit"
                disabled={!booking.arrivedGps}
                className="min-h-[44px] px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-xl hover:bg-slate-800 disabled:bg-slate-300 whitespace-nowrap"
              >
                Start Job
              </button>
            </div>
            {otpError && <p className="text-xs text-red-700">{otpError}</p>}
          </form>
        )}
      </section>

      {/* Step 3: Mandatory SOP Checklist */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">3. Mandatory SOP Checklist</h3>
          <span className="text-xs font-mono text-slate-500 tabular-nums">
            {booking.sopChecklist.filter((s) => s.completed).length}/{booking.sopChecklist.length}
          </span>
        </div>

        <div className="space-y-2">
          {booking.sopChecklist.map((step) => (
            <button
              key={step.id}
              type="button"
              disabled={!booking.otpVerified || booking.status === 'Completed'}
              onClick={() => onToggleSopStep(booking.id, step.id)}
              className={`w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border text-left flex items-center gap-3 transition-colors disabled:opacity-60 ${
                step.completed
                  ? 'bg-emerald-50/60 border-emerald-200 text-slate-900'
                  : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
              }`}
            >
              <span
                className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                  step.completed
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : 'border-slate-300 bg-white'
                }`}
              >
                {step.completed && <Check className="w-3.5 h-3.5" />}
              </span>
              <span className="text-xs font-medium leading-snug">{step.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Step 4: In-App Before & After Camera Proof */}
      <section className="space-y-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            4. Before &amp; After Camera Proof
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Gallery upload disabled for authenticity · Live camera capture synced to Admin &amp; Customer.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
            {hasBefore ? (
              <div className="h-28">
                <ImgWithFallback
                  src={booking.proofPhotos.beforeUrl}
                  alt="Captured before proof"
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="h-28 flex items-center justify-center p-3 text-center">
                <span className="text-xs text-slate-400">Before photo pending</span>
              </div>
            )}
            <button
              type="button"
              disabled={!booking.otpVerified || booking.status === 'Completed'}
              onClick={() => onCaptureProof(booking.id, 'before', IMAGE_ASSETS.proofBefore)}
              className="w-full min-h-[44px] px-3 py-2 text-xs font-medium text-slate-800 bg-white border-t border-slate-200 hover:bg-slate-50 disabled:opacity-50 flex items-center justify-center gap-1.5"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>{hasBefore ? 'Retake Before' : 'Capture Before'}</span>
            </button>
          </div>

          <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
            {hasAfter ? (
              <div className="h-28">
                <ImgWithFallback
                  src={booking.proofPhotos.afterUrl}
                  alt="Captured after proof"
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="h-28 flex items-center justify-center p-3 text-center">
                <span className="text-xs text-slate-400">After photo pending</span>
              </div>
            )}
            <button
              type="button"
              disabled={!booking.otpVerified || booking.status === 'Completed'}
              onClick={() => onCaptureProof(booking.id, 'after', IMAGE_ASSETS.proofAfter)}
              className="w-full min-h-[44px] px-3 py-2 text-xs font-medium text-slate-800 bg-white border-t border-slate-200 hover:bg-slate-50 disabled:opacity-50 flex items-center justify-center gap-1.5"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>{hasAfter ? 'Retake After' : 'Capture After'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Step 5: On-Site Payment Collection & Job Closure */}
      <section className="pt-4 border-t border-slate-200 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">5. Payment &amp; Closure</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {booking.paymentStatus === 'Paid'
                ? `Pre-paid via ${booking.paymentMethod || 'Online'}`
                : 'Pay After Service — Collect exact due amount'}
            </p>
          </div>
          <span className="text-lg font-mono font-bold text-slate-900 tabular-nums">
            {formatInr(booking.totalAmount)}
          </span>
        </div>

        {booking.status === 'Completed' ? (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium flex items-center justify-between">
            <span>Job Completed · GST Invoice &amp; Proof Synced</span>
            <span>{booking.paymentStatus}</span>
          </div>
        ) : (
          <>
            {booking.paymentStatus === 'Pending' && (
              <div className="space-y-3 bg-slate-50 border border-slate-200 rounded-xl p-4">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentChoice('upi')}
                    className={`min-h-[44px] px-3 py-2 text-xs font-medium rounded-lg border ${
                      paymentChoice === 'upi'
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-300'
                    }`}
                  >
                    Dynamic UPI QR
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentChoice('cash')}
                    className={`min-h-[44px] px-3 py-2 text-xs font-medium rounded-lg border ${
                      paymentChoice === 'cash'
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-300'
                    }`}
                  >
                    Log Cash Collected
                  </button>
                </div>

                {paymentChoice === 'upi' ? (
                  <div className="flex items-center gap-4 pt-1">
                    <div className="w-20 h-20 bg-white border border-slate-300 rounded-lg flex items-center justify-center shrink-0">
                      <QrCode className="w-14 h-14 text-slate-900" strokeWidth={1.5} />
                    </div>
                    <div className="text-xs text-slate-600 space-y-1">
                      <p className="font-semibold text-slate-900">
                        KleanCraft Mumbai UPI · {formatInr(booking.totalAmount)}
                      </p>
                      <p>Ask customer to scan with GPay / PhonePe / Paytm for instant settlement.</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-3">
                    Collecting {formatInr(booking.totalAmount)} in cash will add this amount to your
                    Technician Cash-in-Hand ledger for office deposit.
                  </p>
                )}
              </div>
            )}

            <button
              type="button"
              disabled={!canComplete}
              onClick={() =>
                onCompleteJob(
                  booking.id,
                  booking.paymentStatus === 'Pending'
                    ? paymentChoice === 'upi'
                      ? 'On-Site UPI QR'
                      : 'Cash'
                    : undefined
                )
              }
              className="w-full min-h-[48px] px-5 py-3 text-sm font-medium text-white bg-teal-700 rounded-xl hover:bg-teal-800 disabled:bg-slate-300 disabled:text-slate-500 transition-colors"
            >
              {canComplete
                ? booking.paymentStatus === 'Pending'
                  ? `Confirm ${paymentChoice === 'upi' ? 'UPI Payment' : 'Cash Collected'} & Close Job`
                  : 'Complete Job & Issue GST Invoice'
                : 'Complete Arrival, Start OTP, SOP & Proof Photos First'}
            </button>
          </>
        )}
      </section>
    </div>
  );
};
