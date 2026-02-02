'use client';

import { forwardRef } from 'react';
import { Invoice, InvoiceSettings, formatInvoiceCurrency, formatInvoiceDate } from '@/lib/data/invoice-store';

interface InvoicePDFProps {
  invoice: Invoice;
  settings: InvoiceSettings;
}

/**
 * Invoice PDF Component
 *
 * A printable invoice component with professional styling and branding.
 * Uses CSS print styles for PDF generation via browser print dialog.
 */
export const InvoicePDF = forwardRef<HTMLDivElement, InvoicePDFProps>(
  ({ invoice, settings }, ref) => {
    const getStatusBadge = (status: Invoice['status']) => {
      const styles: Record<Invoice['status'], { bg: string; text: string; label: string }> = {
        draft: { bg: 'bg-gray-100', text: 'text-gray-700', label: 'DRAFT' },
        sent: { bg: 'bg-blue-100', text: 'text-blue-700', label: 'SENT' },
        viewed: { bg: 'bg-purple-100', text: 'text-purple-700', label: 'VIEWED' },
        paid: { bg: 'bg-green-100', text: 'text-green-700', label: 'PAID' },
        overdue: { bg: 'bg-red-100', text: 'text-red-700', label: 'OVERDUE' },
        cancelled: { bg: 'bg-gray-200', text: 'text-gray-600', label: 'CANCELLED' },
      };
      return styles[status] || styles.draft;
    };

    const statusBadge = getStatusBadge(invoice.status);

    return (
      <div
        ref={ref}
        className="invoice-pdf bg-white"
        style={{
          width: '210mm',
          minHeight: '297mm',
          padding: '20mm',
          margin: '0 auto',
          fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
        }}
      >
        {/* Header Section */}
        <div className="flex justify-between items-start mb-8 pb-6 border-b-2 border-gray-200">
          {/* Company Info */}
          <div className="flex-1">
            {settings.showLogo && settings.logoUrl ? (
              <img
                src={settings.logoUrl}
                alt={settings.companyName}
                className="h-16 mb-4 object-contain"
                style={{ maxWidth: '180px' }}
              />
            ) : (
              <div
                className="flex h-16 w-16 items-center justify-center rounded-xl text-white font-bold text-2xl mb-4"
                style={{ backgroundColor: '#06251c' }}
              >
                {settings.companyName.charAt(0)}
              </div>
            )}
            <h1 className="text-xl font-bold text-gray-900 mb-1">{settings.companyName}</h1>
            <div className="text-sm text-gray-600 space-y-0.5">
              <p className="whitespace-pre-line">{settings.companyAddress}</p>
              <p>{settings.companyEmail}</p>
              <p>{settings.companyPhone}</p>
            </div>
          </div>

          {/* Invoice Details */}
          <div className="text-right">
            <h2 className="text-3xl font-bold tracking-tight mb-2" style={{ color: '#06251c' }}>
              INVOICE
            </h2>
            <p className="text-lg font-semibold text-gray-700 mb-3">
              {invoice.invoiceNumber}
            </p>

            {/* Status Badge */}
            <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium mb-4 ${statusBadge.bg} ${statusBadge.text}`}>
              {statusBadge.label}
            </div>

            <div className="text-sm text-gray-600 space-y-1">
              <div className="flex justify-end gap-4">
                <span className="text-gray-500">Issue Date:</span>
                <span className="font-medium">{formatInvoiceDate(invoice.issueDate)}</span>
              </div>
              <div className="flex justify-end gap-4">
                <span className="text-gray-500">Due Date:</span>
                <span className={`font-medium ${invoice.status === 'overdue' ? 'text-red-600' : ''}`}>
                  {formatInvoiceDate(invoice.dueDate)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bill To & Booking Reference */}
        <div className="grid grid-cols-2 gap-8 mb-8">
          {/* Bill To */}
          <div>
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              Bill To
            </h3>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="font-semibold text-gray-900 text-lg">{invoice.guestName}</p>
              <div className="text-sm text-gray-600 mt-2 space-y-1">
                <p>{invoice.guestEmail}</p>
                {invoice.guestPhone && <p>{invoice.guestPhone}</p>}
                {invoice.guestAddress && (
                  <p className="mt-2 whitespace-pre-line">{invoice.guestAddress}</p>
                )}
              </div>
            </div>
          </div>

          {/* Booking Reference */}
          <div>
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              Booking Details
            </h3>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Confirmation #:</span>
                  <span className="font-medium text-gray-900">{invoice.confirmationNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Resource:</span>
                  <span className="font-medium text-gray-900">{invoice.resourceName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Check-in:</span>
                  <span className="font-medium text-gray-900">{formatInvoiceDate(invoice.checkInDate)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Check-out:</span>
                  <span className="font-medium text-gray-900">{formatInvoiceDate(invoice.checkOutDate)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Line Items Table */}
        <div className="mb-8">
          <table className="w-full">
            <thead>
              <tr className="border-b-2 border-gray-300">
                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Description
                </th>
                <th className="text-center py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider w-20">
                  Qty
                </th>
                <th className="text-right py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider w-28">
                  Unit Price
                </th>
                <th className="text-right py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider w-28">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody>
              {invoice.lineItems.map((item, idx) => (
                <tr
                  key={idx}
                  className={`border-b border-gray-200 ${idx % 2 === 1 ? 'bg-gray-50' : ''}`}
                >
                  <td className="py-3 px-4 text-gray-900">{item.description}</td>
                  <td className="py-3 px-4 text-center text-gray-600">{item.quantity}</td>
                  <td className="py-3 px-4 text-right text-gray-600">
                    {formatInvoiceCurrency(item.unitPrice)}
                  </td>
                  <td className="py-3 px-4 text-right font-medium text-gray-900">
                    {formatInvoiceCurrency(item.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals Section */}
        <div className="flex justify-end mb-8">
          <div className="w-80">
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium text-gray-900">
                    {formatInvoiceCurrency(invoice.subtotal)}
                  </span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">
                    {settings.taxLabel} ({invoice.taxRate}%)
                  </span>
                  <span className="font-medium text-gray-900">
                    {formatInvoiceCurrency(invoice.taxAmount)}
                  </span>
                </div>

                <div className="border-t border-gray-300 my-2 pt-2">
                  <div className="flex justify-between text-lg font-bold">
                    <span className="text-gray-900">Total</span>
                    <span style={{ color: '#06251c' }}>
                      {formatInvoiceCurrency(invoice.total)}
                    </span>
                  </div>
                </div>

                {invoice.amountPaid > 0 && (
                  <>
                    <div className="flex justify-between text-sm text-green-600">
                      <span>Amount Paid</span>
                      <span>-{formatInvoiceCurrency(invoice.amountPaid)}</span>
                    </div>
                    <div className="border-t border-gray-300 my-2 pt-2">
                      <div className={`flex justify-between text-lg font-bold ${
                        invoice.balance > 0 ? 'text-red-600' : 'text-green-600'
                      }`}>
                        <span>Balance Due</span>
                        <span>{formatInvoiceCurrency(invoice.balance)}</span>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Notes Section */}
        {invoice.notes && (
          <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
              Notes
            </h4>
            <p className="text-sm text-gray-700">{invoice.notes}</p>
          </div>
        )}

        {/* Footer Section */}
        <div className="border-t-2 border-gray-200 pt-6 mt-auto">
          {/* Thank You Message */}
          {settings.footerText && (
            <div className="text-center mb-6">
              <p className="text-lg font-serif italic" style={{ color: '#06251c' }}>
                {settings.footerText}
              </p>
            </div>
          )}

          {/* Terms & Conditions */}
          {settings.termsAndConditions && (
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Payment Terms & Conditions
              </h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                {settings.termsAndConditions}
              </p>
            </div>
          )}

          {/* Contact Footer */}
          <div className="mt-6 pt-4 border-t border-gray-200 text-center text-xs text-gray-500">
            <p>
              Questions? Contact us at{' '}
              <span className="font-medium">{settings.companyEmail}</span>
              {settings.companyPhone && (
                <> or call <span className="font-medium">{settings.companyPhone}</span></>
              )}
            </p>
          </div>
        </div>
      </div>
    );
  }
);

InvoicePDF.displayName = 'InvoicePDF';

export default InvoicePDF;
