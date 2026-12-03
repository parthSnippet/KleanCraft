import React, { useState } from 'react';
import { MessageSquare, Save } from 'lucide-react';
import { CustomerRecord, LeadItem } from '../../types';
import { formatInr } from '../../utils/formatters';

interface CrmLeadPipelineProps {
  leads: LeadItem[];
  customers: CustomerRecord[];
  isSuperAdmin: boolean;
  onUpdateLeadStatus: (leadId: string, status: LeadItem['status']) => void;
  onUpdateCustomerNote: (customerId: string, note: string) => void;
}

export const CrmLeadPipeline: React.FC<CrmLeadPipelineProps> = ({
  leads,
  customers,
  isSuperAdmin,
  onUpdateLeadStatus,
  onUpdateCustomerNote,
}) => {
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  return (
    <div className="space-y-8">
      {/* Commercial B2B Quotes & Abandoned Carts */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Abandoned Carts &amp; Commercial B2B Lead Pipeline
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Includes &gt;5,000 sq.ft. commercial site surveys and drop-offs from the Customer Portal.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-600 tabular-nums">
            {leads.filter((l) => l.status === 'New').length} pending follow-ups
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
                <th className="py-3 px-4">Lead Type &amp; Time</th>
                <th className="py-3 px-4">Contact &amp; Mumbai Locality</th>
                <th className="py-3 px-4">Requirement</th>
                <th className="py-3 px-4 text-right">Est. Value</th>
                <th className="py-3 px-4 text-right">Follow-Up Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {leads.map((lead) => (
                <tr key={lead.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-4 align-top">
                    <p className="text-xs font-semibold text-slate-900">{lead.type}</p>
                    <p className="text-[11px] font-mono text-slate-500 mt-0.5">{lead.createdAt}</p>
                  </td>
                  <td className="py-3.5 px-4 align-top">
                    <p className="font-medium text-slate-900">{lead.contactName}</p>
                    <p className="text-xs font-mono text-slate-500 mt-0.5">{lead.phone}</p>
                    <p className="text-xs text-slate-600">{lead.locality}</p>
                  </td>
                  <td className="py-3.5 px-4 align-top text-xs text-slate-600 max-w-xs">
                    {lead.details}
                  </td>
                  <td className="py-3.5 px-4 align-top text-right font-mono font-semibold text-slate-900 tabular-nums">
                    {formatInr(lead.estimatedValue)}
                  </td>
                  <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      {lead.status === 'New' ? (
                        <button
                          type="button"
                          onClick={() => onUpdateLeadStatus(lead.id, 'WhatsApp Sent')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>Send WhatsApp Quote</span>
                        </button>
                      ) : (
                        <select
                          value={lead.status}
                          onChange={(e) =>
                            onUpdateLeadStatus(lead.id, e.target.value as LeadItem['status'])
                          }
                          className="px-2.5 py-1.5 text-xs font-medium border border-slate-300 rounded-lg bg-white"
                        >
                          <option value="WhatsApp Sent">WhatsApp Sent</option>
                          <option value="Converted">Converted</option>
                          <option value="New">New</option>
                        </select>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Customer Directory & Private Admin Notes */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">
            Customer Directory &amp; Private Society Notes
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Track society gate-pass rules, chemical preferences, and customer repeat plans.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Locality &amp; Plan</th>
                {isSuperAdmin && <th className="py-3 px-4 text-right">Lifetime Value</th>}
                <th className="py-3 px-4">Private Admin / Dispatch Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {customers.map((cust) => {
                const isEditing = editingNoteId === cust.id;
                return (
                  <tr key={cust.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4 align-top">
                      <p className="font-semibold text-slate-900">{cust.name}</p>
                      <p className="text-xs font-mono text-slate-500 mt-0.5">{cust.phone}</p>
                    </td>
                    <td className="py-3.5 px-4 align-top">
                      <p className="text-xs text-slate-800">
                        {cust.primaryLocality} · {cust.pincode}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {cust.totalBookings} bookings ·{' '}
                        {cust.activeAmcPlan ? cust.activeAmcPlan : 'On-demand'}
                      </p>
                    </td>
                    {isSuperAdmin && (
                      <td className="py-3.5 px-4 align-top text-right font-mono font-semibold text-slate-900 tabular-nums">
                        {formatInr(cust.ltv)}
                      </td>
                    )}
                    <td className="py-3.5 px-4 align-top min-w-[260px]">
                      {isEditing ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={noteDraft}
                            onChange={(e) => setNoteDraft(e.target.value)}
                            className="flex-1 px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateCustomerNote(cust.id, noteDraft);
                              setEditingNoteId(null);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-white bg-slate-900 rounded-lg"
                          >
                            <Save className="w-3 h-3" /> Save
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-start justify-between gap-3">
                          <p className="text-xs text-slate-600 leading-relaxed">{cust.privateNotes}</p>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingNoteId(cust.id);
                              setNoteDraft(cust.privateNotes);
                            }}
                            className="text-xs font-medium text-teal-700 hover:underline shrink-0"
                          >
                            Edit
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
