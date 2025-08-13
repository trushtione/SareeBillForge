import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface DashboardStats {
  todaySales: number;
  totalOutstanding: number;
  sareeStock: number;
  yarnStock: number;
  lowStockCount: number;
  totalCustomers: number;
  totalVendors: number;
  totalProducts: number;
}

export default function Dashboard() {
  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!stats) {
    return <div>No data available</div>;
  }

  return (
    <div>
      {/* Page Header */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-900">Dashboard</h2>
        <p className="text-slate-600">Overview of your tax and business operations</p>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Today's Sales</p>
                <p className="text-2xl font-bold text-slate-900">₹{stats.todaySales.toLocaleString()}</p>
                <p className="text-xs text-emerald-600 flex items-center mt-1">
                  <i className="fas fa-arrow-up mr-1"></i> Current day sales
                </p>
              </div>
              <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-rupee-sign text-emerald-600"></i>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Outstanding Amount</p>
                <p className="text-2xl font-bold text-slate-900">₹{stats.totalOutstanding.toLocaleString()}</p>
                <p className="text-xs text-amber-600 flex items-center mt-1">
                  <i className="fas fa-exclamation-triangle mr-1"></i> Pending payments
                </p>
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
                <p className="text-sm font-medium text-slate-600">Saree Stock</p>
                <p className="text-2xl font-bold text-slate-900">{stats.sareeStock.toFixed(0)}</p>
                <p className="text-xs text-blue-600 flex items-center mt-1">
                  <i className="fas fa-info-circle mr-1"></i> Total pieces
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-tshirt text-blue-600"></i>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Yarn Stock</p>
                <p className="text-2xl font-bold text-slate-900">{stats.yarnStock.toFixed(0)} kg</p>
                <p className="text-xs text-red-600 flex items-center mt-1">
                  <i className="fas fa-arrow-down mr-1"></i> 
                  {stats.lowStockCount > 0 ? `${stats.lowStockCount} low stock items` : 'Stock levels good'}
                </p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-boxes text-red-600"></i>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Quick Actions */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-4">
              <Link href="/sales-invoice">
                <Button
                  variant="outline"
                  className="flex flex-col items-center p-4 h-auto bg-primary-50 border-primary-200 hover:bg-primary-100 transition-colors"
                >
                  <i className="fas fa-file-invoice text-primary-600 text-xl mb-2"></i>
                  <span className="text-sm font-medium text-slate-900">New Invoice</span>
                </Button>
              </Link>
              <Link href="/purchase-entry">
                <Button
                  variant="outline"
                  className="flex flex-col items-center p-4 h-auto bg-emerald-50 border-emerald-200 hover:bg-emerald-100 transition-colors"
                >
                  <i className="fas fa-shopping-cart text-emerald-600 text-xl mb-2"></i>
                  <span className="text-sm font-medium text-slate-900">Purchase Entry</span>
                </Button>
              </Link>
              <Link href="/yarn-stock">
                <Button
                  variant="outline"
                  className="flex flex-col items-center p-4 h-auto bg-amber-50 border-amber-200 hover:bg-amber-100 transition-colors"
                >
                  <i className="fas fa-chart-bar text-amber-600 text-xl mb-2"></i>
                  <span className="text-sm font-medium text-slate-900">Stock Report</span>
                </Button>
              </Link>
              <Link href="/ledger-reports">
                <Button
                  variant="outline"
                  className="flex flex-col items-center p-4 h-auto bg-purple-50 border-purple-200 hover:bg-purple-100 transition-colors"
                >
                  <i className="fas fa-book text-purple-600 text-xl mb-2"></i>
                  <span className="text-sm font-medium text-slate-900">Ledger</span>
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Business Summary */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Business Summary</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-600">Total Customers</span>
                <Badge variant="secondary">{stats.totalCustomers}</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-600">Total Vendors</span>
                <Badge variant="secondary">{stats.totalVendors}</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-600">Total Products</span>
                <Badge variant="secondary">{stats.totalProducts}</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-600">Low Stock Items</span>
                <Badge variant={stats.lowStockCount > 0 ? "destructive" : "secondary"}>
                  {stats.lowStockCount}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
