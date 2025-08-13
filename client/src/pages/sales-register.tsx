import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { generateInvoicePDF, generateReportPDF } from "@/lib/pdf-generator";
import type { SalesInvoice, Customer } from "@shared/schema";

interface SalesInvoiceWithCustomer extends SalesInvoice {
  customer?: Customer;
}

export default function SalesRegister() {
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const { data: invoices, isLoading } = useQuery<SalesInvoice[]>({
    queryKey: ["/api/sales-invoices"],
  });

  const { data: customers } = useQuery<Customer[]>({
    queryKey: ["/api/customers"],
  });

  const getCustomerName = (customerId: string) => {
    const customer = customers?.find(c => c.id === customerId);
    return customer?.name || "Unknown Customer";
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
        return <Badge variant="default">Paid</Badge>;
      case "partial":
        return <Badge variant="secondary">Partial</Badge>;
      default:
        return <Badge variant="outline">Pending</Badge>;
    }
  };

  const filteredInvoices = invoices?.filter(invoice => {
    if (!dateFrom && !dateTo) return true;
    
    const invoiceDate = new Date(invoice.invoiceDate);
    const fromDate = dateFrom ? new Date(dateFrom) : new Date("2000-01-01");
    const toDate = dateTo ? new Date(dateTo) : new Date("2030-12-31");
    
    return invoiceDate >= fromDate && invoiceDate <= toDate;
  });

  const totalAmount = filteredInvoices?.reduce((sum, invoice) => 
    sum + parseFloat(invoice.totalAmount), 0
  ) || 0;

  const totalOutstanding = filteredInvoices?.reduce((sum, invoice) => 
    sum + parseFloat(invoice.outstandingAmount), 0
  ) || 0;

  const handleExportPDF = async () => {
    try {
      const reportData = {
        title: "Sales Register Report",
        subtitle: `Generated on ${new Date().toLocaleDateString('en-IN')}`,
        summary: {
          totalAmount: totalAmount,
          totalOutstanding: totalOutstanding,
          totalInvoices: filteredInvoices?.length || 0,
        },
        data: filteredInvoices?.map(invoice => ({
          date: new Date(invoice.invoiceDate).toLocaleDateString('en-IN'),
          invoiceNumber: invoice.invoiceNumber,
          chalanNumber: invoice.chalanNumber || '-',
          customer: getCustomerName(invoice.customerId),
          amount: parseFloat(invoice.totalAmount),
          outstanding: parseFloat(invoice.outstandingAmount),
          status: invoice.status,
        })) || [],
        columns: [
          { key: "date", label: "Date" },
          { key: "invoiceNumber", label: "Invoice No" },
          { key: "chalanNumber", label: "Chalan No" },
          { key: "customer", label: "Customer" },
          { key: "amount", label: "Amount", type: "currency" as const },
          { key: "outstanding", label: "Outstanding", type: "currency" as const },
          { key: "status", label: "Status" },
        ],
      };

      await generateReportPDF(reportData);
    } catch (error) {
      console.error("Error exporting PDF:", error);
    }
  };

  const handleDownloadInvoice = async (invoice: SalesInvoice) => {
    try {
      // Get customer details
      const customer = customers?.find(c => c.id === invoice.customerId);
      if (!customer) {
        console.error("Customer not found");
        return;
      }

      // Get invoice items (you might need to fetch these from the API)
      // For now, we'll create a basic structure
      const invoiceData = {
        invoice: {
          ...invoice,
          customer,
          items: [{
            product: { name: "Product", unit: "pcs" },
            quantity: 1,
            rate: parseFloat(invoice.totalAmount),
            gstRate: 0,
            amount: parseFloat(invoice.totalAmount),
            gstAmount: 0,
            totalAmount: parseFloat(invoice.totalAmount),
          }],
        },
        totals: {
          subtotal: parseFloat(invoice.subtotal),
          gstAmount: parseFloat(invoice.gstAmount || "0"),
          total: parseFloat(invoice.totalAmount),
        },
      };

      await generateInvoicePDF(invoiceData);
    } catch (error) {
      console.error("Error downloading invoice:", error);
    }
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-900">Sales Register</h2>
        <p className="text-slate-600">View all sales transactions and generate reports</p>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div>
              <Label htmlFor="dateFrom">From Date</Label>
              <Input
                type="date"
                id="dateFrom"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="dateTo">To Date</Label>
              <Input
                type="date"
                id="dateTo"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
              />
            </div>
            <div>
              <Button 
                variant="outline"
                onClick={() => {
                  setDateFrom("");
                  setDateTo("");
                }}
              >
                Clear Filters
              </Button>
            </div>
            <div>
              <Button onClick={handleExportPDF} className="bg-primary-600 hover:bg-primary-700">
                <i className="fas fa-download mr-2"></i>
                Export PDF
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Total Sales</p>
                <p className="text-2xl font-bold text-slate-900">₹{totalAmount.toLocaleString()}</p>
              </div>
              <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-chart-line text-emerald-600"></i>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Total Outstanding</p>
                <p className="text-2xl font-bold text-slate-900">₹{totalOutstanding.toLocaleString()}</p>
              </div>
              <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-clock text-amber-600"></i>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Total Invoices</p>
                <p className="text-2xl font-bold text-slate-900">{filteredInvoices?.length || 0}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-file-invoice text-blue-600"></i>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Sales Register Table */}
      <Card>
        <CardHeader>
          <CardTitle>Sales Register</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Invoice No</TableHead>
                <TableHead>Chalan No</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Outstanding</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredInvoices?.map((invoice) => (
                <TableRow key={invoice.id}>
                  <TableCell>
                    {new Date(invoice.invoiceDate).toLocaleDateString("en-IN")}
                  </TableCell>
                  <TableCell className="font-medium">{invoice.invoiceNumber}</TableCell>
                  <TableCell>{invoice.chalanNumber || "-"}</TableCell>
                  <TableCell>{getCustomerName(invoice.customerId)}</TableCell>
                  <TableCell>₹{parseFloat(invoice.totalAmount).toLocaleString()}</TableCell>
                  <TableCell>₹{parseFloat(invoice.outstandingAmount).toLocaleString()}</TableCell>
                  <TableCell>{getStatusBadge(invoice.status)}</TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button size="sm" variant="outline">
                        <i className="fas fa-eye"></i>
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleDownloadInvoice(invoice)}
                      >
                        <i className="fas fa-download"></i>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {(!filteredInvoices || filteredInvoices.length === 0) && (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-slate-500">
                    No sales invoices found for the selected criteria.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
