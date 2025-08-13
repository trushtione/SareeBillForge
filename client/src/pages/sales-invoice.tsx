import { useEffect, useState } from "react";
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
import { generateInvoicePDF } from "@/lib/pdf-generator";
import type { Customer, Product } from "@shared/schema";

const invoiceSchema = z.object({
  customerId: z.string().min(1, "Customer is required"),
  invoiceNumber: z.string().min(1, "Invoice number is required"),
  chalanNumber: z.string().optional(),
  invoiceDate: z.string().min(1, "Invoice date is required"),
});

const itemSchema = z.object({
  productId: z.string().min(1, "Product is required"),
  quantity: z.number().min(0.001, "Quantity must be greater than 0"),
  rate: z.number().min(0.01, "Rate must be greater than 0"),
  gstRate: z.number().min(0).max(100, "GST rate must be between 0 and 100"),
});

type InvoiceFormData = z.infer<typeof invoiceSchema>;
type ItemFormData = z.infer<typeof itemSchema>;

interface InvoiceItem extends ItemFormData {
  id: string;
  amount: number;
  gstAmount: number;
  totalAmount: number;
}

export default function SalesInvoice() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [items, setItems] = useState<InvoiceItem[]>([]);
  const [nextInvoiceNumber, setNextInvoiceNumber] = useState("");
  const [nextChalanNumber, setNextChalanNumber] = useState("");
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  const form = useForm<InvoiceFormData>({
    resolver: zodResolver(invoiceSchema),
    defaultValues: {
      invoiceNumber: nextInvoiceNumber,
      invoiceDate: new Date().toISOString().split('T')[0],
    },
  });

  useEffect(() => {
    async function fetchNext() {
      try {
        const res = await fetch(`/api/next-numbers`);
        const json = await res.json();
        setNextInvoiceNumber(json.invoiceNumber);
        setNextChalanNumber(json.chalanNumber);
        form.setValue("invoiceNumber", json.invoiceNumber);
        form.setValue("chalanNumber", json.chalanNumber);
      } catch (e) {
        // ignore; keep defaults
      }
    }
    fetchNext();
  }, []);

  const { data: customers } = useQuery<Customer[]>({
    queryKey: ["/api/customers"],
  });

  const { data: products } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const createInvoiceMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", "/api/sales-invoices", data);
    },
    onSuccess: () => {
      toast({
        title: "Success!",
        description: "Sales invoice created successfully",
      });
      form.reset();
      setItems([]);
      queryClient.invalidateQueries({ queryKey: ["/api/sales-invoices"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create invoice",
        variant: "destructive",
      });
    },
  });

  const addItem = () => {
    const newItem: InvoiceItem = {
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

  const onSubmit = (data: InvoiceFormData) => {
    if (items.length === 0) {
      toast({
        title: "Error",
        description: "Please add at least one item",
        variant: "destructive",
      });
      return;
    }

    const { subtotal, gstAmount, total } = calculateTotals();
    
    const invoiceData = {
      ...data,
      invoiceDate: new Date(data.invoiceDate),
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

    createInvoiceMutation.mutate(invoiceData);
  };

  const handleCreateAndDownload = async (data: InvoiceFormData) => {
    if (items.length === 0) {
      toast({
        title: "Error",
        description: "Please add at least one item",
        variant: "destructive",
      });
      return;
    }

    setIsGeneratingPDF(true);

    const { subtotal, gstAmount, total } = calculateTotals();
    
    const invoiceData = {
      ...data,
      invoiceDate: new Date(data.invoiceDate),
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

    try {
      const invoice = await createInvoiceMutation.mutateAsync(invoiceData);
      
      // Generate and download PDF
      const customer = customers?.find(c => c.id === data.customerId);
      if (customer && invoice) {
        await generateInvoicePDF({
          invoice: {
            invoiceNumber: data.invoiceNumber,
            chalanNumber: data.chalanNumber,
            invoiceDate: new Date(data.invoiceDate),
            customer: {
              name: customer.name,
              address: customer.address || undefined,
              phone: customer.phone || undefined,
              gstNumber: customer.gstNumber || undefined,
            },
            items: items.map(item => ({
              ...item,
              product: products?.find(p => p.id === item.productId) ? {
                name: products.find(p => p.id === item.productId)!.name,
                color: products.find(p => p.id === item.productId)!.color || undefined,
                unit: products.find(p => p.id === item.productId)!.unit,
              } : undefined,
            })),
          },
          totals: { subtotal, gstAmount, total },
        });
      }
      
      toast({
        title: "Success!",
        description: "Invoice created and PDF downloaded successfully",
      });
    } catch (error) {
      console.error("Error creating invoice:", error);
      toast({
        title: "Error",
        description: "Failed to create invoice or download PDF",
        variant: "destructive",
      });
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const totals = calculateTotals();

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-900">Create Sales Invoice</h2>
        <p className="text-slate-600">Generate professional invoices for your customers</p>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Invoice Details</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
              <Label htmlFor="invoiceDate">Invoice Date *</Label>
              <Input
                type="date"
                {...form.register("invoiceDate")}
              />
              {form.formState.errors.invoiceDate && (
                <p className="text-sm text-red-600">{form.formState.errors.invoiceDate.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="invoiceNumber">Invoice Number *</Label>
              <Input
                placeholder="INV-2024-001"
                {...form.register("invoiceNumber")}
                readOnly
              />
              {form.formState.errors.invoiceNumber && (
                <p className="text-sm text-red-600">{form.formState.errors.invoiceNumber.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="chalanNumber">Chalan Number</Label>
              <Input
                placeholder="CH-2024-001"
                {...form.register("chalanNumber")}
                readOnly
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Invoice Items</CardTitle>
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
              <CardTitle>Invoice Summary</CardTitle>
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
            type="button" 
            onClick={form.handleSubmit(handleCreateAndDownload)}
            disabled={createInvoiceMutation.isPending || isGeneratingPDF}
            className="bg-primary-600 hover:bg-primary-700"
          >
            {isGeneratingPDF ? (
              <>
                <i className="fas fa-spinner fa-spin mr-2"></i>
                Creating & Downloading...
              </>
            ) : (
              <>
                <i className="fas fa-download mr-2"></i>
                Create & Download PDF
              </>
            )}
          </Button>
          <Button 
            type="submit" 
            disabled={createInvoiceMutation.isPending}
            variant="outline"
          >
            {createInvoiceMutation.isPending ? (
              <>
                <i className="fas fa-spinner fa-spin mr-2"></i>
                Creating...
              </>
            ) : (
              <>
                <i className="fas fa-save mr-2"></i>
                Create Invoice
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
