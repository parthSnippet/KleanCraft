import React from 'react';
import { Download, Printer, X } from 'lucide-react';
import { Booking } from '../../types';
import { formatInr } from '../../utils/formatters';

interface GstInvoiceModalProps {
  booking: Booking | null;
  onClose: () => void;
}

export const GstInvoiceModal: React.FC<GstInvoiceModalProps> = ({ booking, onClose }) => {
  if (!booking) return null;

  const taxableValue = booking.subtotal + booking.travelAndSurgeFee;

  const handleDownloadTextInvoice = () => {
    const lines = [
      'KLEANCRAFT MUMBAI SERVICES PVT. LTD.',
      'GSTIN: 27AABCK9482M1Z5 | SAC: 998533 (Cleaning & Maintenance Services)',
      'Office: Unit 402, Lotus Business Park, Andheri West, Mumbai 400053',
      '--------------------------------------------------------------------',
      `Tax Invoice No: ${booking.invoiceNumber}`,
      `Booking ID: ${booking.id}`,
      `Service Date: ${booking.scheduledDate} (${booking.timeSlot})`,
      `Customer: ${booking.customerName} (${booking.customerPhone})`,
      `Service Address: ${booking.addressLine}, ${booking.locality} - ${booking.pincode}`,
      '--------------------------------------------------------------------',
      `Primary Service: ${booking.serviceName}`,
      booking.addonNames.length > 0 ? `Add-Ons: ${booking.addonNames.join(', ')}` : 'Add-Ons: None',
      `Service Subtotal: Rs. ${booking.subtotal}`,
      `Zone Travel / Surge Fee: Rs. ${booking.travelAndSurgeFee}`,
      `Taxable Value: Rs. ${taxableValue}`,
      `CGST (9%): Rs. ${booking.cgst}`,
      `SGST (9%): Rs. ${booking.sgst}`,
      `GRAND TOTAL: Rs. ${booking.totalAmount}`,
      '--------------------------------------------------------------------',
      `Payment Mode: ${booking.paymentMode}`,
      `Payment Status: ${booking.paymentStatus}${booking.paymentMethod ? ` via ${booking.paymentMethod}` : ''}`,
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${booking.invoiceNumber}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gst-invoice-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2 id="gst-invoice-title" className="text-lg font-semibold text-slate-900">
              Tax Invoice · {booking.invoiceNumber}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Booking {booking.id} · SAC 998533 · Place of Supply: Maharashtra (27)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            aria-label="Close invoice"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-6 border-b border-slate-200">
            <div>
              <p className="text-xs font-medium text-slate-500">Supplier Details</p>
              <p className="text-sm font-semibold text-slate-900 mt-1">KleanCraft Mumbai Services</p>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Unit 402, Lotus Business Park, Link Road,
                <br />
                Andheri West, Mumbai 400053
              </p>
              <p className="text-xs font-mono text-slate-700 mt-2 tabular-nums">
                GSTIN: 27AABCK9482M1Z5
              </p>
            </div>
            <div className="sm:text-right">
              <p className="text-xs font-medium text-slate-500">Billed To</p>
              <p className="text-sm font-semibold text-slate-900 mt-1">{booking.customerName}</p>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                {booking.addressLine}
                <br />
                {booking.locality}, Mumbai - {booking.pincode}
              </p>
              <p className="text-xs font-mono text-slate-700 mt-2 tabular-nums">{booking.customerPhone}</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-left text-xs font-medium text-slate-500">
                  <th className="py-2.5 pr-4">Service Description</th>
                  <th className="py-2.5 px-3 text-right">SAC</th>
                  <th className="py-2.5 pl-4 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-3 pr-4">
                    <p className="font-medium text-slate-900">{booking.serviceName}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Scheduled: {booking.scheduledDate} · {booking.timeSlot}
                    </p>
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-xs text-slate-600 tabular-nums">998533</td>
                  <td className="py-3 pl-4 text-right font-mono text-slate-900 tabular-nums">
                    {formatInr(booking.subtotal)}
                  </td>
                </tr>
                {booking.addonNames.length > 0 && (
                  <tr>
                    <td className="py-2.5 pr-4 text-xs text-slate-600">
                      Included Add-ons: {booking.addonNames.join(' · ')}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-xs text-slate-500">—</td>
                    <td className="py-2.5 pl-4 text-right font-mono text-xs text-slate-500">Included above</td>
                  </tr>
                )}
                {booking.travelAndSurgeFee > 0 && (
                  <tr>
                    <td className="py-3 pr-4 text-slate-700">Zone Travel &amp; Slot Surge Fee ({booking.locality})</td>
                    <td className="py-3 px-3 text-right font-mono text-xs text-slate-600 tabular-nums">998533</td>
                    <td className="py-3 pl-4 text-right font-mono text-slate-900 tabular-nums">
                      {formatInr(booking.travelAndSurgeFee)}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Taxable Value</span>
              <span className="font-mono tabular-nums">{formatInr(taxableValue)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>CGST (9.0%)</span>
              <span className="font-mono tabular-nums">{formatInr(booking.cgst)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>SGST (9.0%)</span>
              <span className="font-mono tabular-nums">{formatInr(booking.sgst)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-slate-200 text-base font-semibold text-slate-900">
              <span>Grand Total</span>
              <span className="font-mono tabular-nums">{formatInr(booking.totalAmount)}</span>
            </div>
            <div className="flex justify-between text-xs text-slate-500 pt-1">
              <span>Payment Status: {booking.paymentStatus}</span>
              <span>{booking.paymentMethod || booking.paymentMode}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2 no-print">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              <Printer className="w-4 h-4" />
              Print Invoice
            </button>
            <button
              type="button"
              onClick={handleDownloadTextInvoice}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              Download GST Copy
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
