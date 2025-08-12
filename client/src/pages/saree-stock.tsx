import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import type { Product } from "@shared/schema";

export default function SareeStock() {
  const [searchTerm, setSearchTerm] = useState("");

  const { data: products, isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products", { category: "saree" }],
  });

  const sareeProducts = products?.filter(product => product.category === "saree") || [];

  const filteredProducts = sareeProducts.filter(product => {
    const search = searchTerm.toLowerCase();
    return (
      product.name.toLowerCase().includes(search) ||
      product.color?.toLowerCase().includes(search) ||
      product.quality?.toLowerCase().includes(search)
    );
  });

  const getStockStatus = (product: Product) => {
    const stock = parseFloat(product.stock || "0");
    const minStock = parseFloat(product.minStock || "0");
    
    if (stock <= 0) return "out-of-stock";
    if (stock < minStock) return "low-stock";
    return "in-stock";
  };

  const getStockBadge = (product: Product) => {
    const status = getStockStatus(product);
    
    switch (status) {
      case "out-of-stock":
        return <Badge variant="destructive">Out of Stock</Badge>;
      case "low-stock":
        return <Badge variant="secondary">Low Stock</Badge>;
      default:
        return <Badge variant="default">In Stock</Badge>;
    }
  };

  const totalStock = filteredProducts.reduce((sum, product) => 
    sum + parseFloat(product.stock || "0"), 0
  );

  const lowStockProducts = filteredProducts.filter(product => {
    const stock = parseFloat(product.stock || "0");
    const minStock = parseFloat(product.minStock || "0");
    return stock < minStock && stock > 0;
  });

  const outOfStockProducts = filteredProducts.filter(product => 
    parseFloat(product.stock || "0") <= 0
  );

  const totalValue = filteredProducts.reduce((sum, product) => {
    const stock = parseFloat(product.stock || "0");
    const rate = parseFloat(product.rate || "0");
    return sum + (stock * rate);
  }, 0);

  const handleExportPDF = () => {
    console.log("Exporting saree stock report to PDF");
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-900">Saree Stock</h2>
        <p className="text-slate-600">Monitor finished saree inventory levels and stock value</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Total Sarees</p>
                <p className="text-2xl font-bold text-slate-900">{totalStock.toFixed(0)}</p>
              </div>
              <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-tshirt text-emerald-600"></i>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Stock Value</p>
                <p className="text-2xl font-bold text-slate-900">₹{totalValue.toLocaleString()}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-rupee-sign text-blue-600"></i>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Low Stock Items</p>
                <p className="text-2xl font-bold text-slate-900">{lowStockProducts.length}</p>
              </div>
              <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-exclamation-triangle text-amber-600"></i>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Varieties</p>
                <p className="text-2xl font-bold text-slate-900">{filteredProducts.length}</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-layer-group text-purple-600"></i>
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
              <Label htmlFor="search">Search Sarees</Label>
              <Input
                id="search"
                placeholder="Search by name, color, or quality..."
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

      {/* Stock Table */}
      <Card>
        <CardHeader>
          <CardTitle>Saree Stock Details</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Color</TableHead>
                <TableHead>Quality</TableHead>
                <TableHead>Current Stock</TableHead>
                <TableHead>Min Stock</TableHead>
                <TableHead>Rate</TableHead>
                <TableHead>Value</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts.map((product) => (
                <TableRow key={product.id}>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell>{product.color || "-"}</TableCell>
                  <TableCell>{product.quality || "-"}</TableCell>
                  <TableCell>
                    <span className={`font-medium ${
                      getStockStatus(product) === "out-of-stock" ? "text-red-600" :
                      getStockStatus(product) === "low-stock" ? "text-amber-600" : "text-slate-900"
                    }`}>
                      {parseFloat(product.stock || "0").toFixed(0)} {product.unit}
                    </span>
                  </TableCell>
                  <TableCell>{parseFloat(product.minStock || "0").toFixed(0)} {product.unit}</TableCell>
                  <TableCell>₹{parseFloat(product.rate || "0").toFixed(2)}</TableCell>
                  <TableCell>₹{(parseFloat(product.stock || "0") * parseFloat(product.rate || "0")).toLocaleString()}</TableCell>
                  <TableCell>{getStockBadge(product)}</TableCell>
                </TableRow>
              ))}
              {filteredProducts.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-slate-500">
                    No saree products found.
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
