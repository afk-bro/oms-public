/**
 * Invoice Store
 *
 * Manages invoices for bookings with full CRUD operations
 */

export interface InvoiceLineItem {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  organizationId: string;
  bookingId: string;
  confirmationNumber: string;
  status: 'draft' | 'sent' | 'viewed' | 'paid' | 'overdue' | 'cancelled';

  // Guest information
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  guestAddress?: string;

  // Invoice details
  issueDate: Date;
  dueDate: Date;

  // Line items
  lineItems: InvoiceLineItem[];

  // Amounts
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  total: number;
  amountPaid: number;
  balance: number;

  // Booking details for reference
  resourceName: string;
  checkInDate: Date;
  checkOutDate: Date;

  // Notes
  notes?: string;

  // Tracking
  sentAt?: Date;
  viewedAt?: Date;
  paidAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface InvoiceSettings {
  organizationId: string;
  invoicePrefix: string; // e.g., "INV-"
  nextNumber: number;
  defaultDueDays: number;
  showLogo: boolean;
  logoUrl?: string;
  companyName: string;
  companyAddress: string;
  companyEmail: string;
  companyPhone: string;
  footerText: string;
  termsAndConditions: string;
  taxLabel: string;
  taxRate: number;
}

const INVOICES_STORAGE_KEY = 'oms_invoices';
const INVOICE_SETTINGS_KEY = 'oms_invoice_settings';

// Default invoice settings
const DEFAULT_INVOICE_SETTINGS: InvoiceSettings = {
  organizationId: 'demo-campground',
  invoicePrefix: 'INV-',
  nextNumber: 1001,
  defaultDueDays: 30,
  showLogo: true,
  logoUrl: '',
  companyName: 'Pine Valley Campground',
  companyAddress: '123 Forest Road, Pine Valley, CA 95946',
  companyEmail: 'billing@pinevalley.com',
  companyPhone: '(555) 123-4567',
  footerText: 'Thank you for choosing Pine Valley Campground!',
  termsAndConditions: 'Payment is due within the specified due date. Late payments may incur additional fees.',
  taxLabel: 'Tax',
  taxRate: 8.0,
};

// Default demo invoices
const DEFAULT_INVOICES: Invoice[] = [
  {
    id: 'inv-1',
    invoiceNumber: 'INV-1001',
    organizationId: 'demo-campground',
    bookingId: 'b1',
    confirmationNumber: 'BK-2024-001',
    status: 'paid',
    guestName: 'John Smith',
    guestEmail: 'john.smith@email.com',
    guestPhone: '(555) 123-4567',
    guestAddress: '123 Main Street, Portland, OR 97201',
    issueDate: new Date(2025, 11, 15),
    dueDate: new Date(2025, 11, 25),
    lineItems: [
      { description: 'Tent Campsite A1 - 5 nights', quantity: 5, unitPrice: 75, total: 375 },
      { description: 'Firewood Bundle', quantity: 3, unitPrice: 8, total: 24 },
      { description: 'Late Checkout (2pm)', quantity: 1, unitPrice: 30, total: 30 },
    ],
    subtotal: 429,
    taxRate: 8.0,
    taxAmount: 34.32,
    total: 463.32,
    amountPaid: 463.32,
    balance: 0,
    resourceName: 'Site A1',
    checkInDate: new Date(2025, 11, 28),
    checkOutDate: new Date(2026, 0, 2),
    notes: 'Anniversary special - thank you for staying with us!',
    sentAt: new Date(2025, 11, 15, 10, 30),
    viewedAt: new Date(2025, 11, 15, 14, 22),
    paidAt: new Date(2025, 11, 20, 14, 15),
    createdAt: new Date(2025, 11, 15),
    updatedAt: new Date(2025, 11, 20),
  },
  {
    id: 'inv-2',
    invoiceNumber: 'INV-1002',
    organizationId: 'demo-campground',
    bookingId: 'b3',
    confirmationNumber: 'BK-2024-003',
    status: 'sent',
    guestName: 'Mike Wilson',
    guestEmail: 'mike.w@email.com',
    guestPhone: '(555) 345-6789',
    guestAddress: '456 Oak Ave, Seattle, WA 98101',
    issueDate: new Date(2025, 11, 20),
    dueDate: new Date(2025, 11, 27),
    lineItems: [
      { description: 'RV Site 1 - 4 nights', quantity: 4, unitPrice: 55, total: 220 },
    ],
    subtotal: 220,
    taxRate: 8.0,
    taxAmount: 17.60,
    total: 237.60,
    amountPaid: 110,
    balance: 127.60,
    resourceName: 'RV Site 1',
    checkInDate: new Date(2026, 0, 1),
    checkOutDate: new Date(2026, 0, 5),
    sentAt: new Date(2025, 11, 20, 16, 45),
    createdAt: new Date(2025, 11, 20),
    updatedAt: new Date(2025, 11, 20),
  },
];

// Initialize invoices from localStorage or use defaults
function getStoredInvoices(): Invoice[] {
  if (typeof window === 'undefined') {
    return DEFAULT_INVOICES;
  }

  try {
    const stored = localStorage.getItem(INVOICES_STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed.map((invoice: Invoice) => ({
        ...invoice,
        issueDate: new Date(invoice.issueDate),
        dueDate: new Date(invoice.dueDate),
        checkInDate: new Date(invoice.checkInDate),
        checkOutDate: new Date(invoice.checkOutDate),
        sentAt: invoice.sentAt ? new Date(invoice.sentAt) : undefined,
        viewedAt: invoice.viewedAt ? new Date(invoice.viewedAt) : undefined,
        paidAt: invoice.paidAt ? new Date(invoice.paidAt) : undefined,
        createdAt: new Date(invoice.createdAt),
        updatedAt: new Date(invoice.updatedAt),
      }));
    }
  } catch {
    // Ignore errors
  }

  // Save defaults to localStorage
  saveInvoices(DEFAULT_INVOICES);
  return DEFAULT_INVOICES;
}

// Save invoices to localStorage
function saveInvoices(invoices: Invoice[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(INVOICES_STORAGE_KEY, JSON.stringify(invoices));
  } catch {
    // Ignore errors
  }
}

// Get invoice settings from localStorage
export function getInvoiceSettings(organizationId: string): InvoiceSettings {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_INVOICE_SETTINGS, organizationId };
  }

  try {
    const stored = localStorage.getItem(INVOICE_SETTINGS_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed[organizationId]) {
        return parsed[organizationId];
      }
    }
  } catch {
    // Ignore errors
  }

  return { ...DEFAULT_INVOICE_SETTINGS, organizationId };
}

