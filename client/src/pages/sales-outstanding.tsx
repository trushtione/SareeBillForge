import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { generateReportPDF } from "@/lib/pdf-generator";
import type { SalesInvoice, Customer } from "@shared/schema";

export default function SalesOutstanding() {
  const [searchTerm, setSearchTerm] = useState("");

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

  const outstandingInvoices = invoices?.filter(invoice => 
    parseFloat(invoice.outstandingAmount) > 0
  ) || [];

  const filteredInvoices = outstandingInvoices.filter(invoice => {
    const customerName = getCustomerName(invoice.customerId).toLowerCase();
    const invoiceNumber = invoice.invoiceNumber.toLowerCase();
    const search = searchTerm.toLowerCase();
    
    return customerName.includes(search) || invoiceNumber.includes(search);
  });

  const totalOutstanding = filteredInvoices.reduce((sum, invoice) => 
    sum + parseFloat(invoice.outstandingAmount), 0
  );

  const overdueInvoices = filteredInvoices.filter(invoice => {
    const dueDate = new Date(invoice.invoiceDate);
    dueDate.setDate(dueDate.getDate() + 30); // Assuming 30 days payment terms
    return new Date() > dueDate;
  });

  const getStatusBadge = (invoice: SalesInvoice) => {
    const dueDate = new Date(invoice.invoiceDate);
    dueDate.setDate(dueDate.getDate() + 30);
    const isOverdue = new Date() > dueDate;

    if (isOverdue) {
      return <Badge variant="destructive">Overdue</Badge>;
    }
    
    const daysDiff = Math.ceil((dueDate.getTime() - new Date().getTime()) / (1000 * 3600 * 24));
    if (daysDiff <= 7) {
      return <Badge variant="secondary">Due Soon</Badge>;
    }
    
    return <Badge variant="outline">Current</Badge>;
  };

  const handleExportPDF = async () => {
    try {
      const reportData = {
        title: "Sales Outstanding Report",
        subtitle: `Generated on ${new Date().toLocaleDateString('en-IN')}`,
        summary: {
          totalOutstanding: totalOutstanding,
          totalInvoices: filteredInvoices.length,
          overdueInvoices: overdueInvoices.length,
        },
        data: filteredInvoices.map(invoice => ({
          invoiceNumber: invoice.invoiceNumber,
          customer: getCustomerName(invoice.customerId),
          date: new Date(invoice.invoiceDate).toLocaleDateString('en-IN'),
          amount: parseFloat(invoice.totalAmount),
          outstanding: parseFloat(invoice.outstandingAmount),
          status: parseFloat(invoice.outstandingAmount) > 0 ? 'Outstanding' : 'Paid',
        })),
        columns: [
          { key: "invoiceNumber", label: "Invoice No" },
          { key: "customer", label: "Customer" },
          { key: "date", label: "Date" },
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

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-900">Sales Outstanding</h2>
        <p className="text-slate-600">Track pending payments from customers</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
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
                <p className="text-sm font-medium text-slate-600">Overdue Invoices</p>
                <p className="text-2xl font-bold text-slate-900">{overdueInvoices.length}</p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-exclamation-triangle text-red-600"></i>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Pending Invoices</p>
                <p className="text-2xl font-bold text-slate-900">{filteredInvoices.length}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-file-invoice text-blue-600"></i>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Actions */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Filters & Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div>
              <Label htmlFor="search">Search Customer/Invoice</Label>
              <Input
                id="search"
                placeholder="Search by customer name or invoice number..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div></div>
            <div>
              <Button onClick={handleExportPDF} className="bg-primary-600 hover:bg-primary-700">
                <i className="fas fa-download mr-2"></i>
                Export PDF
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Outstanding Table */}
      <Card>
        <CardHeader>
          <CardTitle>Outstanding Invoices</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Invoice No</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Total Amount</TableHead>
                <TableHead>Outstanding</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredInvoices.map((invoice) => (
                <TableRow key={invoice.id}>
                  <TableCell className="font-medium">
                    {getCustomerName(invoice.customerId)}
                  </TableCell>
                  <TableCell>{invoice.invoiceNumber}</TableCell>
                  <TableCell>
                    {new Date(invoice.invoiceDate).toLocaleDateString("en-IN")}
                  </TableCell>
                  <TableCell>₹{parseFloat(invoice.totalAmount).toLocaleString()}</TableCell>
                  <TableCell className="font-medium text-red-600">
                    ₹{parseFloat(invoice.outstandingAmount).toLocaleString()}
                  </TableCell>
                  <TableCell>{getStatusBadge(invoice)}</TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button size="sm" variant="outline">
                        <i className="fas fa-eye"></i>
                      </Button>
                      <Button size="sm" variant="outline" className="text-emerald-600">
                        <i className="fas fa-money-check"></i>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filteredInvoices.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-slate-500">
                    No outstanding invoices found.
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
