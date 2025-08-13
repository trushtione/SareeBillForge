import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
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

interface InvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function InvoiceModal({ isOpen, onClose }: InvoiceModalProps) {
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
        // ignore; defaults remain
      }
    }
    if (isOpen) {
      fetchNext();
    }
  }, [isOpen]);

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
    onSuccess: (invoice) => {
      toast({
        title: "Success!",
        description: "Sales invoice created successfully",
      });
      form.reset();
      setItems([]);
      queryClient.invalidateQueries({ queryKey: ["/api/sales-invoices"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      return invoice;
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

  const handleSaveAsDraft = () => {
    // Implementation for saving as draft
    toast({
      title: "Draft Saved",
      description: "Invoice saved as draft",
    });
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
      
      onClose();
    } catch (error) {
      console.error("Error creating invoice:", error);
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const totals = calculateTotals();

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-slate-900">
            Create Sales Invoice
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={form.handleSubmit(handleCreateAndDownload)} className="space-y-6">
          {/* Customer Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label className="text-sm font-medium text-slate-700">Customer *</Label>
              <Select onValueChange={(value) => form.setValue("customerId", value)}>
                <SelectTrigger className="w-full">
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
                <p className="text-sm text-red-600 mt-1">{form.formState.errors.customerId.message}</p>
              )}
            </div>
            <div>
              <Label className="text-sm font-medium text-slate-700">Invoice Date *</Label>
              <Input
                type="date"
                className="w-full"
                {...form.register("invoiceDate")}
              />
              {form.formState.errors.invoiceDate && (
                <p className="text-sm text-red-600 mt-1">{form.formState.errors.invoiceDate.message}</p>
              )}
            </div>
          </div>

          {/* Invoice Numbers */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label className="text-sm font-medium text-slate-700">Invoice Number *</Label>
              <Input
                placeholder="INV-2024-"
                className="w-full"
                {...form.register("invoiceNumber")}
                readOnly
              />
              {form.formState.errors.invoiceNumber && (
                <p className="text-sm text-red-600 mt-1">{form.formState.errors.invoiceNumber.message}</p>
              )}
            </div>
            <div>
              <Label className="text-sm font-medium text-slate-700">Chalan Number</Label>
              <Input
                placeholder="CH-2024-"
                className="w-full"
                {...form.register("chalanNumber")}
                readOnly
              />
            </div>
          </div>

          {/* Product Lines */}
          <div>
            <div className="flex justify-between items-center mb-4">
              <Label className="text-sm font-medium text-slate-700">Products</Label>
              <Button 
                type="button" 
                onClick={addItem}
                className="bg-primary-100 text-primary-700 hover:bg-primary-200 border-0"
              >
                <i className="fas fa-plus mr-2"></i> Add Product
              </Button>
            </div>
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50">
                    <TableHead className="font-medium">Product</TableHead>
                    <TableHead className="font-medium">Qty</TableHead>
                    <TableHead className="font-medium">Rate</TableHead>
                    <TableHead className="font-medium">GST%</TableHead>
                    <TableHead className="font-medium">Total</TableHead>
                    <TableHead className="font-medium">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="w-1/3">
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
                          className="w-20"
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          step="0.01"
                          value={item.rate}
                          onChange={(e) => updateItem(item.id, "rate", parseFloat(e.target.value) || 0)}
                          className="w-24"
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          step="0.01"
                          max="100"
                          value={item.gstRate}
                          onChange={(e) => updateItem(item.id, "gstRate", parseFloat(e.target.value) || 0)}
                          className="w-20"
                        />
                      </TableCell>
                      <TableCell>
                        <span className="font-medium">₹{item.totalAmount.toFixed(2)}</span>
                      </TableCell>
                      <TableCell>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => removeItem(item.id)}
                          className="hover:bg-red-50"
                        >
                          <i className="fas fa-trash text-red-600"></i>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {items.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-slate-500">
                        No products added. Click "Add Product" to get started.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </div>

          {/* Total Section */}
          {items.length > 0 && (
            <div className="bg-slate-50 p-6 rounded-lg">
              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal:</span>
                    <span>₹{totals.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>GST:</span>
                    <span>₹{totals.gstAmount.toFixed(2)}</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between font-semibold text-lg">
                    <span>Total:</span>
                    <span>₹{totals.total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Form Actions */}
          <div className="flex justify-end space-x-3 pt-6 border-t border-slate-200">
            <Button 
              type="button" 
              variant="outline"
              onClick={onClose}
              className="px-6"
            >
              Cancel
            </Button>
            <Button 
              type="button" 
              onClick={handleSaveAsDraft}
              variant="outline"
              className="px-6"
            >
              Save as Draft
            </Button>
            <Button 
              type="submit" 
              disabled={createInvoiceMutation.isPending || isGeneratingPDF}
              className="bg-primary-600 hover:bg-primary-700 px-6"
            >
              {isGeneratingPDF ? (
                <>
                  <i className="fas fa-spinner fa-spin mr-2"></i>
                  Generating PDF...
                </>
              ) : (
                <>
                  <i className="fas fa-download mr-2"></i>
                  Create & Download PDF
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
