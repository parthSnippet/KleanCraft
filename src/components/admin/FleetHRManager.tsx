import React from 'react';
import { MapPin, ShieldAlert, ShieldCheck } from 'lucide-react';
import { MumbaiZone, Technician } from '../../types';
import { formatInr } from '../../utils/formatters';

interface FleetHRManagerProps {
  technicians: Technician[];
  zones: MumbaiZone[];
  isSuperAdmin: boolean;
  onTogglePoliceVerification: (techId: string) => void;
}

export const FleetHRManager: React.FC<FleetHRManagerProps> = ({
  technicians,
  zones,
  isSuperAdmin,
  onTogglePoliceVerification,
}) => {
  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Mumbai Fleet KYC, GPS Attendance &amp; Payouts
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {isSuperAdmin
                ? 'Full HR access: Aadhaar/Police KYC, daily GPS punch-in logs, and commission payouts.'
                : 'Operations view: Daily GPS attendance, skill tags, and KYC clearance (payout figures hidden by RBAC).'}
            </p>
          </div>
          <span className="text-xs font-mono text-slate-600 tabular-nums">
            {technicians.filter((t) => t.punchedInToday).length}/{technicians.length} Punched In Today
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
                <th className="py-3 px-4">Technician</th>
                <th className="py-3 px-4">Home Zone &amp; Skills</th>
                <th className="py-3 px-4">Daily GPS Punch-In</th>
                <th className="py-3 px-4">KYC Repository</th>
                {isSuperAdmin && <th className="py-3 px-4 text-right">Monthly Payout Est.</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {technicians.map((tech) => {
                const homeZone = zones.find((z) => z.id === tech.homeZoneId);
                const monthlyEst =
                  tech.baseMonthlySalary + tech.completedJobsMonth * tech.commissionPerJob;

                return (
                  <tr key={tech.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4 align-top">
                      <p className="font-semibold text-slate-900">{tech.name}</p>
                      <p className="text-xs font-mono text-slate-500 mt-0.5">
                        {tech.id} · {tech.phone}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Rating {tech.rating}/5 · {tech.activeWorkload}/{tech.maxDailyJobs} jobs today
                      </p>
                    </td>
                    <td className="py-3.5 px-4 align-top">
                      <p className="text-xs font-medium text-slate-800">{homeZone?.name}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{tech.skills.join(' · ')}</p>
                    </td>
                    <td className="py-3.5 px-4 align-top">
                      {tech.punchedInToday ? (
                        <div>
                          <p className="text-xs font-medium text-emerald-700">
                            Punched In · {tech.punchInTime}
                          </p>
                          <p className="text-[11px] font-mono text-slate-500 mt-0.5 flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            <span>{tech.punchInGps}</span>
                          </p>
                        </div>
                      ) : (
                        <span className="text-xs font-medium text-amber-700">
                          Pending GPS Punch-In
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 align-top space-y-1">
                      <div className="flex items-center gap-1.5 text-xs text-emerald-700">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Aadhaar: {tech.aadhaarVerified}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        {tech.policeVerification === 'Verified' ? (
                          <span className="text-emerald-700 flex items-center gap-1.5">
                            <ShieldCheck className="w-3.5 h-3.5" /> Police: Verified
                          </span>
                        ) : (
                          <span className="text-amber-700 flex items-center gap-1.5">
                            <ShieldAlert className="w-3.5 h-3.5" /> Police: Pending
                          </span>
                        )}
                        {isSuperAdmin && (
                          <button
                            type="button"
                            onClick={() => onTogglePoliceVerification(tech.id)}
                            className="text-[11px] text-teal-700 hover:underline"
                          >
                            Toggle
                          </button>
                        )}
                      </div>
                    </td>
                    {isSuperAdmin && (
                      <td className="py-3.5 px-4 align-top text-right">
                        <p className="font-mono font-semibold text-slate-900 tabular-nums">
                          {formatInr(monthlyEst)}
                        </p>
                        <p className="text-[11px] text-slate-500 font-mono tabular-nums mt-0.5">
                          Base {formatInr(tech.baseMonthlySalary)} + {tech.completedJobsMonth} ×{' '}
                          {formatInr(tech.commissionPerJob)}
                        </p>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
