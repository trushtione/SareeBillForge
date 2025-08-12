import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import type { Customer, Vendor, SalesInvoice, PurchaseEntry } from "@shared/schema";

export default function LedgerReports() {
  const [selectedParty, setSelectedParty] = useState("");
  const [partyType, setPartyType] = useState<"customer" | "vendor">("customer");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const { data: customers } = useQuery<Customer[]>({
    queryKey: ["/api/customers"],
  });

  const { data: vendors } = useQuery<Vendor[]>({
    queryKey: ["/api/vendors"],
  });

  const { data: salesInvoices } = useQuery<SalesInvoice[]>({
    queryKey: ["/api/sales-invoices"],
  });

  const { data: purchaseEntries } = useQuery<PurchaseEntry[]>({
    queryKey: ["/api/purchase-entries"],
  });

  const parties = partyType === "customer" ? customers : vendors;
  const selectedPartyData = parties?.find(p => p.id === selectedParty);

  const getPartyTransactions = () => {
    if (!selectedParty) return [];

    let transactions: any[] = [];

    if (partyType === "customer" && salesInvoices) {
      const customerInvoices = salesInvoices.filter(inv => inv.customerId === selectedParty);
      transactions = customerInvoices.map(inv => ({
        ...inv,
        type: 'debit',
        description: `Sales Invoice ${inv.invoiceNumber}`,
        date: inv.invoiceDate,
        amount: parseFloat(inv.totalAmount),
        balance: parseFloat(inv.outstandingAmount),
      }));
    } else if (partyType === "vendor" && purchaseEntries) {
      const vendorPurchases = purchaseEntries.filter(pur => pur.vendorId === selectedParty);
      transactions = vendorPurchases.map(pur => ({
        ...pur,
        type: 'credit',
        description: `Purchase Entry ${pur.purchaseNumber}`,
        date: pur.purchaseDate,
        amount: parseFloat(pur.totalAmount),
        balance: parseFloat(pur.outstandingAmount),
      }));
    }

    // Filter by date if provided
    if (dateFrom || dateTo) {
      const fromDate = dateFrom ? new Date(dateFrom) : new Date("2000-01-01");
      const toDate = dateTo ? new Date(dateTo) : new Date("2030-12-31");
      
      transactions = transactions.filter(txn => {
        const txnDate = new Date(txn.date);
        return txnDate >= fromDate && txnDate <= toDate;
      });
    }

    return transactions.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  };

  const transactions = getPartyTransactions();
  
  const totalDebit = transactions
    .filter(txn => txn.type === 'debit')
    .reduce((sum, txn) => sum + txn.amount, 0);
    
  const totalCredit = transactions
    .filter(txn => txn.type === 'credit')
    .reduce((sum, txn) => sum + txn.amount, 0);

  const netBalance = totalDebit - totalCredit;

  const handleExportPDF = () => {
    console.log("Exporting ledger report to PDF");
  };

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-900">Ledger Reports</h2>
        <p className="text-slate-600">Generate detailed ledger reports for customers and vendors</p>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Report Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
            <div>
              <Label htmlFor="partyType">Party Type</Label>
              <Select value={partyType} onValueChange={(value: "customer" | "vendor") => {
                setPartyType(value);
                setSelectedParty("");
              }}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="customer">Customer</SelectItem>
                  <SelectItem value="vendor">Vendor</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="party">Select {partyType === "customer" ? "Customer" : "Vendor"}</Label>
              <Select value={selectedParty} onValueChange={setSelectedParty}>
                <SelectTrigger>
                  <SelectValue placeholder={`Select ${partyType}`} />
                </SelectTrigger>
                <SelectContent>
                  {parties?.map((party) => (
                    <SelectItem key={party.id} value={party.id}>
                      {party.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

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
                onClick={handleExportPDF} 
                disabled={!selectedParty}
                className="bg-primary-600 hover:bg-primary-700"
              >
                <i className="fas fa-download mr-2"></i>
                Export PDF
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {selectedPartyData && (
        <>
          {/* Party Information */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>{partyType === "customer" ? "Customer" : "Vendor"} Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm font-medium text-slate-600">Name</p>
                  <p className="text-lg font-semibold text-slate-900">{selectedPartyData.name}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-600">Contact Person</p>
                  <p className="text-slate-900">{selectedPartyData.contactPerson || "-"}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-600">Phone</p>
                  <p className="text-slate-900">{selectedPartyData.phone || "-"}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600">Total Debit</p>
                    <p className="text-2xl font-bold text-slate-900">₹{totalDebit.toLocaleString()}</p>
                  </div>
                  <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                    <i className="fas fa-arrow-up text-red-600"></i>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600">Total Credit</p>
                    <p className="text-2xl font-bold text-slate-900">₹{totalCredit.toLocaleString()}</p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <i className="fas fa-arrow-down text-green-600"></i>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600">Net Balance</p>
                    <p className={`text-2xl font-bold ${netBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      ₹{Math.abs(netBalance).toLocaleString()}
                    </p>
                  </div>
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                    netBalance >= 0 ? 'bg-green-100' : 'bg-red-100'
                  }`}>
                    <i className={`fas fa-balance-scale ${netBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}></i>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600">Transactions</p>
                    <p className="text-2xl font-bold text-slate-900">{transactions.length}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <i className="fas fa-list text-blue-600"></i>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Ledger Table */}
          <Card>
            <CardHeader>
              <CardTitle>Ledger Transactions</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Debit</TableHead>
                    <TableHead>Credit</TableHead>
                    <TableHead>Balance</TableHead>
                    <TableHead>Type</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.map((txn, index) => (
                    <TableRow key={index}>
                      <TableCell>{new Date(txn.date).toLocaleDateString("en-IN")}</TableCell>
                      <TableCell className="font-medium">{txn.description}</TableCell>
                      <TableCell className="text-red-600">
                        {txn.type === 'debit' ? `₹${txn.amount.toLocaleString()}` : '-'}
                      </TableCell>
                      <TableCell className="text-green-600">
                        {txn.type === 'credit' ? `₹${txn.amount.toLocaleString()}` : '-'}
                      </TableCell>
                      <TableCell>₹{txn.balance.toLocaleString()}</TableCell>
                      <TableCell>
                        <Badge variant={txn.type === 'debit' ? 'destructive' : 'default'}>
                          {txn.type}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                  {transactions.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-slate-500">
                        No transactions found for the selected criteria.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </>
      )}

      {!selectedParty && (
        <Card>
          <CardContent className="p-12 text-center">
            <i className="fas fa-book text-4xl text-slate-400 mb-4"></i>
            <h3 className="text-lg font-semibold text-slate-900 mb-2">Select a Party</h3>
            <p className="text-slate-600">Choose a customer or vendor to view their ledger report</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
