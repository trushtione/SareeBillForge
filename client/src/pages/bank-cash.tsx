import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertBankCashTransactionSchema } from "@shared/schema";
import type { BankCashTransaction, InsertBankCashTransaction, Customer, Vendor } from "@shared/schema";

export default function BankCash() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const form = useForm<InsertBankCashTransaction>({
    resolver: zodResolver(insertBankCashTransactionSchema),
    defaultValues: {
      transactionType: "receipt",
      accountType: "cash",
      accountName: "",
      amount: "0.00",
      description: "",
      referenceNumber: "",
      transactionDate: new Date().toISOString().split('T')[0],
    },
  });

  const { data: transactions, isLoading } = useQuery<BankCashTransaction[]>({
    queryKey: ["/api/bank-cash-transactions"],
  });

  const { data: customers } = useQuery<Customer[]>({
    queryKey: ["/api/customers"],
  });

  const { data: vendors } = useQuery<Vendor[]>({
    queryKey: ["/api/vendors"],
  });

  const createTransactionMutation = useMutation({
    mutationFn: async (data: InsertBankCashTransaction) => {
      return apiRequest("POST", "/api/bank-cash-transactions", data);
    },
    onSuccess: () => {
      toast({
        title: "Success!",
        description: "Transaction recorded successfully",
      });
      setIsDialogOpen(false);
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/bank-cash-transactions"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to record transaction",
        variant: "destructive",
      });
    },
  });

  const filteredTransactions = transactions?.filter(txn => {
    let passesAccountFilter = true;
    let passesDateFilter = true;

    // Account filter
    if (selectedAccount !== "all") {
      passesAccountFilter = txn.accountType === selectedAccount;
    }

    // Date filter
    if (dateFrom || dateTo) {
      const txnDate = new Date(txn.transactionDate);
      const fromDate = dateFrom ? new Date(dateFrom) : new Date("2000-01-01");
      const toDate = dateTo ? new Date(dateTo) : new Date("2030-12-31");
      passesDateFilter = txnDate >= fromDate && txnDate <= toDate;
    }

    return passesAccountFilter && passesDateFilter;
  }) || [];

  const totalReceipts = filteredTransactions
    .filter(txn => txn.transactionType === "receipt")
    .reduce((sum, txn) => sum + parseFloat(txn.amount), 0);

  const totalPayments = filteredTransactions
    .filter(txn => txn.transactionType === "payment")
    .reduce((sum, txn) => sum + parseFloat(txn.amount), 0);

  const cashBalance = filteredTransactions
    .filter(txn => txn.accountType === "cash")
    .reduce((sum, txn) => {
      return sum + (txn.transactionType === "receipt" ? parseFloat(txn.amount) : -parseFloat(txn.amount));
    }, 0);

  const bankBalance = filteredTransactions
    .filter(txn => txn.accountType === "bank")
    .reduce((sum, txn) => {
      return sum + (txn.transactionType === "receipt" ? parseFloat(txn.amount) : -parseFloat(txn.amount));
    }, 0);

  const getPartyName = (transaction: BankCashTransaction) => {
    if (!transaction.partyId) return "-";
    
    if (transaction.partyType === "customer") {
      const customer = customers?.find(c => c.id === transaction.partyId);
      return customer?.name || "Unknown Customer";
    } else if (transaction.partyType === "vendor") {
      const vendor = vendors?.find(v => v.id === transaction.partyId);
      return vendor?.name || "Unknown Vendor";
    }
    
    return "-";
  };

  const onSubmit = (data: InsertBankCashTransaction) => {
    const transactionData = {
      ...data,
      transactionDate: new Date(data.transactionDate),
    };
    createTransactionMutation.mutate(transactionData);
  };

  const handleExportPDF = () => {
    console.log("Exporting bank/cash report to PDF");
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Bank & Cash</h2>
          <p className="text-slate-600">Manage bank and cash transactions</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary-600 hover:bg-primary-700">
              <i className="fas fa-plus mr-2"></i>
              Add Transaction
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add Bank/Cash Transaction</DialogTitle>
            </DialogHeader>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="transactionType">Type *</Label>
                  <Select
                    value={form.watch("transactionType")}
                    onValueChange={(value) => form.setValue("transactionType", value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="receipt">Receipt</SelectItem>
                      <SelectItem value="payment">Payment</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="accountType">Account *</Label>
                  <Select
                    value={form.watch("accountType")}
                    onValueChange={(value) => form.setValue("accountType", value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cash">Cash</SelectItem>
                      <SelectItem value="bank">Bank</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="accountName">Account Name</Label>
                <Input placeholder="e.g., HDFC Bank, Cash Counter" {...form.register("accountName")} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="amount">Amount *</Label>
                  <Input type="number" step="0.01" {...form.register("amount")} />
                </div>

                <div>
                  <Label htmlFor="transactionDate">Date *</Label>
                  <Input type="date" {...form.register("transactionDate")} />
                </div>
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Input placeholder="Transaction description" {...form.register("description")} />
              </div>

              <div>
                <Label htmlFor="referenceNumber">Reference Number</Label>
                <Input placeholder="Cheque/UTR number" {...form.register("referenceNumber")} />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={createTransactionMutation.isPending}
                  className="bg-primary-600 hover:bg-primary-700"
                >
                  Add Transaction
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Cash Balance</p>
                <p className={`text-2xl font-bold ${cashBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  ₹{Math.abs(cashBalance).toLocaleString()}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-money-bills text-green-600"></i>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Bank Balance</p>
                <p className={`text-2xl font-bold ${bankBalance >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
                  ₹{Math.abs(bankBalance).toLocaleString()}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-university text-blue-600"></i>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Total Receipts</p>
                <p className="text-2xl font-bold text-slate-900">₹{totalReceipts.toLocaleString()}</p>
              </div>
              <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-arrow-down text-emerald-600"></i>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Total Payments</p>
                <p className="text-2xl font-bold text-slate-900">₹{totalPayments.toLocaleString()}</p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-arrow-up text-red-600"></i>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div>
              <Label htmlFor="accountFilter">Account Type</Label>
              <Select value={selectedAccount} onValueChange={setSelectedAccount}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Accounts</SelectItem>
                  <SelectItem value="cash">Cash Only</SelectItem>
                  <SelectItem value="bank">Bank Only</SelectItem>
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
              <Button onClick={handleExportPDF} className="bg-primary-600 hover:bg-primary-700">
                <i className="fas fa-download mr-2"></i>
                Export PDF
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Transactions Table */}
      <Card>
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Account</TableHead>
                <TableHead>Party</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Receipt</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead>Reference</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTransactions.map((transaction) => (
                <TableRow key={transaction.id}>
                  <TableCell>
                    {new Date(transaction.transactionDate).toLocaleDateString("en-IN")}
                  </TableCell>
                  <TableCell>
                    <Badge variant={transaction.transactionType === "receipt" ? "default" : "secondary"}>
                      {transaction.transactionType}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <i className={`fas ${transaction.accountType === "cash" ? "fa-money-bills" : "fa-university"} mr-2 text-slate-400`}></i>
                      <span className="capitalize">{transaction.accountType}</span>
                      {transaction.accountName && (
                        <span className="text-xs text-slate-500 ml-1">({transaction.accountName})</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>{getPartyName(transaction)}</TableCell>
                  <TableCell>{transaction.description || "-"}</TableCell>
                  <TableCell className="text-green-600 font-medium">
                    {transaction.transactionType === "receipt" 
                      ? `₹${parseFloat(transaction.amount).toLocaleString()}` 
                      : "-"
                    }
                  </TableCell>
                  <TableCell className="text-red-600 font-medium">
                    {transaction.transactionType === "payment" 
                      ? `₹${parseFloat(transaction.amount).toLocaleString()}` 
                      : "-"
                    }
                  </TableCell>
                  <TableCell>{transaction.referenceNumber || "-"}</TableCell>
                </TableRow>
              ))}
              {filteredTransactions.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-slate-500">
                    No transactions found.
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
