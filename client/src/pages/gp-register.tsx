import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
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
import { insertGpEntrySchema, insertGpEntryItemSchema } from "@shared/schema";
import type { GpEntry, Customer, Product, GpEntryItem } from "@shared/schema";

const gpSchema = z.object({
  customerId: z.string().min(1, "Customer is required"),
  gpNumber: z.string().min(1, "GP number is required"),
  gpDate: z.string().min(1, "GP date is required"),
  notes: z.string().optional(),
});

const itemSchema = z.object({
  productId: z.string().min(1, "Product is required"),
  quantity: z.number().min(0.001, "Quantity must be greater than 0"),
  rate: z.number().min(0.01, "Rate must be greater than 0"),
});

type GpFormData = z.infer<typeof gpSchema>;
type ItemFormData = z.infer<typeof itemSchema>;

interface GpItem extends ItemFormData {
  id: string;
  amount: number;
}

export default function GpRegister() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [items, setItems] = useState<GpItem[]>([]);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [nextGpNumber, setNextGpNumber] = useState(`GP-${new Date().getFullYear()}-001`);

  const form = useForm<GpFormData>({
    resolver: zodResolver(gpSchema),
    defaultValues: {
      gpNumber: nextGpNumber,
      gpDate: new Date().toISOString().split('T')[0],
    },
  });

  const { data: gpEntries, isLoading } = useQuery<GpEntry[]>({
    queryKey: ["/api/gp-entries"],
  });

  const { data: customers } = useQuery<Customer[]>({
    queryKey: ["/api/customers"],
  });

  const { data: products } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const createGpMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", "/api/gp-entries", data);
    },
    onSuccess: () => {
      toast({
        title: "Success!",
        description: "GP entry created successfully",
      });
      setIsDialogOpen(false);
      form.reset();
      setItems([]);
      queryClient.invalidateQueries({ queryKey: ["/api/gp-entries"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create GP entry",
        variant: "destructive",
      });
    },
  });

  const getCustomerName = (customerId: string) => {
    const customer = customers?.find(c => c.id === customerId);
    return customer?.name || "Unknown Customer";
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge variant="default">Completed</Badge>;
      default:
        return <Badge variant="outline">Pending</Badge>;
    }
  };

  const filteredEntries = gpEntries?.filter(entry => {
    if (!dateFrom && !dateTo) return true;
    
    const entryDate = new Date(entry.gpDate);
    const fromDate = dateFrom ? new Date(dateFrom) : new Date("2000-01-01");
    const toDate = dateTo ? new Date(dateTo) : new Date("2030-12-31");
    
    return entryDate >= fromDate && entryDate <= toDate;
  });

  const addItem = () => {
    const newItem: GpItem = {
      id: Date.now().toString(),
      productId: "",
      quantity: 1,
      rate: 0,
      amount: 0,
    };
    setItems([...items, newItem]);
  };

  const updateItem = (id: string, field: keyof ItemFormData, value: any) => {
    setItems(items.map(item => {
      if (item.id === id) {
        const updated = { ...item, [field]: value };
        const amount = updated.quantity * updated.rate;
        return { ...updated, amount };
      }
      return item;
    }));
  };

  const removeItem = (id: string) => {
    setItems(items.filter(item => item.id !== id));
  };

  const calculateTotals = () => {
    const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
    const totalAmount = items.reduce((sum, item) => sum + item.amount, 0);
    return { totalQuantity, totalAmount };
  };

  const onSubmit = (data: GpFormData) => {
    if (items.length === 0) {
      toast({
        title: "Error",
        description: "Please add at least one item",
        variant: "destructive",
      });
      return;
    }

    const { totalQuantity, totalAmount } = calculateTotals();
    
    const gpData = {
      ...data,
      gpDate: new Date(data.gpDate),
      totalQuantity: totalQuantity.toString(),
      totalAmount: totalAmount.toString(),
      status: "pending",
      items: items.map(({ id, amount, ...item }) => ({
        ...item,
        amount: amount.toString(),
      })),
    };

    createGpMutation.mutate(gpData);
  };

  const handleExportPDF = () => {
    console.log("Exporting GP register to PDF");
  };

  const totals = calculateTotals();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">GP Register</h2>
          <p className="text-slate-600">Manage Gate Pass entries for material tracking</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary-600 hover:bg-primary-700">
              <i className="fas fa-plus mr-2"></i>
              Create GP Entry
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>Create GP Entry</DialogTitle>
            </DialogHeader>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <Label htmlFor="customerId">Customer *</Label>
                  <Select onValueChange={(value) => form.setValue("customerId", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Customer" />
                    </SelectTrigger>
                    <SelectContent>
                      {customers?.map((customer) => (
                        <SelectItem key={customer.id} value={customer.id}>
                          {customer.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {form.formState.errors.customerId && (
                    <p className="text-sm text-red-600">{form.formState.errors.customerId.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="gpNumber">GP Number *</Label>
                  <Input
                    placeholder="GP-2024-001"
                    {...form.register("gpNumber")}
                  />
                  {form.formState.errors.gpNumber && (
                    <p className="text-sm text-red-600">{form.formState.errors.gpNumber.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="gpDate">GP Date *</Label>
                  <Input
                    type="date"
                    {...form.register("gpDate")}
                  />
                  {form.formState.errors.gpDate && (
                    <p className="text-sm text-red-600">{form.formState.errors.gpDate.message}</p>
                  )}
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-4">
                  <Label>Items</Label>
                  <Button type="button" onClick={addItem} variant="outline">
                    <i className="fas fa-plus mr-2"></i>
                    Add Item
                  </Button>
                </div>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product</TableHead>
                      <TableHead>Quantity</TableHead>
                      <TableHead>Rate</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <Select
                            value={item.productId}
                            onValueChange={(value) => updateItem(item.id, "productId", value)}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select Product" />
                            </SelectTrigger>
                            <SelectContent>
                              {products?.map((product) => (
                                <SelectItem key={product.id} value={product.id}>
                                  {product.name} - {product.color}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            step="0.001"
                            value={item.quantity}
                            onChange={(e) => updateItem(item.id, "quantity", parseFloat(e.target.value) || 0)}
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            step="0.01"
                            value={item.rate}
                            onChange={(e) => updateItem(item.id, "rate", parseFloat(e.target.value) || 0)}
                          />
                        </TableCell>
                        <TableCell>₹{item.amount.toFixed(2)}</TableCell>
                        <TableCell>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => removeItem(item.id)}
                          >
                            <i className="fas fa-trash text-red-600"></i>
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                    {items.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8 text-slate-500">
                          No items added. Click "Add Item" to get started.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>

              {items.length > 0 && (
                <div className="bg-slate-50 p-4 rounded-lg">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Total Quantity:</span>
                        <span>{totals.totalQuantity.toFixed(3)}</span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between font-semibold text-lg">
                        <span>Total Amount:</span>
                        <span>₹{totals.totalAmount.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div>
                <Label htmlFor="notes">Notes</Label>
                <Input
                  placeholder="Additional notes or remarks"
                  {...form.register("notes")}
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={createGpMutation.isPending}
                  className="bg-primary-600 hover:bg-primary-700"
                >
                  {createGpMutation.isPending ? (
                    <>
                      <i className="fas fa-spinner fa-spin mr-2"></i>
                      Creating...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-save mr-2"></i>
                      Create GP Entry
                    </>
                  )}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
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
                <p className="text-sm font-medium text-slate-600">Total GP Entries</p>
                <p className="text-2xl font-bold text-slate-900">{filteredEntries?.length || 0}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-handshake text-blue-600"></i>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Total Value</p>
                <p className="text-2xl font-bold text-slate-900">
                  ₹{filteredEntries?.reduce((sum, entry) => sum + parseFloat(entry.totalAmount), 0).toLocaleString() || 0}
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
                <p className="text-sm font-medium text-slate-600">Pending Entries</p>
                <p className="text-2xl font-bold text-slate-900">
                  {filteredEntries?.filter(entry => entry.status === "pending").length || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-clock text-amber-600"></i>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* GP Register Table */}
      <Card>
        <CardHeader>
          <CardTitle>GP Register</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>GP Number</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Total Qty</TableHead>
                <TableHead>Total Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEntries?.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell>
                    {new Date(entry.gpDate).toLocaleDateString("en-IN")}
                  </TableCell>
                  <TableCell className="font-medium">{entry.gpNumber}</TableCell>
                  <TableCell>{getCustomerName(entry.customerId)}</TableCell>
                  <TableCell>{parseFloat(entry.totalQuantity).toFixed(3)}</TableCell>
                  <TableCell>₹{parseFloat(entry.totalAmount).toLocaleString()}</TableCell>
                  <TableCell>{getStatusBadge(entry.status)}</TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button size="sm" variant="outline">
                        <i className="fas fa-eye"></i>
                      </Button>
                      <Button size="sm" variant="outline">
                        <i className="fas fa-download"></i>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {(!filteredEntries || filteredEntries.length === 0) && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-slate-500">
                    No GP entries found for the selected criteria.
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
