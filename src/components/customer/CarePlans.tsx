import React from 'react';
import { Check } from 'lucide-react';
import { AMC_PLANS } from '../../data/mockData';
import { formatInr } from '../../utils/formatters';

interface CarePlansProps {
  activePlanName?: string;
  onSubscribePlan: (planName: string) => void;
}

export const CarePlans: React.FC<CarePlansProps> = ({ activePlanName, onSubscribePlan }) => {
  return (
    <div className="space-y-8">
      <div className="max-w-2xl">
        <p className="text-xs font-medium text-teal-700">Recurring AMC &amp; Home Care Subscriptions</p>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 mt-1 text-balance">
          Predictable year-round hygiene with zero zone fees
        </h1>
        <p className="text-sm text-slate-600 mt-2 leading-relaxed">
          Lock in preferred weekend and pre-festive Mumbai slots while saving up to 22% compared to
          single-visit deep cleaning bookings.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {AMC_PLANS.map((plan) => {
          const isSubscribed = activePlanName === plan.name;
          return (
            <div
              key={plan.id}
              className={`bg-white rounded-2xl border p-6 flex flex-col justify-between ${
                isSubscribed ? 'border-teal-700 ring-1 ring-teal-700' : 'border-slate-200'
              }`}
            >
              <div>
                <p className="text-xs font-medium text-slate-500">{plan.targetAudience}</p>
                <h2 className="text-lg font-display font-semibold text-slate-900 mt-1">
                  {plan.name}
                </h2>
                <div className="mt-4 pb-4 border-b border-slate-100 flex items-baseline justify-between">
                  <span className="text-2xl font-mono font-bold text-slate-900 tabular-nums">
                    {formatInr(plan.price)}
                  </span>
                  <span className="text-xs text-slate-500">
                    {plan.cadence} · {plan.visitsPerYear} visits/yr
                  </span>
                </div>

                <ul className="mt-5 space-y-3">
                  {plan.inclusions.map((inc) => (
                    <li key={inc} className="flex items-start gap-2.5 text-xs text-slate-700">
                      <Check className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onSubscribePlan(plan.name)}
                className={`mt-6 w-full min-h-[42px] px-4 py-2 text-xs font-medium rounded-lg transition-colors ${
                  isSubscribed
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-slate-900 text-white hover:bg-slate-800'
                }`}
              >
                {isSubscribed ? 'Active Subscription Plan' : 'Activate Care Plan'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
