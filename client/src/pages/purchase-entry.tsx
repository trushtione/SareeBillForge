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
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Vendor, Product } from "@shared/schema";

const purchaseSchema = z.object({
  vendorId: z.string().min(1, "Vendor is required"),
  purchaseNumber: z.string().min(1, "Purchase number is required"),
  purchaseDate: z.string().min(1, "Purchase date is required"),
});

const itemSchema = z.object({
  productId: z.string().min(1, "Product is required"),
  quantity: z.number().min(0.001, "Quantity must be greater than 0"),
  rate: z.number().min(0.01, "Rate must be greater than 0"),
  gstRate: z.number().min(0).max(100, "GST rate must be between 0 and 100"),
});

type PurchaseFormData = z.infer<typeof purchaseSchema>;
type ItemFormData = z.infer<typeof itemSchema>;

interface PurchaseItem extends ItemFormData {
  id: string;
  amount: number;
  gstAmount: number;
  totalAmount: number;
}

export default function PurchaseEntry() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [items, setItems] = useState<PurchaseItem[]>([]);
  const [nextPurchaseNumber, setNextPurchaseNumber] = useState(`PUR-${new Date().getFullYear()}-001`);

  const form = useForm<PurchaseFormData>({
    resolver: zodResolver(purchaseSchema),
    defaultValues: {
      purchaseNumber: nextPurchaseNumber,
      purchaseDate: new Date().toISOString().split('T')[0],
    },
  });

  const { data: vendors } = useQuery<Vendor[]>({
    queryKey: ["/api/vendors"],
  });

  const { data: products } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const createPurchaseMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", "/api/purchase-entries", data);
    },
    onSuccess: () => {
      toast({
        title: "Success!",
        description: "Purchase entry created successfully",
      });
      form.reset();
      setItems([]);
      queryClient.invalidateQueries({ queryKey: ["/api/purchase-entries"] });
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create purchase entry",
        variant: "destructive",
      });
    },
  });

  const addItem = () => {
    const newItem: PurchaseItem = {
      id: Date.now().toString(),
      productId: "",
      quantity: 1,
      rate: 0,
      gstRate: 0,
      amount: 0,
      gstAmount: 0,
      totalAmount: 0,
    };
    setItems([...items, newItem]);
  };

  const updateItem = (id: string, field: keyof ItemFormData, value: any) => {
    setItems(items.map(item => {
      if (item.id === id) {
        const updated = { ...item, [field]: value };
        const amount = updated.quantity * updated.rate;
        const gstAmount = (amount * updated.gstRate) / 100;
        const totalAmount = amount + gstAmount;
        
        return {
          ...updated,
          amount,
          gstAmount,
          totalAmount,
        };
      }
      return item;
    }));
  };

  const removeItem = (id: string) => {
    setItems(items.filter(item => item.id !== id));
  };

  const calculateTotals = () => {
    const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
    const gstAmount = items.reduce((sum, item) => sum + item.gstAmount, 0);
    const total = subtotal + gstAmount;
    return { subtotal, gstAmount, total };
  };

  const onSubmit = (data: PurchaseFormData) => {
    if (items.length === 0) {
      toast({
        title: "Error",
        description: "Please add at least one item",
        variant: "destructive",
      });
      return;
    }

    const { subtotal, gstAmount, total } = calculateTotals();
    
    const purchaseData = {
      ...data,
      purchaseDate: new Date(data.purchaseDate),
      subtotal: subtotal.toString(),
      gstAmount: gstAmount.toString(),
      totalAmount: total.toString(),
      paidAmount: "0.00",
      outstandingAmount: total.toString(),
      status: "pending",
      items: items.map(({ id, amount, gstAmount, totalAmount, ...item }) => ({
        ...item,
        amount: amount.toString(),
        gstAmount: gstAmount.toString(),
        totalAmount: totalAmount.toString(),
      })),
    };

    createPurchaseMutation.mutate(purchaseData);
  };

  const totals = calculateTotals();

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-900">Purchase Entry</h2>
        <p className="text-slate-600">Record yarn and material purchases</p>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Purchase Details</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <Label htmlFor="vendorId">Vendor *</Label>
              <Select onValueChange={(value) => form.setValue("vendorId", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Vendor" />
                </SelectTrigger>
                <SelectContent>
                  {vendors?.map((vendor) => (
                    <SelectItem key={vendor.id} value={vendor.id}>
                      {vendor.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.formState.errors.vendorId && (
                <p className="text-sm text-red-600">{form.formState.errors.vendorId.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="purchaseNumber">Purchase Number *</Label>
              <Input
                placeholder="PUR-2024-001"
                {...form.register("purchaseNumber")}
              />
              {form.formState.errors.purchaseNumber && (
                <p className="text-sm text-red-600">{form.formState.errors.purchaseNumber.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="purchaseDate">Purchase Date *</Label>
              <Input
                type="date"
                {...form.register("purchaseDate")}
              />
              {form.formState.errors.purchaseDate && (
                <p className="text-sm text-red-600">{form.formState.errors.purchaseDate.message}</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Purchase Items</CardTitle>
              <Button type="button" onClick={addItem} variant="outline">
                <i className="fas fa-plus mr-2"></i>
                Add Item
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Qty</TableHead>
                  <TableHead>Rate</TableHead>
                  <TableHead>GST%</TableHead>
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
                              {product.name} - {product.color} ({product.category})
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
                    <TableCell>
                      <Input
                        type="number"
                        step="0.01"
                        max="100"
                        value={item.gstRate}
                        onChange={(e) => updateItem(item.id, "gstRate", parseFloat(e.target.value) || 0)}
                      />
                    </TableCell>
                    <TableCell>₹{item.totalAmount.toFixed(2)}</TableCell>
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
                    <TableCell colSpan={6} className="text-center py-8 text-slate-500">
                      No items added. Click "Add Item" to get started.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {items.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Purchase Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-w-md ml-auto">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>₹{totals.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>GST:</span>
                  <span>₹{totals.gstAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-semibold text-lg border-t pt-2">
                  <span>Total:</span>
                  <span>₹{totals.total.toFixed(2)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="flex justify-end space-x-3">
          <Button type="button" variant="outline">
            Save as Draft
          </Button>
          <Button 
            type="submit" 
            disabled={createPurchaseMutation.isPending}
            className="bg-primary-600 hover:bg-primary-700"
          >
            {createPurchaseMutation.isPending ? (
              <>
                <i className="fas fa-spinner fa-spin mr-2"></i>
                Creating...
              </>
            ) : (
              <>
                <i className="fas fa-save mr-2"></i>
                Create Purchase Entry
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