// Save invoice settings to localStorage
export function saveInvoiceSettings(settings: InvoiceSettings): void {
  if (typeof window === 'undefined') return;
  try {
    const stored = localStorage.getItem(INVOICE_SETTINGS_KEY);
    const allSettings = stored ? JSON.parse(stored) : {};
    allSettings[settings.organizationId] = settings;
    localStorage.setItem(INVOICE_SETTINGS_KEY, JSON.stringify(allSettings));
  } catch {
    // Ignore errors
  }
}

// Get all invoices for an organization
export function getInvoices(organizationId: string): Invoice[] {
  const invoices = getStoredInvoices();
  return invoices.filter(inv => inv.organizationId === organizationId);
}

// Get a specific invoice by ID
export function getInvoiceById(id: string): Invoice | null {
  const invoices = getStoredInvoices();
  return invoices.find(inv => inv.id === id) || null;
}

// Get invoices for a specific booking
export function getInvoicesByBookingId(bookingId: string): Invoice[] {
  const invoices = getStoredInvoices();
  return invoices.filter(inv => inv.bookingId === bookingId);
}

// Generate next invoice number
export function generateInvoiceNumber(organizationId: string): string {
  const settings = getInvoiceSettings(organizationId);
  const invoiceNumber = `${settings.invoicePrefix}${settings.nextNumber}`;

  // Increment the next number
  saveInvoiceSettings({
    ...settings,
    nextNumber: settings.nextNumber + 1,
  });

  return invoiceNumber;
}

