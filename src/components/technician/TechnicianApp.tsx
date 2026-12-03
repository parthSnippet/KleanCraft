import React, { useEffect, useState } from 'react';
import { Briefcase, ChevronRight, IndianRupee, LogOut, MapPin } from 'lucide-react';
import { AuthSession, Booking, PaymentCollectionMethod, Technician } from '../../types';
import { formatInr, maskPhoneNumber } from '../../utils/formatters';
import { JobExecutionSheet } from './JobExecutionSheet';

interface TechnicianAppProps {
  session: AuthSession;
  technician: Technician;
  bookings: Booking[];
  onTogglePunchIn: (techId: string) => void;
  onArriveAtLocation: (bookingId: string, gps: string) => void;
  onVerifyStartOtp: (bookingId: string, otpInput: string) => boolean;
  onToggleSopStep: (bookingId: string, stepId: string) => void;
  onCaptureProof: (bookingId: string, type: 'before' | 'after', url: string) => void;
  onCompleteJob: (bookingId: string, paymentMethod?: PaymentCollectionMethod) => void;
  onSignOut: () => void;
}

export const TechnicianApp: React.FC<TechnicianAppProps> = ({
  technician,
  bookings,
  onTogglePunchIn,
  onArriveAtLocation,
  onVerifyStartOtp,
  onToggleSopStep,
  onCaptureProof,
  onCompleteJob,
  onSignOut,
}) => {
  const [activeTab, setActiveTab] = useState<'queue' | 'earnings'>('queue');

  const assignedJobs = bookings.filter((b) => b.assignedTechnicianId === technician.id);
  const [selectedJobId, setSelectedJobId] = useState<string>(assignedJobs[0]?.id || '');

  useEffect(() => {
    if (assignedJobs.length > 0 && !assignedJobs.some((j) => j.id === selectedJobId)) {
      setSelectedJobId(assignedJobs[0].id);
    }
  }, [assignedJobs, selectedJobId]);

  const activeJob = assignedJobs.find((j) => j.id === selectedJobId) || assignedJobs[0];
  const completedToday = assignedJobs.filter((j) => j.status === 'Completed');

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col pb-16 md:pb-0">
      {/* Compact Sticky Top Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-6 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm font-display font-bold text-slate-900 truncate">
              {technician.name} · {technician.id}
            </p>
            <p className="text-xs text-slate-500 truncate">{technician.currentLocation}</p>
          </div>

          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => setActiveTab('queue')}
              className={`whitespace-nowrap ${
                activeTab === 'queue'
                  ? 'text-slate-900 underline underline-offset-8 decoration-teal-700 decoration-2'
                  : 'hover:text-slate-900'
              }`}
            >
              Job Queue ({assignedJobs.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('earnings')}
              className={`whitespace-nowrap ${
                activeTab === 'earnings'
                  ? 'text-slate-900 underline underline-offset-8 decoration-teal-700 decoration-2'
                  : 'hover:text-slate-900'
              }`}
            >
              Earnings &amp; Cash Ledger
            </button>
          </div>

          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* GPS Attendance Strip */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">Daily Shift Attendance</p>
            <p className="text-sm font-semibold text-slate-900 mt-0.5">
              {technician.punchedInToday
                ? `Punched In at ${technician.punchInTime} (${technician.punchInGps})`
                : 'Shift Not Started — Tap to log GPS punch-in'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onTogglePunchIn(technician.id)}
            className={`min-h-[44px] px-4 py-2 text-xs font-medium rounded-xl border transition-colors whitespace-nowrap ${
              technician.punchedInToday
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-teal-700 text-white border-teal-700 hover:bg-teal-800'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" />
              {technician.punchedInToday ? 'GPS Punched In' : 'Punch In with GPS'}
            </span>
          </button>
        </div>

        {activeTab === 'queue' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Daily Job Queue */}
            <div className="lg:col-span-5 space-y-3">
              <h1 className="text-base font-display font-semibold text-slate-900">
                Today’s Assigned Queue ({assignedJobs.length})
              </h1>

              {assignedJobs.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center text-sm text-slate-500">
                  No jobs assigned to {technician.id} yet. Assign a job from the Admin or Ops
                  Dispatch Board to see it here immediately.
                </div>
              ) : (
                assignedJobs.map((job) => {
                  const isSelected = activeJob?.id === job.id;
                  return (
                    <button
                      key={job.id}
                      type="button"
                      onClick={() => setSelectedJobId(job.id)}
                      className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center justify-between gap-3 min-h-[68px] ${
                        isSelected
                          ? 'bg-white border-teal-700 ring-1 ring-teal-700'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 text-xs text-slate-500 font-mono">
                          <span>{job.id}</span>
                          <span>·</span>
                          <span>{job.timeSlot}</span>
                        </div>
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {job.serviceName}
                        </p>
                        <p className="text-xs text-slate-600 truncate">
                          {job.customerName} ({maskPhoneNumber(job.customerPhone)}) · {job.locality}
                        </p>
                      </div>
                      <div className="text-right shrink-0 flex items-center gap-2">
                        <div>
                          <p className="text-xs font-semibold text-teal-700">{job.status}</p>
                          <p className="text-xs font-mono text-slate-700 tabular-nums mt-0.5">
                            {formatInr(job.totalAmount)}
                          </p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400" />
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Right: Active Job Execution Sheet */}
            <div className="lg:col-span-7">
              {activeJob ? (
                <JobExecutionSheet
                  booking={activeJob}
                  onArriveAtLocation={onArriveAtLocation}
                  onVerifyStartOtp={onVerifyStartOtp}
                  onToggleSopStep={onToggleSopStep}
                  onCaptureProof={onCaptureProof}
                  onCompleteJob={onCompleteJob}
                />
              ) : (
                <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-500">
                  Select an assigned job to begin arrival check-in, OTP verification, and SOP execution.
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Earnings & Cash-in-Hand Ledger */
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-xs text-slate-500">Monthly Jobs Completed</p>
              <p className="text-2xl font-mono font-bold text-slate-900 tabular-nums mt-1">
                {technician.completedJobsMonth}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {completedToday.length} completed in current session
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-xs text-slate-500">Commission Earned (Month)</p>
              <p className="text-2xl font-mono font-bold text-emerald-700 tabular-nums mt-1">
                {formatInr(technician.completedJobsMonth * technician.commissionPerJob)}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {formatInr(technician.commissionPerJob)} per completed job
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-xs text-slate-500">Cash-in-Hand (To Deposit)</p>
              <p className="text-2xl font-mono font-bold text-amber-700 tabular-nums mt-1">
                {formatInr(technician.cashInHand)}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Deposit at Andheri West hub or via UPI settlement
              </p>
            </div>
          </div>
        )}
      </main>

      {/* Mobile Bottom Tab Bar */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-2 h-14"
        aria-label="Technician navigation"
      >
        <button
          type="button"
          onClick={() => setActiveTab('queue')}
          className={`flex flex-col items-center justify-center text-[11px] font-medium ${
            activeTab === 'queue' ? 'text-teal-700' : 'text-slate-500'
          }`}
        >
          <Briefcase className="w-4 h-4 mb-0.5" />
          <span>Job Queue</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('earnings')}
          className={`flex flex-col items-center justify-center text-[11px] font-medium ${
            activeTab === 'earnings' ? 'text-teal-700' : 'text-slate-500'
          }`}
        >
          <IndianRupee className="w-4 h-4 mb-0.5" />
          <span>Earnings &amp; Cash</span>
        </button>
      </nav>
    </div>
  );
};
