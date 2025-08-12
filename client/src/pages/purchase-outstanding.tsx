import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import type { PurchaseEntry, Vendor } from "@shared/schema";

export default function PurchaseOutstanding() {
  const [searchTerm, setSearchTerm] = useState("");

  const { data: purchases, isLoading } = useQuery<PurchaseEntry[]>({
    queryKey: ["/api/purchase-entries"],
  });

  const { data: vendors } = useQuery<Vendor[]>({
    queryKey: ["/api/vendors"],
  });

  const getVendorName = (vendorId: string) => {
    const vendor = vendors?.find(v => v.id === vendorId);
    return vendor?.name || "Unknown Vendor";
  };

  const outstandingPurchases = purchases?.filter(purchase => 
    parseFloat(purchase.outstandingAmount) > 0
  ) || [];

  const filteredPurchases = outstandingPurchases.filter(purchase => {
    const vendorName = getVendorName(purchase.vendorId).toLowerCase();
    const purchaseNumber = purchase.purchaseNumber.toLowerCase();
    const search = searchTerm.toLowerCase();
    
    return vendorName.includes(search) || purchaseNumber.includes(search);
  });

  const totalOutstanding = filteredPurchases.reduce((sum, purchase) => 
    sum + parseFloat(purchase.outstandingAmount), 0
  );

  const overduePurchases = filteredPurchases.filter(purchase => {
    const dueDate = new Date(purchase.purchaseDate);
    dueDate.setDate(dueDate.getDate() + 30); // Assuming 30 days payment terms
    return new Date() > dueDate;
  });

  const getStatusBadge = (purchase: PurchaseEntry) => {
    const dueDate = new Date(purchase.purchaseDate);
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

  const handleExportPDF = () => {
    console.log("Exporting purchase outstanding report to PDF");
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-900">Purchase Outstanding</h2>
        <p className="text-slate-600">Track pending payments to vendors</p>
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
                <p className="text-sm font-medium text-slate-600">Overdue Payments</p>
                <p className="text-2xl font-bold text-slate-900">{overduePurchases.length}</p>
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
                <p className="text-sm font-medium text-slate-600">Pending Payments</p>
                <p className="text-2xl font-bold text-slate-900">{filteredPurchases.length}</p>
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
              <Label htmlFor="search">Search Vendor/Purchase</Label>
              <Input
                id="search"
                placeholder="Search by vendor name or purchase number..."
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
          <CardTitle>Outstanding Purchases</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Vendor</TableHead>
                <TableHead>Purchase No</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Total Amount</TableHead>
                <TableHead>Outstanding</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPurchases.map((purchase) => (
                <TableRow key={purchase.id}>
                  <TableCell className="font-medium">
                    {getVendorName(purchase.vendorId)}
                  </TableCell>
                  <TableCell>{purchase.purchaseNumber}</TableCell>
                  <TableCell>
                    {new Date(purchase.purchaseDate).toLocaleDateString("en-IN")}
                  </TableCell>
                  <TableCell>₹{parseFloat(purchase.totalAmount).toLocaleString()}</TableCell>
                  <TableCell className="font-medium text-red-600">
                    ₹{parseFloat(purchase.outstandingAmount).toLocaleString()}
                  </TableCell>
                  <TableCell>{getStatusBadge(purchase)}</TableCell>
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
              {filteredPurchases.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-slate-500">
                    No outstanding purchases found.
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