// Create a new invoice
export interface CreateInvoiceInput {
  organizationId: string;
  bookingId: string;
  confirmationNumber: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  guestAddress?: string;
  lineItems: InvoiceLineItem[];
  resourceName: string;
  checkInDate: Date;
  checkOutDate: Date;
  amountPaid?: number;
  notes?: string;
  dueDays?: number;
}

export function createInvoice(input: CreateInvoiceInput): Invoice {
  const invoices = getStoredInvoices();
  const settings = getInvoiceSettings(input.organizationId);

  // Calculate totals
  const subtotal = input.lineItems.reduce((sum, item) => sum + item.total, 0);
  const taxAmount = Math.round(subtotal * (settings.taxRate / 100) * 100) / 100;
  const total = subtotal + taxAmount;
  const amountPaid = input.amountPaid || 0;
  const balance = total - amountPaid;

  // Calculate due date
  const issueDate = new Date();
  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + (input.dueDays || settings.defaultDueDays));

  const newInvoice: Invoice = {
    id: `inv-${Date.now()}`,
    invoiceNumber: generateInvoiceNumber(input.organizationId),
    organizationId: input.organizationId,
    bookingId: input.bookingId,
    confirmationNumber: input.confirmationNumber,
    status: 'draft',
    guestName: input.guestName,
    guestEmail: input.guestEmail,
    guestPhone: input.guestPhone,
    guestAddress: input.guestAddress,
    issueDate,
    dueDate,
    lineItems: input.lineItems,
    subtotal,
    taxRate: settings.taxRate,
    taxAmount,
    total,
    amountPaid,
    balance,
    resourceName: input.resourceName,
    checkInDate: input.checkInDate,
    checkOutDate: input.checkOutDate,
    notes: input.notes,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  invoices.push(newInvoice);
  saveInvoices(invoices);

  return newInvoice;
}

// Update an invoice
export function updateInvoice(id: string, updates: Partial<Invoice>): Invoice | null {
  const invoices = getStoredInvoices();
  const index = invoices.findIndex(inv => inv.id === id);

  if (index === -1) return null;

  const existingInvoice = invoices[index];
  if (!existingInvoice) return null;

  // Recalculate totals if line items changed
  if (updates.lineItems) {
    const subtotal = updates.lineItems.reduce((sum, item) => sum + item.total, 0);
    const taxRate = updates.taxRate ?? existingInvoice.taxRate;
    const taxAmount = Math.round(subtotal * (taxRate / 100) * 100) / 100;
    const total = subtotal + taxAmount;
    const amountPaid = updates.amountPaid ?? existingInvoice.amountPaid;
    const balance = total - amountPaid;

    updates.subtotal = subtotal;
    updates.taxAmount = taxAmount;
    updates.total = total;
    updates.balance = balance;
  }

  const updatedInvoice: Invoice = {
    ...existingInvoice,
    ...updates,
    updatedAt: new Date(),
  };

  invoices[index] = updatedInvoice;

  saveInvoices(invoices);
  return updatedInvoice;
}

// Send an invoice (update status and sentAt)
export function sendInvoice(id: string): Invoice | null {
  return updateInvoice(id, {
    status: 'sent',
    sentAt: new Date(),
  });
}

// Mark invoice as viewed
export function markInvoiceViewed(id: string): Invoice | null {
  const invoice = getInvoiceById(id);
  if (!invoice || invoice.viewedAt) return invoice; // Don't update if already viewed

  return updateInvoice(id, {
    status: invoice.status === 'sent' ? 'viewed' : invoice.status,
    viewedAt: new Date(),
  });
}

