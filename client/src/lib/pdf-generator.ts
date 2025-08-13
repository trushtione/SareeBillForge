interface InvoiceData {
  invoice: {
    invoiceNumber: string;
    chalanNumber?: string | null;
    invoiceDate: string | Date;
    customer: {
      name: string;
      address?: string | null;
      phone?: string | null;
      gstNumber?: string | null;
    };
    items: Array<{
      product?: {
        name: string;
        color?: string | null;
        unit: string;
      };
      quantity: number;
      rate: number;
      gstRate: number;
      amount: number;
      gstAmount: number;
      totalAmount: number;
    }>;
  };
  totals: {
    subtotal: number;
    gstAmount: number;
    total: number;
  };
}

interface ReportData {
  title: string;
  subtitle: string;
  summary: Record<string, number | string>;
  data: Record<string, any>[];
  columns: Array<{
    key: string;
    label: string;
    type?: 'text' | 'number' | 'currency' | 'date';
  }>;
}

export async function generateInvoicePDF(invoiceData: InvoiceData): Promise<void> {
  try {
    console.log("Starting invoice PDF generation...");
    
    // Create PDF content using a simple HTML-to-PDF approach
    const pdfContent = generateInvoiceHTML(invoiceData);
    console.log("HTML content generated successfully");
    
    // Create a new window/tab for printing
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      throw new Error('Could not open print window. Please allow popups for this site.');
    }

    console.log("Print window opened successfully");

    printWindow.document.write(pdfContent);
    printWindow.document.close();

    // Wait for content to load then trigger print
    printWindow.onload = () => {
      console.log("Content loaded, triggering print...");
      printWindow.print();
      // Close the window after printing
      setTimeout(() => {
        printWindow.close();
        console.log("Print window closed");
      }, 1000);
    };

    // Also create a downloadable blob URL as backup
    console.log("Creating downloadable HTML file...");
    const blob = new Blob([pdfContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `invoice-${invoiceData.invoice.invoiceNumber}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    console.log("HTML file download initiated");

  } catch (error) {
    console.error('Error generating PDF:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    throw new Error(`Failed to generate PDF: ${errorMessage}. Please try again.`);
  }
}

export async function generateReportPDF(reportData: ReportData): Promise<void> {
  try {
    console.log("Starting report PDF generation...");
    
    const pdfContent = generateReportHTML(reportData);
    console.log("Report HTML content generated successfully");
    
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      throw new Error('Could not open print window. Please allow popups for this site.');
    }

    console.log("Print window opened successfully");

    printWindow.document.write(pdfContent);
    printWindow.document.close();

    printWindow.onload = () => {
      console.log("Report content loaded, triggering print...");
      printWindow.print();
      setTimeout(() => {
        printWindow.close();
        console.log("Report print window closed");
      }, 1000);
    };

    // Also create downloadable version
    console.log("Creating downloadable report HTML file...");
    const blob = new Blob([pdfContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${reportData.title.toLowerCase().replace(/\s+/g, '-')}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    console.log("Report HTML file download initiated");

  } catch (error) {
    console.error('Error generating report PDF:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    throw new Error(`Failed to generate report PDF: ${errorMessage}. Please try again.`);
  }
}

function generateInvoiceHTML(data: InvoiceData): string {
  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatCurrency = (amount: number) => {
    return `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
  };

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Invoice ${data.invoice.invoiceNumber}</title>
      <style>
        @media print {
          body { margin: 0; }
          .no-print { display: none; }
        }
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          line-height: 1.4;
          color: #333;
          max-width: 800px;
          margin: 0 auto;
          padding: 20px;
        }
        .header {
          text-align: center;
          margin-bottom: 30px;
          border-bottom: 3px solid #2563eb;
          padding-bottom: 20px;
        }
        .company-name {
          font-size: 28px;
          font-weight: bold;
          color: #2563eb;
          margin: 0;
        }
        .company-subtitle {
          font-size: 14px;
          color: #64748b;
          margin: 5px 0 0 0;
        }
        .invoice-title {
          font-size: 24px;
          font-weight: bold;
          margin: 20px 0 10px 0;
          color: #1e293b;
        }
        .invoice-details {
          display: flex;
          justify-content: space-between;
          margin-bottom: 30px;
        }
        .invoice-info, .customer-info {
          width: 48%;
        }
        .info-title {
          font-weight: bold;
          color: #2563eb;
          margin-bottom: 10px;
          font-size: 16px;
        }
        .info-line {
          margin-bottom: 5px;
          font-size: 14px;
        }
        .items-table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 30px;
        }
        .items-table th {
          background-color: #f1f5f9;
          padding: 12px 8px;
          text-align: left;
          font-weight: 600;
          color: #334155;
          border: 1px solid #e2e8f0;
          font-size: 14px;
        }
        .items-table td {
          padding: 10px 8px;
          border: 1px solid #e2e8f0;
          font-size: 13px;
        }
        .items-table tbody tr:nth-child(even) {
          background-color: #f8fafc;
        }
        .text-right {
          text-align: right;
        }
        .text-center {
          text-align: center;
        }
        .totals-section {
          margin-left: auto;
          width: 300px;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          overflow: hidden;
        }
        .total-row {
          display: flex;
          justify-content: space-between;
          padding: 10px 15px;
          border-bottom: 1px solid #e2e8f0;
        }
        .total-row:last-child {
          border-bottom: none;
          background-color: #2563eb;
          color: white;
          font-weight: bold;
          font-size: 16px;
        }
        .footer {
          margin-top: 50px;
          text-align: center;
          font-size: 12px;
          color: #64748b;
          border-top: 1px solid #e2e8f0;
          padding-top: 20px;
        }
        @media (max-width: 600px) {
          .invoice-details {
            flex-direction: column;
          }
          .invoice-info, .customer-info {
            width: 100%;
            margin-bottom: 20px;
          }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1 class="company-name">SHANTOSHI TAX</h1>
        <p class="company-subtitle">Business Management System</p>
        <h2 class="invoice-title">TAX INVOICE</h2>
      </div>

      <div class="invoice-details">
        <div class="invoice-info">
          <div class="info-title">Invoice Details</div>
          <div class="info-line"><strong>Invoice No:</strong> ${data.invoice.invoiceNumber}</div>
          ${data.invoice.chalanNumber ? `<div class="info-line"><strong>Chalan No:</strong> ${data.invoice.chalanNumber}</div>` : ''}
          <div class="info-line"><strong>Date:</strong> ${formatDate(data.invoice.invoiceDate)}</div>
        </div>
        
        <div class="customer-info">
          <div class="info-title">Bill To</div>
          <div class="info-line"><strong>${data.invoice.customer.name}</strong></div>
          ${data.invoice.customer.address ? `<div class="info-line">${data.invoice.customer.address}</div>` : ''}
          ${data.invoice.customer.phone ? `<div class="info-line">Phone: ${data.invoice.customer.phone}</div>` : ''}
          ${data.invoice.customer.gstNumber ? `<div class="info-line">GST: ${data.invoice.customer.gstNumber}</div>` : ''}
        </div>
      </div>

      <table class="items-table">
        <thead>
          <tr>
            <th style="width: 5%">Sr.</th>
            <th style="width: 35%">Product Description</th>
            <th style="width: 10%" class="text-center">Qty</th>
            <th style="width: 12%" class="text-right">Rate</th>
            <th style="width: 8%" class="text-center">GST%</th>
            <th style="width: 15%" class="text-right">Taxable Amount</th>
            <th style="width: 15%" class="text-right">Total Amount</th>
          </tr>
        </thead>
        <tbody>
          ${data.invoice.items.map((item, index) => `
            <tr>
              <td class="text-center">${index + 1}</td>
              <td>
                <strong>${item.product?.name || 'Product'}</strong>
                ${item.product?.color ? `<br><small>Color: ${item.product.color}</small>` : ''}
              </td>
              <td class="text-center">${item.quantity.toFixed(3)} ${item.product?.unit || 'pcs'}</td>
              <td class="text-right">${formatCurrency(item.rate)}</td>
              <td class="text-center">${item.gstRate.toFixed(1)}%</td>
              <td class="text-right">${formatCurrency(item.amount)}</td>
              <td class="text-right">${formatCurrency(item.totalAmount)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      <div class="totals-section">
        <div class="total-row">
          <span>Subtotal:</span>
          <span>${formatCurrency(data.totals.subtotal)}</span>
        </div>
        <div class="total-row">
          <span>GST Amount:</span>
          <span>${formatCurrency(data.totals.gstAmount)}</span>
        </div>
        <div class="total-row">
          <span>Total Amount:</span>
          <span>${formatCurrency(data.totals.total)}</span>
        </div>
      </div>

      <div class="footer">
        <p>Thank you for your business!</p>
        <p>This is a computer-generated invoice and does not require a signature.</p>
        <p>Generated on ${new Date().toLocaleString('en-IN')}</p>
      </div>
    </body>
    </html>
  `;
}

function generateReportHTML(data: ReportData): string {
  const formatValue = (value: any, type: string = 'text') => {
    if (value === null || value === undefined) return '-';
    
    switch (type) {
      case 'currency':
        return `₹${Number(value).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
      case 'number':
        return Number(value).toLocaleString('en-IN');
      case 'date':
        return new Date(value).toLocaleDateString('en-IN');
      default:
        return String(value);
    }
  };

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>${data.title}</title>
      <style>
        @media print {
          body { margin: 0; }
          .no-print { display: none; }
        }
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          line-height: 1.4;
          color: #333;
          max-width: 1000px;
          margin: 0 auto;
          padding: 20px;
        }
        .header {
          text-align: center;
          margin-bottom: 30px;
          border-bottom: 3px solid #2563eb;
          padding-bottom: 20px;
        }
        .company-name {
          font-size: 28px;
          font-weight: bold;
          color: #2563eb;
          margin: 0;
        }
        .report-title {
          font-size: 24px;
          font-weight: bold;
          margin: 20px 0 10px 0;
          color: #1e293b;
        }
        .report-subtitle {
          font-size: 16px;
          color: #64748b;
          margin: 0;
        }
        .report-table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 30px;
        }
        .report-table th {
          background-color: #f1f5f9;
          padding: 12px 8px;
          text-align: left;
          font-weight: 600;
          color: #334155;
          border: 1px solid #e2e8f0;
          font-size: 14px;
        }
        .report-table td {
          padding: 10px 8px;
          border: 1px solid #e2e8f0;
          font-size: 13px;
        }
        .report-table tbody tr:nth-child(even) {
          background-color: #f8fafc;
        }
        .text-right {
          text-align: right;
        }
        .text-center {
          text-align: center;
        }
        .summary-section {
          background-color: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          padding: 20px;
          margin-top: 20px;
        }
        .summary-title {
          font-size: 18px;
          font-weight: bold;
          color: #2563eb;
          margin-bottom: 15px;
        }
        .summary-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 15px;
        }
        .summary-item {
          display: flex;
          justify-content: space-between;
          padding: 8px 0;
          border-bottom: 1px solid #e2e8f0;
        }
        .summary-item:last-child {
          border-bottom: none;
          font-weight: bold;
          font-size: 16px;
        }
        .footer {
          margin-top: 50px;
          text-align: center;
          font-size: 12px;
          color: #64748b;
          border-top: 1px solid #e2e8f0;
          padding-top: 20px;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1 class="company-name">SHANTOSHI TAX</h1>
        <p class="company-subtitle">Business Management System</p>
        <h2 class="report-title">${data.title}</h2>
        ${data.subtitle ? `<p class="report-subtitle">${data.subtitle}</p>` : ''}
      </div>

      <table class="report-table">
        <thead>
          <tr>
            ${data.columns.map(col => `<th class="${col.type === 'number' || col.type === 'currency' ? 'text-right' : ''}">${col.label}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${data.data.map(row => `
            <tr>
              ${data.columns.map(col => `
                <td class="${col.type === 'number' || col.type === 'currency' ? 'text-right' : ''}">
                  ${formatValue(row[col.key], col.type)}
                </td>
              `).join('')}
            </tr>
          `).join('')}
        </tbody>
      </table>

      ${data.summary ? `
        <div class="summary-section">
          <div class="summary-title">Summary</div>
          <div class="summary-grid">
            ${Object.entries(data.summary).map(([key, value]) => `
              <div class="summary-item">
                <span>${key}:</span>
                <span>${formatValue(value, 'currency')}</span>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <div class="footer">
        <p>Generated on ${new Date().toLocaleString('en-IN')}</p>
        <p>TextilePro Business Management System</p>
      </div>
    </body>
    </html>
  `;
}

// Export utility functions for other components to use
export { generateReportHTML, generateInvoiceHTML };
