import { Button } from "@/components/ui/button";
import { generateInvoicePDF, generateReportPDF } from "@/lib/pdf-generator";

export default function TestPDF() {
  const testInvoiceDownload = async () => {
    try {
      const testInvoiceData = {
        invoice: {
          invoiceNumber: "TEST-001",
          chalanNumber: "CH-001",
          invoiceDate: new Date(),
          customer: {
            name: "Test Customer",
            address: "123 Test Street",
            phone: "1234567890",
            gstNumber: "GST123456789",
          },
          items: [
            {
              product: {
                name: "Test Product",
                color: "Red",
                unit: "pcs",
              },
              quantity: 2,
              rate: 100,
              gstRate: 18,
              amount: 200,
              gstAmount: 36,
              totalAmount: 236,
            },
          ],
        },
        totals: {
          subtotal: 200,
          gstAmount: 36,
          total: 236,
        },
      };

      await generateInvoicePDF(testInvoiceData);
      console.log("Invoice PDF generated successfully");
    } catch (error) {
      console.error("Error generating invoice PDF:", error);
    }
  };

  const testReportDownload = async () => {
    try {
      const testReportData = {
        title: "Test Report",
        subtitle: "This is a test report",
        summary: {
          totalItems: 10,
          totalAmount: 1000,
        },
        data: [
          { name: "Item 1", value: 100 },
          { name: "Item 2", value: 200 },
        ],
        columns: [
          { key: "name", label: "Name" },
          { key: "value", label: "Value", type: "number" as const },
        ],
      };

      await generateReportPDF(testReportData);
      console.log("Report PDF generated successfully");
    } catch (error) {
      console.error("Error generating report PDF:", error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-8">PDF Generation Test</h1>
      
      <div className="space-y-6">
        <div className="p-6 border rounded-lg">
          <h2 className="text-xl font-semibold mb-4">Test Invoice PDF</h2>
          <p className="text-gray-600 mb-4">
            This will generate a sample invoice PDF with test data.
          </p>
          <Button onClick={testInvoiceDownload} className="bg-blue-600 hover:bg-blue-700">
            Generate Test Invoice PDF
          </Button>
        </div>

        <div className="p-6 border rounded-lg">
          <h2 className="text-xl font-semibold mb-4">Test Report PDF</h2>
          <p className="text-gray-600 mb-4">
            This will generate a sample report PDF with test data.
          </p>
          <Button onClick={testReportDownload} className="bg-green-600 hover:bg-green-700">
            Generate Test Report PDF
          </Button>
        </div>

        <div className="p-6 border rounded-lg bg-yellow-50">
          <h2 className="text-xl font-semibold mb-4">Important Notes</h2>
          <ul className="list-disc list-inside space-y-2 text-gray-700">
            <li>Make sure popup blockers are disabled for this site</li>
            <li>The PDF will open in a new tab and trigger the print dialog</li>
            <li>An HTML file will also be downloaded as a backup</li>
            <li>Check the browser console for any error messages</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