// Record a payment on an invoice
export function recordInvoicePayment(id: string, paymentAmount: number): Invoice | null {
  const invoice = getInvoiceById(id);
  if (!invoice) return null;

  const newAmountPaid = invoice.amountPaid + paymentAmount;
  const newBalance = invoice.total - newAmountPaid;
  const isPaid = newBalance <= 0.01; // Account for floating point

  return updateInvoice(id, {
    amountPaid: newAmountPaid,
    balance: Math.max(0, newBalance),
    status: isPaid ? 'paid' : invoice.status,
    paidAt: isPaid ? new Date() : invoice.paidAt,
  });
}

// Cancel an invoice
export function cancelInvoice(id: string): Invoice | null {
  return updateInvoice(id, {
    status: 'cancelled',
  });
}

// Delete an invoice (only drafts can be deleted)
export function deleteInvoice(id: string): boolean {
  const invoices = getStoredInvoices();
  const index = invoices.findIndex(inv => inv.id === id);

  if (index === -1) return false;

  const invoice = invoices[index];
  if (!invoice) return false;

  // Only allow deleting draft invoices
  if (invoice.status !== 'draft') {
    return false;
  }

  invoices.splice(index, 1);
  saveInvoices(invoices);

  return true;
}

// Check for overdue invoices and update their status
export function updateOverdueInvoices(organizationId: string): number {
  const invoices = getStoredInvoices();
  const now = new Date();
  let updatedCount = 0;

  invoices.forEach((invoice, index) => {
    if (
      invoice.organizationId === organizationId &&
      invoice.status !== 'paid' &&
      invoice.status !== 'cancelled' &&
      invoice.status !== 'overdue' &&
      invoice.dueDate < now &&
      invoice.balance > 0
    ) {
      invoices[index] = {
        ...invoice,
        status: 'overdue',
        updatedAt: new Date(),
      };
      updatedCount++;
    }
  });

  if (updatedCount > 0) {
    saveInvoices(invoices);
  }

  return updatedCount;
}

// Format currency for display
export function formatInvoiceCurrency(amount: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(amount);
}

// Format date for invoice display
export function formatInvoiceDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Generate and download an invoice as PDF
 * Uses the browser's print functionality with custom CSS for PDF generation
 */
export function downloadInvoicePDF(invoice: Invoice, settings: InvoiceSettings): void {
  // Create a new window for the invoice
  const printWindow = window.open('', '_blank', 'width=850,height=1100');
  if (!printWindow) {
    console.error('Could not open print window');
    return;
  }

  // Generate the invoice HTML
  const invoiceHTML = generateInvoiceHTML(invoice, settings);

  // Write the HTML to the new window
  printWindow.document.write(invoiceHTML);
  printWindow.document.close();

  // Wait for content to load, then print
  printWindow.onload = () => {
    setTimeout(() => {
      printWindow.print();
    }, 250);
  };
}

/**
 * Generate invoice HTML for PDF
 */
