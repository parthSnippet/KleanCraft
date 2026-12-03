import React, { useMemo } from 'react';
import { CheckCircle2, Download, FileText } from 'lucide-react';
import { Booking, Technician } from '../../types';
import { formatInr } from '../../utils/formatters';

interface FinanceGstLedgerProps {
  bookings: Booking[];
  technicians: Technician[];
  onReconcileCash: (techId: string) => void;
  onViewInvoice: (booking: Booking) => void;
}

export const FinanceGstLedger: React.FC<FinanceGstLedgerProps> = ({
  bookings,
  technicians,
  onReconcileCash,
  onViewInvoice,
}) => {
  const metrics = useMemo(() => {
    const paidBookings = bookings.filter((b) => b.paymentStatus === 'Paid');
    const onlineRevenue = paidBookings
      .filter((b) => b.paymentMethod !== 'Cash')
      .reduce((sum, b) => sum + b.totalAmount, 0);
    const cashRevenue = paidBookings
      .filter((b) => b.paymentMethod === 'Cash')
      .reduce((sum, b) => sum + b.totalAmount, 0);
    const totalGst = paidBookings.reduce((sum, b) => sum + b.cgst + b.sgst, 0);
    const pendingReceivable = bookings
      .filter((b) => b.paymentStatus === 'Pending')
      .reduce((sum, b) => sum + b.totalAmount, 0);
    const pendingCashDeposit = technicians.reduce((sum, t) => sum + t.cashInHand, 0);

    return {
      totalGross: onlineRevenue + cashRevenue,
      onlineRevenue,
      cashRevenue,
      totalGst,
      pendingReceivable,
      pendingCashDeposit,
    };
  }, [bookings, technicians]);

  const handleExportCsv = () => {
    const headers = [
      'Invoice Number',
      'Booking ID',
      'Date',
      'Customer',
      'Locality',
      'Taxable Value',
      'CGST (9%)',
      'SGST (9%)',
      'Total INR',
      'Payment Status',
      'Method',
    ];
    const rows = bookings.map((b) => [
      b.invoiceNumber,
      b.id,
      b.scheduledDate,
      `"${b.customerName}"`,
      `"${b.locality}"`,
      b.subtotal + b.travelAndSurgeFee,
      b.cgst,
      b.sgst,
      b.totalAmount,
      b.paymentStatus,
      b.paymentMethod || b.paymentMode,
    ]);
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kleancraft-mumbai-gst-register.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* Revenue & Tax Split KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Collected Gross Revenue</p>
          <p className="text-2xl font-mono font-bold text-slate-900 tabular-nums mt-1">
            {formatInr(metrics.totalGross)}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Online {formatInr(metrics.onlineRevenue)} · Cash {formatInr(metrics.cashRevenue)}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">GST Collected (CGST + SGST)</p>
          <p className="text-2xl font-mono font-bold text-slate-900 tabular-nums mt-1">
            {formatInr(metrics.totalGst)}
          </p>
          <p className="text-xs text-slate-500 mt-1">SAC 998533 · 18% Standard Rate</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Technician Cash-in-Hand</p>
          <p className="text-2xl font-mono font-bold text-amber-700 tabular-nums mt-1">
            {formatInr(metrics.pendingCashDeposit)}
          </p>
          <p className="text-xs text-slate-500 mt-1">Awaiting deposit to office</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Pay After Service Pending</p>
          <p className="text-2xl font-mono font-bold text-slate-900 tabular-nums mt-1">
            {formatInr(metrics.pendingReceivable)}
          </p>
          <p className="text-xs text-slate-500 mt-1">Due at job completion</p>
        </div>
      </div>

      {/* Technician Cash-in-Hand Reconciliation Ledger */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">
            Technician Cash-in-Hand Settlement Ledger
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Tracks on-site cash collected by field technicians pending deposit to Hiral’s office account.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
                <th className="py-3 px-4">Technician</th>
                <th className="py-3 px-4">Mobile</th>
                <th className="py-3 px-4 text-right">Cash Held On-Site</th>
                <th className="py-3 px-4 text-right">Settlement Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {technicians.map((tech) => (
                <tr key={tech.id}>
                  <td className="py-3 px-4 font-medium text-slate-900">
                    {tech.name} <span className="font-mono text-xs text-slate-500">· {tech.id}</span>
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-600 tabular-nums">
                    {tech.phone}
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums">
                    <span className={tech.cashInHand > 0 ? 'text-amber-700' : 'text-emerald-700'}>
                      {formatInr(tech.cashInHand)}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    {tech.cashInHand > 0 ? (
                      <button
                        type="button"
                        onClick={() => onReconcileCash(tech.id)}
                        className="px-3 py-1.5 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors"
                      >
                        Mark Deposited
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs text-emerald-700 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Settled
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* GST Tax Invoices Register */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              GST Tax Invoice Register (CGST 9% + SGST 9%)
            </h2>
          </div>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export GST CSV</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
                <th className="py-3 px-4">Invoice No.</th>
                <th className="py-3 px-4">Customer &amp; Date</th>
                <th className="py-3 px-4 text-right">Taxable</th>
                <th className="py-3 px-4 text-right">CGST</th>
                <th className="py-3 px-4 text-right">SGST</th>
                <th className="py-3 px-4 text-right">Grand Total</th>
                <th className="py-3 px-4 text-right">Document</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookings.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-mono text-xs font-semibold text-slate-900">
                    {b.invoiceNumber}
                  </td>
                  <td className="py-3 px-4">
                    <p className="text-xs font-medium text-slate-900">{b.customerName}</p>
                    <p className="text-[11px] font-mono text-slate-500">
                      {b.scheduledDate} · {b.paymentMethod || b.paymentStatus}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-xs text-slate-700 tabular-nums">
                    {formatInr(b.subtotal + b.travelAndSurgeFee)}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-xs text-slate-700 tabular-nums">
                    {formatInr(b.cgst)}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-xs text-slate-700 tabular-nums">
                    {formatInr(b.sgst)}
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-semibold text-slate-900 tabular-nums">
                    {formatInr(b.totalAmount)}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => onViewInvoice(b)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:underline"
                    >
                      <FileText className="w-3.5 h-3.5" /> View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
