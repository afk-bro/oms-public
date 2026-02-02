'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import Link from 'next/link';
import {
  ArrowLeft,
  Save,
  Check,
  FileText,
  Image as ImageIcon,
  Building,
  Mail,
  Phone,
  Hash,
  Calendar,
  Info,
  Eye,
} from 'lucide-react';
import {
  getInvoiceSettings,
  saveInvoiceSettings,
  type InvoiceSettings,
  formatInvoiceCurrency,
  formatInvoiceDate,
} from '@/lib/data/invoice-store';
import { useCurrentOrganization } from '@/lib/hooks/useCurrentOrganization';

export default function InvoicingSettingsPage() {
  const currentOrg = useCurrentOrganization();
  const [settings, setSettings] = useState<InvoiceSettings | null>(null);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [showPreview, setShowPreview] = useState(false);

  // Load settings on mount
  useEffect(() => {
    if (currentOrg.id) {
      const loadedSettings = getInvoiceSettings(currentOrg.id);
      setSettings(loadedSettings);
    }
  }, [currentOrg.id]);

  const handleChange = (key: keyof InvoiceSettings, value: string | number | boolean) => {
    if (!settings) return;
    setSettings({ ...settings, [key]: value });
    setSaveStatus('idle');
  };

  const handleSave = () => {
    if (!settings) return;

    setSaveStatus('saving');

    // Validate
    if (!settings.companyName.trim()) {
      toast.error('Company name is required');
      setSaveStatus('idle');
      return;
    }

    saveInvoiceSettings(settings);

    setTimeout(() => {
      setSaveStatus('saved');
      toast.success('Invoice settings saved successfully');
      setTimeout(() => setSaveStatus('idle'), 3000);
    }, 500);
  };

  if (!settings) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#06251c] border-t-transparent" />
      </div>
    );
  }

  // Sample invoice data for preview
  const sampleInvoice = {
    invoiceNumber: `${settings.invoicePrefix}${settings.nextNumber}`,
    issueDate: new Date(),
    dueDate: new Date(Date.now() + settings.defaultDueDays * 24 * 60 * 60 * 1000),
    guestName: 'John Smith',
    guestEmail: 'john.smith@email.com',
    guestAddress: '123 Main Street, Portland, OR 97201',
    confirmationNumber: 'BK-2026-001',
    resourceName: 'Tent Campsite A1',
    checkInDate: new Date(2026, 0, 15),
    checkOutDate: new Date(2026, 0, 18),
    lineItems: [
      { description: 'Tent Campsite A1 - 3 nights', quantity: 3, unitPrice: 75, total: 225 },
      { description: 'Firewood Bundle', quantity: 2, unitPrice: 8, total: 16 },
    ],
    subtotal: 241,
    taxAmount: Math.round(241 * (settings.taxRate / 100) * 100) / 100,
    total: 241 + Math.round(241 * (settings.taxRate / 100) * 100) / 100,
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/settings"
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="font-serif text-2xl font-bold text-gray-900 sm:text-3xl">Invoice Settings</h1>
            <p className="mt-1 text-gray-600">
              Configure invoice templates and numbering
            </p>
          </div>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowPreview(!showPreview)}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50"
          >
            <Eye className="h-5 w-5" />
            {showPreview ? 'Hide Preview' : 'Preview'}
          </button>
          <button
            onClick={handleSave}
            disabled={saveStatus === 'saving'}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 font-medium shadow-sm transition-colors ${
              saveStatus === 'saved'
                ? 'bg-green-600 text-white'
                : saveStatus === 'saving'
                ? 'bg-gray-400 text-white cursor-not-allowed'
                : 'bg-[#06251c] text-white hover:bg-[#0a3d2e]'
            }`}
          >
            {saveStatus === 'saved' ? (
              <>
                <Check className="h-5 w-5" />
                Saved!
              </>
            ) : saveStatus === 'saving' ? (
              <>
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-5 w-5" />
                Save Changes
              </>
            )}
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Settings Form */}
        <div className="flex-1 space-y-6">
          {/* Invoice Numbering */}
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Hash className="h-5 w-5 text-gray-500" />
              <h2 className="text-lg font-semibold text-gray-900">Invoice Numbering</h2>
            </div>
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Invoice Prefix
                </label>
                <input
                  type="text"
                  value={settings.invoicePrefix}
                  onChange={(e) => handleChange('invoicePrefix', e.target.value)}
                  placeholder="INV-"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                />
                <p className="mt-1 text-xs text-gray-500">Prefix added to all invoice numbers</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Next Invoice Number
                </label>
                <input
                  type="number"
                  min="1"
                  value={settings.nextNumber}
                  onChange={(e) => handleChange('nextNumber', parseInt(e.target.value) || 1)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                />
                <p className="mt-1 text-xs text-gray-500">
                  Next invoice will be: {settings.invoicePrefix}{settings.nextNumber}
                </p>
              </div>
            </div>
          </div>

          {/* Company Information */}
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Building className="h-5 w-5 text-gray-500" />
              <h2 className="text-lg font-semibold text-gray-900">Company Information</h2>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Company Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={settings.companyName}
                  onChange={(e) => handleChange('companyName', e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Address
                </label>
                <textarea
                  value={settings.companyAddress}
                  onChange={(e) => handleChange('companyAddress', e.target.value)}
                  rows={2}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Billing Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <input
                      type="email"
                      value={settings.companyEmail}
                      onChange={(e) => handleChange('companyEmail', e.target.value)}
                      className="w-full rounded-lg border border-gray-300 pl-10 pr-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <input
                      type="tel"
                      value={settings.companyPhone}
                      onChange={(e) => handleChange('companyPhone', e.target.value)}
                      className="w-full rounded-lg border border-gray-300 pl-10 pr-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Logo */}
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <ImageIcon className="h-5 w-5 text-gray-500" />
              <h2 className="text-lg font-semibold text-gray-900">Invoice Logo</h2>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-gray-900">Show Logo on Invoices</div>
                  <div className="text-sm text-gray-500">
                    Display your company logo at the top of invoices
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.showLogo}
                  onClick={() => handleChange('showLogo', !settings.showLogo)}
                  className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#06251c] focus:ring-offset-2 ${
                    settings.showLogo ? 'bg-[#06251c]' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      settings.showLogo ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
              {settings.showLogo && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Logo URL
                  </label>
                  <input
                    type="url"
                    value={settings.logoUrl || ''}
                    onChange={(e) => handleChange('logoUrl', e.target.value)}
                    placeholder="https://example.com/logo.png"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                  />
                  <p className="mt-1 text-xs text-gray-500">Enter the URL to your logo image</p>
                </div>
              )}
            </div>
          </div>

          {/* Payment Terms */}
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Calendar className="h-5 w-5 text-gray-500" />
              <h2 className="text-lg font-semibold text-gray-900">Payment Terms</h2>
            </div>
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Default Due Days
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="1"
                    max="90"
                    value={settings.defaultDueDays}
                    onChange={(e) => handleChange('defaultDueDays', parseInt(e.target.value) || 30)}
                    className="w-24 rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                  />
                  <span className="text-sm text-gray-600">days after invoice date</span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tax Rate (%)
                </label>
                <div className="relative" style={{ maxWidth: '8rem' }}>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    value={settings.taxRate}
                    onChange={(e) => handleChange('taxRate', parseFloat(e.target.value) || 0)}
                    className="w-full rounded-lg border border-gray-300 pr-8 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">%</span>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tax Label
                </label>
                <input
                  type="text"
                  value={settings.taxLabel}
                  onChange={(e) => handleChange('taxLabel', e.target.value)}
                  placeholder="Tax"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                />
                <p className="mt-1 text-xs text-gray-500">e.g., Tax, Sales Tax, Lodging Tax</p>
              </div>
            </div>
          </div>

          {/* Footer & Terms */}
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <FileText className="h-5 w-5 text-gray-500" />
              <h2 className="text-lg font-semibold text-gray-900">Footer & Terms</h2>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Invoice Footer Text
                </label>
                <textarea
                  value={settings.footerText}
                  onChange={(e) => handleChange('footerText', e.target.value)}
                  rows={2}
                  placeholder="Thank you for your business!"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Terms & Conditions
                </label>
                <textarea
                  value={settings.termsAndConditions}
                  onChange={(e) => handleChange('termsAndConditions', e.target.value)}
                  rows={3}
                  placeholder="Payment terms and conditions..."
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#06251c] focus:outline-none focus:ring-1 focus:ring-[#06251c]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Invoice Preview */}
        {showPreview && (
          <div className="lg:w-[500px]">
            <div className="sticky top-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <Eye className="h-5 w-5 text-gray-500" />
                <h2 className="text-lg font-semibold text-gray-900">Invoice Preview</h2>
              </div>

              {/* Invoice Preview Content */}
              <div className="border border-gray-200 rounded-lg p-4 bg-gray-50 text-sm">
                {/* Header */}
                <div className="flex justify-between items-start mb-6">
                  <div>
                    {settings.showLogo && settings.logoUrl ? (
                      <img src={settings.logoUrl} alt="Logo" className="h-12 mb-2" />
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#06251c] text-white font-bold mb-2">
                        {settings.companyName.charAt(0)}
                      </div>
                    )}
                    <h3 className="font-bold text-gray-900">{settings.companyName}</h3>
                    <p className="text-xs text-gray-600 whitespace-pre-line">{settings.companyAddress}</p>
                    <p className="text-xs text-gray-600">{settings.companyEmail}</p>
                    <p className="text-xs text-gray-600">{settings.companyPhone}</p>
                  </div>
                  <div className="text-right">
                    <h2 className="text-xl font-bold text-[#06251c]">INVOICE</h2>
                    <p className="text-gray-600">{sampleInvoice.invoiceNumber}</p>
                    <div className="mt-2 text-xs">
                      <p><span className="text-gray-500">Date:</span> {formatInvoiceDate(sampleInvoice.issueDate)}</p>
                      <p><span className="text-gray-500">Due:</span> {formatInvoiceDate(sampleInvoice.dueDate)}</p>
                    </div>
                  </div>
                </div>

                {/* Bill To */}
                <div className="mb-4">
                  <h4 className="text-xs font-semibold text-gray-500 uppercase mb-1">Bill To</h4>
                  <p className="font-medium text-gray-900">{sampleInvoice.guestName}</p>
                  <p className="text-xs text-gray-600">{sampleInvoice.guestEmail}</p>
                  <p className="text-xs text-gray-600">{sampleInvoice.guestAddress}</p>
                </div>

                {/* Booking Reference */}
                <div className="mb-4 p-2 bg-white rounded border border-gray-200">
                  <p className="text-xs">
                    <span className="text-gray-500">Booking:</span> {sampleInvoice.confirmationNumber} | {sampleInvoice.resourceName}
                  </p>
                  <p className="text-xs text-gray-500">
                    {formatInvoiceDate(sampleInvoice.checkInDate)} - {formatInvoiceDate(sampleInvoice.checkOutDate)}
                  </p>
                </div>

                {/* Line Items */}
                <table className="w-full mb-4">
                  <thead>
                    <tr className="border-b border-gray-300">
                      <th className="text-left text-xs font-semibold text-gray-500 py-1">Description</th>
                      <th className="text-right text-xs font-semibold text-gray-500 py-1">Qty</th>
                      <th className="text-right text-xs font-semibold text-gray-500 py-1">Price</th>
                      <th className="text-right text-xs font-semibold text-gray-500 py-1">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sampleInvoice.lineItems.map((item, idx) => (
                      <tr key={idx} className="border-b border-gray-200">
                        <td className="py-1 text-gray-900">{item.description}</td>
                        <td className="py-1 text-right text-gray-600">{item.quantity}</td>
                        <td className="py-1 text-right text-gray-600">{formatInvoiceCurrency(item.unitPrice)}</td>
                        <td className="py-1 text-right text-gray-900">{formatInvoiceCurrency(item.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Totals */}
                <div className="border-t border-gray-300 pt-2">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-500">Subtotal</span>
                    <span className="text-gray-900">{formatInvoiceCurrency(sampleInvoice.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-500">{settings.taxLabel} ({settings.taxRate}%)</span>
                    <span className="text-gray-900">{formatInvoiceCurrency(sampleInvoice.taxAmount)}</span>
                  </div>
                  <div className="flex justify-between font-bold mt-2 pt-2 border-t border-gray-300">
                    <span>Total Due</span>
                    <span className="text-[#06251c]">{formatInvoiceCurrency(sampleInvoice.total)}</span>
                  </div>
                </div>

                {/* Footer */}
                {settings.footerText && (
                  <div className="mt-4 pt-4 border-t border-gray-200 text-center">
                    <p className="text-xs text-gray-600 italic">{settings.footerText}</p>
                  </div>
                )}

                {/* Terms */}
                {settings.termsAndConditions && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <p className="text-xs text-gray-500 font-medium mb-1">Terms & Conditions</p>
                    <p className="text-xs text-gray-500">{settings.termsAndConditions}</p>
                  </div>
                )}
              </div>

              <div className="mt-4 p-3 rounded-lg bg-blue-50 border border-blue-200">
                <div className="flex items-start gap-2">
                  <Info className="h-4 w-4 text-blue-600 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-blue-800">
                    This is a preview with sample data. Actual invoices will use real booking information.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