function generateInvoiceHTML(invoice: Invoice, settings: InvoiceSettings): string {
  const getStatusBadge = (status: Invoice['status']) => {
    const styles: Record<Invoice['status'], { bg: string; text: string; label: string }> = {
      draft: { bg: '#f3f4f6', text: '#374151', label: 'DRAFT' },
      sent: { bg: '#dbeafe', text: '#1d4ed8', label: 'SENT' },
      viewed: { bg: '#f3e8ff', text: '#7c3aed', label: 'VIEWED' },
      paid: { bg: '#dcfce7', text: '#15803d', label: 'PAID' },
      overdue: { bg: '#fee2e2', text: '#dc2626', label: 'OVERDUE' },
      cancelled: { bg: '#e5e7eb', text: '#4b5563', label: 'CANCELLED' },
    };
    return styles[status] || styles.draft;
  };

  const statusBadge = getStatusBadge(invoice.status);

  const lineItemsHTML = invoice.lineItems.map((item, idx) => {
    const bgStyle = idx % 2 === 1 ? 'background-color: #f9fafb;' : '';
    return '<tr style="border-bottom: 1px solid #e5e7eb; ' + bgStyle + '">' +
      '<td style="padding: 12px 16px; color: #111827;">' + item.description + '</td>' +
      '<td style="padding: 12px 16px; text-align: center; color: #4b5563;">' + item.quantity + '</td>' +
      '<td style="padding: 12px 16px; text-align: right; color: #4b5563;">' + formatInvoiceCurrency(item.unitPrice) + '</td>' +
      '<td style="padding: 12px 16px; text-align: right; font-weight: 500; color: #111827;">' + formatInvoiceCurrency(item.total) + '</td>' +
      '</tr>';
  }).join('');

  // Build logo HTML
  const logoHTML = settings.showLogo && settings.logoUrl
    ? '<img src="' + settings.logoUrl + '" alt="' + settings.companyName + '" class="company-logo">'
    : '<div class="company-logo-placeholder">' + settings.companyName.charAt(0) + '</div>';

  // Build payment section HTML
  let paymentHTML = '';
  if (invoice.amountPaid > 0) {
    const balanceClass = invoice.balance > 0 ? 'balance-positive' : 'balance-zero';
    paymentHTML = '<div class="total-row paid-row">' +
      '<span class="total-label">Amount Paid</span>' +
      '<span class="total-value">-' + formatInvoiceCurrency(invoice.amountPaid) + '</span>' +
      '</div>' +
      '<div class="total-divider"></div>' +
      '<div class="total-row balance-row ' + balanceClass + '">' +
      '<span class="total-label">Balance Due</span>' +
      '<span class="total-value">' + formatInvoiceCurrency(invoice.balance) + '</span>' +
      '</div>';
  }

  // Build notes HTML
  const notesHTML = invoice.notes
    ? '<div class="notes-box"><div class="notes-title">Notes</div><div class="notes-text">' + invoice.notes + '</div></div>'
    : '';

  // Build thank you HTML
  const thankYouHTML = settings.footerText
    ? '<div class="thank-you">' + settings.footerText + '</div>'
    : '';

  // Build terms HTML
  const termsHTML = settings.termsAndConditions
    ? '<div class="terms-box"><div class="terms-title">Payment Terms & Conditions</div><div class="terms-text">' + settings.termsAndConditions + '</div></div>'
    : '';

  // Build phone contact
  const phoneContact = settings.companyPhone
    ? ' or call <strong>' + settings.companyPhone + '</strong>'
    : '';

  // Due date style
  const dueDateStyle = invoice.status === 'overdue' ? ' style="color: #dc2626;"' : '';

  return '<!DOCTYPE html>' +
    '<html>' +
    '<head>' +
    '<meta charset="UTF-8">' +
    '<title>Invoice ' + invoice.invoiceNumber + ' - ' + settings.companyName + '</title>' +
    '<style>' +
    "@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Cormorant+Garamond:ital,wght@0,400;0,600;1,400&display=swap');" +
    '* { margin: 0; padding: 0; box-sizing: border-box; }' +
    "body { font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; font-size: 14px; line-height: 1.5; color: #111827; background: white; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }" +
    '.invoice-container { max-width: 800px; margin: 0 auto; padding: 40px; }' +
    '.header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 32px; padding-bottom: 24px; border-bottom: 2px solid #e5e7eb; }' +
    '.company-logo { height: 64px; max-width: 180px; object-fit: contain; margin-bottom: 16px; }' +
    '.company-logo-placeholder { width: 64px; height: 64px; background-color: #06251c; color: white; font-size: 28px; font-weight: bold; display: flex; align-items: center; justify-content: center; border-radius: 12px; margin-bottom: 16px; }' +
    '.company-name { font-size: 20px; font-weight: 700; color: #111827; margin-bottom: 4px; }' +
    '.company-info { font-size: 13px; color: #4b5563; line-height: 1.6; }' +
    '.invoice-title { font-size: 32px; font-weight: 700; color: #06251c; letter-spacing: -0.5px; margin-bottom: 8px; }' +
    '.invoice-number { font-size: 18px; font-weight: 600; color: #374151; margin-bottom: 12px; }' +
    '.status-badge { display: inline-block; padding: 4px 12px; border-radius: 9999px; font-size: 12px; font-weight: 600; margin-bottom: 16px; }' +
    '.date-row { display: flex; justify-content: flex-end; gap: 16px; font-size: 13px; margin-bottom: 4px; }' +
    '.date-label { color: #6b7280; }' +
    '.date-value { font-weight: 500; }' +
    '.details-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 32px; margin-bottom: 32px; }' +
    '.section-title { font-size: 11px; font-weight: 600; color: #6b7280; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 12px; }' +
    '.info-box { background-color: #f9fafb; border-radius: 8px; padding: 16px; }' +
    '.guest-name { font-size: 18px; font-weight: 600; color: #111827; }' +
    '.guest-info { font-size: 13px; color: #4b5563; margin-top: 8px; line-height: 1.6; }' +
    '.booking-row { display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 8px; }' +
    '.booking-label { color: #6b7280; }' +
    '.booking-value { font-weight: 500; color: #111827; }' +
    '.items-table { width: 100%; border-collapse: collapse; margin-bottom: 32px; }' +
    '.items-table th { text-align: left; padding: 12px 16px; font-size: 11px; font-weight: 600; color: #6b7280; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 2px solid #d1d5db; }' +
    '.items-table th:nth-child(2) { text-align: center; width: 80px; }' +
    '.items-table th:nth-child(3), .items-table th:nth-child(4) { text-align: right; width: 120px; }' +
    '.totals-container { display: flex; justify-content: flex-end; margin-bottom: 32px; }' +
    '.totals-box { width: 320px; background-color: #f9fafb; border-radius: 8px; padding: 16px; }' +
    '.total-row { display: flex; justify-content: space-between; font-size: 14px; margin-bottom: 8px; }' +
    '.total-label { color: #4b5563; }' +
    '.total-value { font-weight: 500; color: #111827; }' +
    '.total-divider { border-top: 1px solid #d1d5db; margin: 8px 0; padding-top: 8px; }' +
    '.grand-total { font-size: 18px; font-weight: 700; }' +
    '.grand-total .total-value { color: #06251c; }' +
    '.paid-row { color: #15803d; }' +
    '.balance-row { font-size: 18px; font-weight: 700; }' +
    '.balance-positive { color: #dc2626; }' +
    '.balance-zero { color: #15803d; }' +
    '.notes-box { background-color: #fefce8; border: 1px solid #fef08a; border-radius: 8px; padding: 16px; margin-bottom: 24px; }' +
    '.notes-title { font-size: 11px; font-weight: 600; color: #6b7280; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px; }' +
    '.notes-text { font-size: 13px; color: #374151; }' +
    '.footer { border-top: 2px solid #e5e7eb; padding-top: 24px; margin-top: auto; }' +
    ".thank-you { text-align: center; font-family: 'Cormorant Garamond', Georgia, serif; font-size: 20px; font-style: italic; color: #06251c; margin-bottom: 24px; }" +
    '.terms-box { background-color: #f9fafb; border-radius: 8px; padding: 16px; }' +
    '.terms-title { font-size: 11px; font-weight: 600; color: #6b7280; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px; }' +
    '.terms-text { font-size: 12px; color: #4b5563; line-height: 1.6; }' +
    '.contact-footer { margin-top: 24px; padding-top: 16px; border-top: 1px solid #e5e7eb; text-align: center; font-size: 12px; color: #6b7280; }' +
    '.contact-footer strong { font-weight: 500; color: #374151; }' +
    '@media print { body { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; } .invoice-container { padding: 0; max-width: none; } @page { size: A4; margin: 20mm; } }' +
    '</style>' +
    '</head>' +
    '<body>' +
    '<div class="invoice-container">' +
    '<div class="header">' +
    '<div>' +
    logoHTML +
    '<div class="company-name">' + settings.companyName + '</div>' +
    '<div class="company-info">' +
    settings.companyAddress.split('\n').join('<br>') + '<br>' +
    settings.companyEmail + '<br>' +
    settings.companyPhone +
    '</div>' +
    '</div>' +
    '<div style="text-align: right;">' +
    '<div class="invoice-title">INVOICE</div>' +
    '<div class="invoice-number">' + invoice.invoiceNumber + '</div>' +
    '<div class="status-badge" style="background-color: ' + statusBadge.bg + '; color: ' + statusBadge.text + ';">' +
    statusBadge.label +
    '</div>' +
    '<div class="date-row">' +
    '<span class="date-label">Issue Date:</span>' +
    '<span class="date-value">' + formatInvoiceDate(invoice.issueDate) + '</span>' +
    '</div>' +
    '<div class="date-row">' +
    '<span class="date-label">Due Date:</span>' +
    '<span class="date-value"' + dueDateStyle + '>' + formatInvoiceDate(invoice.dueDate) + '</span>' +
    '</div>' +
    '</div>' +
    '</div>' +
    '<div class="details-grid">' +
    '<div>' +
    '<div class="section-title">Bill To</div>' +
    '<div class="info-box">' +
    '<div class="guest-name">' + invoice.guestName + '</div>' +
    '<div class="guest-info">' +
    invoice.guestEmail + '<br>' +
    (invoice.guestPhone ? invoice.guestPhone + '<br>' : '') +
    (invoice.guestAddress ? '<br>' + invoice.guestAddress : '') +
    '</div>' +
    '</div>' +
    '</div>' +
    '<div>' +
    '<div class="section-title">Booking Details</div>' +
    '<div class="info-box">' +
    '<div class="booking-row"><span class="booking-label">Confirmation #:</span><span class="booking-value">' + invoice.confirmationNumber + '</span></div>' +
    '<div class="booking-row"><span class="booking-label">Resource:</span><span class="booking-value">' + invoice.resourceName + '</span></div>' +
    '<div class="booking-row"><span class="booking-label">Check-in:</span><span class="booking-value">' + formatInvoiceDate(invoice.checkInDate) + '</span></div>' +
    '<div class="booking-row"><span class="booking-label">Check-out:</span><span class="booking-value">' + formatInvoiceDate(invoice.checkOutDate) + '</span></div>' +
    '</div>' +
    '</div>' +
    '</div>' +
    '<table class="items-table">' +
    '<thead><tr><th>Description</th><th>Qty</th><th>Unit Price</th><th>Amount</th></tr></thead>' +
    '<tbody>' + lineItemsHTML + '</tbody>' +
    '</table>' +
    '<div class="totals-container">' +
    '<div class="totals-box">' +
    '<div class="total-row"><span class="total-label">Subtotal</span><span class="total-value">' + formatInvoiceCurrency(invoice.subtotal) + '</span></div>' +
    '<div class="total-row"><span class="total-label">' + settings.taxLabel + ' (' + invoice.taxRate + '%)</span><span class="total-value">' + formatInvoiceCurrency(invoice.taxAmount) + '</span></div>' +
    '<div class="total-divider"></div>' +
    '<div class="total-row grand-total"><span class="total-label">Total</span><span class="total-value">' + formatInvoiceCurrency(invoice.total) + '</span></div>' +
    paymentHTML +
    '</div>' +
    '</div>' +
    notesHTML +
    '<div class="footer">' +
    thankYouHTML +
    termsHTML +
    '<div class="contact-footer">Questions? Contact us at <strong>' + settings.companyEmail + '</strong>' + phoneContact + '</div>' +
    '</div>' +
    '</div>' +
    '</body>' +
    '</html>';
}
