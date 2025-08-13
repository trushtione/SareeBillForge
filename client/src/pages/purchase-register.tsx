import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { generateReportPDF } from "@/lib/pdf-generator";
import type { PurchaseEntry, Vendor } from "@shared/schema";

export default function PurchaseRegister() {
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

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

  const filteredPurchases = purchases?.filter(purchase => {
    if (!dateFrom && !dateTo) return true;
    
    const purchaseDate = new Date(purchase.purchaseDate);
    const fromDate = dateFrom ? new Date(dateFrom) : new Date("2000-01-01");
    const toDate = dateTo ? new Date(dateTo) : new Date("2030-12-31");
    
    return purchaseDate >= fromDate && purchaseDate <= toDate;
  });

  const totalAmount = filteredPurchases?.reduce((sum, purchase) => 
    sum + parseFloat(purchase.totalAmount), 0
  ) || 0;

  const totalOutstanding = filteredPurchases?.reduce((sum, purchase) => 
    sum + parseFloat(purchase.outstandingAmount), 0
  ) || 0;

  const handleExportPDF = async () => {
    try {
      const reportData = {
        title: "Purchase Register Report",
        subtitle: `Generated on ${new Date().toLocaleDateString('en-IN')}`,
        summary: {
          totalAmount: totalAmount,
          totalOutstanding: totalOutstanding,
          totalEntries: filteredPurchases?.length || 0,
        },
        data: filteredPurchases?.map(purchase => ({
          date: new Date(purchase.purchaseDate).toLocaleDateString('en-IN'),
          purchaseNumber: purchase.purchaseNumber,
          vendor: getVendorName(purchase.vendorId),
          amount: parseFloat(purchase.totalAmount),
          outstanding: parseFloat(purchase.outstandingAmount),
          status: purchase.status,
        })) || [],
        columns: [
          { key: "date", label: "Date" },
          { key: "purchaseNumber", label: "Purchase No" },
          { key: "vendor", label: "Vendor" },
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

  const handleDownloadPurchase = async (purchase: PurchaseEntry) => {
    try {
      // Get vendor details
      const vendor = vendors?.find(v => v.id === purchase.vendorId);
      if (!vendor) {
        console.error("Vendor not found");
        return;
      }

      // Create a basic purchase document structure
      const purchaseData = {
        title: `Purchase Entry - ${purchase.purchaseNumber}`,
        subtitle: `Generated on ${new Date().toLocaleDateString('en-IN')}`,
        summary: {
          purchaseNumber: purchase.purchaseNumber,
          vendor: vendor.name,
          date: new Date(purchase.purchaseDate).toLocaleDateString('en-IN'),
          amount: parseFloat(purchase.totalAmount),
          outstanding: parseFloat(purchase.outstandingAmount),
          status: purchase.status,
        },
        data: [],
        columns: [],
      };

      await generateReportPDF(purchaseData);
    } catch (error) {
      console.error("Error downloading purchase:", error);
    }
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-900">Purchase Register</h2>
        <p className="text-slate-600">View all purchase transactions and generate reports</p>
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
                <p className="text-sm font-medium text-slate-600">Total Purchases</p>
                <p className="text-2xl font-bold text-slate-900">₹{totalAmount.toLocaleString()}</p>
              </div>
              <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-shopping-cart text-emerald-600"></i>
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
                <p className="text-sm font-medium text-slate-600">Total Entries</p>
                <p className="text-2xl font-bold text-slate-900">{filteredPurchases?.length || 0}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-list text-blue-600"></i>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Purchase Register Table */}
      <Card>
        <CardHeader>
          <CardTitle>Purchase Register</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Purchase No</TableHead>
                <TableHead>Vendor</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Outstanding</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPurchases?.map((purchase) => (
                <TableRow key={purchase.id}>
                  <TableCell>
                    {new Date(purchase.purchaseDate).toLocaleDateString("en-IN")}
                  </TableCell>
                  <TableCell className="font-medium">{purchase.purchaseNumber}</TableCell>
                  <TableCell>{getVendorName(purchase.vendorId)}</TableCell>
                  <TableCell>₹{parseFloat(purchase.totalAmount).toLocaleString()}</TableCell>
                  <TableCell>₹{parseFloat(purchase.outstandingAmount).toLocaleString()}</TableCell>
                  <TableCell>{getStatusBadge(purchase.status)}</TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button size="sm" variant="outline">
                        <i className="fas fa-eye"></i>
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleDownloadPurchase(purchase)}
                      >
                        <i className="fas fa-download"></i>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {(!filteredPurchases || filteredPurchases.length === 0) && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-slate-500">
                    No purchase entries found for the selected criteria.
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
