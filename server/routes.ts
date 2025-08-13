import type { Express } from "express";
import { createServer, type Server } from "http";
import { sqliteStorage as storage } from "./sqlite-storage";
import {
  insertCustomerSchema,
  insertVendorSchema,
  insertProductSchema,
  insertSalesInvoiceSchema,
  insertSalesInvoiceItemSchema,
  insertPurchaseEntrySchema,
  insertPurchaseEntryItemSchema,
  insertBankCashTransactionSchema,
  insertGpEntrySchema,
  insertGpEntryItemSchema
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Customer routes
  app.get("/api/customers", async (req, res) => {
    const customers = await storage.getCustomers();
    res.json(customers);
  });

  app.get("/api/customers/:id", async (req, res) => {
    const customer = await storage.getCustomer(req.params.id);
    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }
    res.json(customer);
  });

  app.post("/api/customers", async (req, res) => {
    try {
      const customerData = insertCustomerSchema.parse(req.body);
      const customer = await storage.createCustomer(customerData);
      res.status(201).json(customer);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put("/api/customers/:id", async (req, res) => {
    try {
      const customerData = insertCustomerSchema.partial().parse(req.body);
      const customer = await storage.updateCustomer(req.params.id, customerData);
      res.json(customer);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete("/api/customers/:id", async (req, res) => {
    await storage.deleteCustomer(req.params.id);
    res.status(204).send();
  });

  // Vendor routes
  app.get("/api/vendors", async (req, res) => {
    const vendors = await storage.getVendors();
    res.json(vendors);
  });

  app.get("/api/vendors/:id", async (req, res) => {
    const vendor = await storage.getVendor(req.params.id);
    if (!vendor) {
      return res.status(404).json({ message: "Vendor not found" });
    }
    res.json(vendor);
  });

  app.post("/api/vendors", async (req, res) => {
    try {
      const vendorData = insertVendorSchema.parse(req.body);
      const vendor = await storage.createVendor(vendorData);
      res.status(201).json(vendor);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put("/api/vendors/:id", async (req, res) => {
    try {
      const vendorData = insertVendorSchema.partial().parse(req.body);
      const vendor = await storage.updateVendor(req.params.id, vendorData);
      res.json(vendor);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete("/api/vendors/:id", async (req, res) => {
    await storage.deleteVendor(req.params.id);
    res.status(204).send();
  });

  // Product routes
  app.get("/api/products", async (req, res) => {
    const { category } = req.query;
    if (category) {
      const products = await storage.getProductsByCategory(category as string);
      res.json(products);
    } else {
      const products = await storage.getProducts();
      res.json(products);
    }
  });

  app.get("/api/products/:id", async (req, res) => {
    const product = await storage.getProduct(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json(product);
  });

  app.post("/api/products", async (req, res) => {
    try {
      const productData = insertProductSchema.parse(req.body);
      const product = await storage.createProduct(productData);
      res.status(201).json(product);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put("/api/products/:id", async (req, res) => {
    try {
      const productData = insertProductSchema.partial().parse(req.body);
      const product = await storage.updateProduct(req.params.id, productData);
      res.json(product);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete("/api/products/:id", async (req, res) => {
    await storage.deleteProduct(req.params.id);
    res.status(204).send();
  });

  // Sales Invoice routes
  app.get("/api/next-numbers", async (req, res) => {
    try {
      const yearParam = req.query.year as string | undefined;
      const now = new Date();
      const year = yearParam ? parseInt(yearParam, 10) : now.getFullYear();
      const invoiceNumber = storage.getNextInvoiceNumber(year);
      const chalanNumber = storage.getNextChalanNumber(year);
      res.json({ invoiceNumber, chalanNumber });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });
  app.get("/api/sales-invoices", async (req, res) => {
    const { customerId } = req.query;
    if (customerId) {
      const invoices = await storage.getSalesInvoicesByCustomer(customerId as string);
      res.json(invoices);
    } else {
      const invoices = await storage.getSalesInvoices();
      res.json(invoices);
    }
  });

  app.get("/api/sales-invoices/:id", async (req, res) => {
    const invoice = await storage.getSalesInvoice(req.params.id);
    if (!invoice) {
      return res.status(404).json({ message: "Sales invoice not found" });
    }
    
    const items = await storage.getSalesInvoiceItems(req.params.id);
    res.json({ ...invoice, items });
  });

  app.post("/api/sales-invoices", async (req, res) => {
    try {
      const { items, ...invoiceData } = req.body;
      
      // Convert date string to Date object before validation
      if (invoiceData.invoiceDate && typeof invoiceData.invoiceDate === 'string') {
        invoiceData.invoiceDate = new Date(invoiceData.invoiceDate);
      }
      
      // Convert numeric fields to strings for decimal database fields
      if (typeof invoiceData.subtotal === 'number') {
        invoiceData.subtotal = invoiceData.subtotal.toString();
      }
      if (typeof invoiceData.gstAmount === 'number') {
        invoiceData.gstAmount = invoiceData.gstAmount.toString();
      }
      if (typeof invoiceData.totalAmount === 'number') {
        invoiceData.totalAmount = invoiceData.totalAmount.toString();
      }
      if (typeof invoiceData.paidAmount === 'number') {
        invoiceData.paidAmount = invoiceData.paidAmount.toString();
      }
      if (typeof invoiceData.outstandingAmount === 'number') {
        invoiceData.outstandingAmount = invoiceData.outstandingAmount.toString();
      }
      
      // Auto-fill invoiceNumber/chalanNumber if missing
      const currentYear = new Date().getFullYear();
      if (!invoiceData.invoiceNumber || invoiceData.invoiceNumber.trim() === "") {
        invoiceData.invoiceNumber = storage.getNextInvoiceNumber(currentYear);
      }
      if (!invoiceData.chalanNumber || invoiceData.chalanNumber.trim() === "") {
        invoiceData.chalanNumber = storage.getNextChalanNumber(currentYear);
      }

      const parsedInvoiceData = insertSalesInvoiceSchema.parse(invoiceData);
      
      const invoice = await storage.createSalesInvoice(parsedInvoiceData);
      
      if (items && Array.isArray(items)) {
        for (const item of items) {
          // Convert item numeric fields to strings
          const processedItem = { ...item };
          if (typeof processedItem.quantity === 'number') {
            processedItem.quantity = processedItem.quantity.toString();
          }
          if (typeof processedItem.rate === 'number') {
            processedItem.rate = processedItem.rate.toString();
          }
          if (typeof processedItem.amount === 'number') {
            processedItem.amount = processedItem.amount.toString();
          }
          if (typeof processedItem.gstRate === 'number') {
            processedItem.gstRate = processedItem.gstRate.toString();
          }
          if (typeof processedItem.gstAmount === 'number') {
            processedItem.gstAmount = processedItem.gstAmount.toString();
          }
          if (typeof processedItem.totalAmount === 'number') {
            processedItem.totalAmount = processedItem.totalAmount.toString();
          }
          
          const parsedItem = insertSalesInvoiceItemSchema.parse({ ...processedItem, invoiceId: invoice.id });
          await storage.createSalesInvoiceItem(parsedItem);
          
          // Update product stock (decrease for sales)
          const quantity = parseFloat(processedItem.quantity);
          if (isNaN(quantity)) {
            throw new Error(`Invalid quantity value: ${processedItem.quantity}`);
          }
          await storage.updateProductStock(item.productId, -quantity);
        }
      }
      
      res.status(201).json(invoice);
    } catch (error: any) {
      console.error("Error creating sales invoice:", error);
      console.error("Request body:", JSON.stringify(req.body, null, 2));
      console.error("Error stack:", error.stack);
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/sales-invoices/:id/items", async (req, res) => {
    const items = await storage.getSalesInvoiceItems(req.params.id);
    res.json(items);
  });

  // Purchase Entry routes
  app.get("/api/purchase-entries", async (req, res) => {
    const { vendorId } = req.query;
    if (vendorId) {
      const entries = await storage.getPurchaseEntriesByVendor(vendorId as string);
      res.json(entries);
    } else {
      const entries = await storage.getPurchaseEntries();
      res.json(entries);
    }
  });

  app.get("/api/purchase-entries/:id", async (req, res) => {
    const entry = await storage.getPurchaseEntry(req.params.id);
    if (!entry) {
      return res.status(404).json({ message: "Purchase entry not found" });
    }
    
    const items = await storage.getPurchaseEntryItems(req.params.id);
    res.json({ ...entry, items });
  });

  app.post("/api/purchase-entries", async (req, res) => {
    try {
      const { items, ...entryData } = req.body;
      
      // Convert date string to Date object before validation
      if (entryData.purchaseDate && typeof entryData.purchaseDate === 'string') {
        entryData.purchaseDate = new Date(entryData.purchaseDate);
      }
      
      // Convert numeric fields to strings for decimal database fields
      if (typeof entryData.subtotal === 'number') {
        entryData.subtotal = entryData.subtotal.toString();
      }
      if (typeof entryData.gstAmount === 'number') {
        entryData.gstAmount = entryData.gstAmount.toString();
      }
      if (typeof entryData.totalAmount === 'number') {
        entryData.totalAmount = entryData.totalAmount.toString();
      }
      if (typeof entryData.paidAmount === 'number') {
        entryData.paidAmount = entryData.paidAmount.toString();
      }
      if (typeof entryData.outstandingAmount === 'number') {
        entryData.outstandingAmount = entryData.outstandingAmount.toString();
      }
      
      const parsedEntryData = insertPurchaseEntrySchema.parse(entryData);
      
      const entry = await storage.createPurchaseEntry(parsedEntryData);
      
      if (items && Array.isArray(items)) {
        for (const item of items) {
          // Convert item numeric fields to strings
          const processedItem = { ...item };
          if (typeof processedItem.quantity === 'number') {
            processedItem.quantity = processedItem.quantity.toString();
          }
          if (typeof processedItem.rate === 'number') {
            processedItem.rate = processedItem.rate.toString();
          }
          if (typeof processedItem.amount === 'number') {
            processedItem.amount = processedItem.amount.toString();
          }
          if (typeof processedItem.gstRate === 'number') {
            processedItem.gstRate = processedItem.gstRate.toString();
          }
          if (typeof processedItem.gstAmount === 'number') {
            processedItem.gstAmount = processedItem.gstAmount.toString();
          }
          if (typeof processedItem.totalAmount === 'number') {
            processedItem.totalAmount = processedItem.totalAmount.toString();
          }
          
          const parsedItem = insertPurchaseEntryItemSchema.parse({ ...processedItem, purchaseId: entry.id });
          await storage.createPurchaseEntryItem(parsedItem);
          
          // Update product stock (increase for purchases)
          await storage.updateProductStock(item.productId, parseFloat(processedItem.quantity));
        }
      }
      
      res.status(201).json(entry);
    } catch (error: any) {
      console.error("Error creating purchase entry:", error);
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/purchase-entries/:id/items", async (req, res) => {
    const items = await storage.getPurchaseEntryItems(req.params.id);
    res.json(items);
  });

  // Bank/Cash Transaction routes
  app.get("/api/bank-cash-transactions", async (req, res) => {
    const transactions = await storage.getBankCashTransactions();
    res.json(transactions);
  });

  app.get("/api/bank-cash-transactions/:id", async (req, res) => {
    const transaction = await storage.getBankCashTransaction(req.params.id);
    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found" });
    }
    res.json(transaction);
  });

  app.post("/api/bank-cash-transactions", async (req, res) => {
    try {
      const transactionData = { ...req.body };
      
      // Convert date string to Date object before validation
      if (transactionData.transactionDate && typeof transactionData.transactionDate === 'string') {
        transactionData.transactionDate = new Date(transactionData.transactionDate);
      }
      
      const parsedTransactionData = insertBankCashTransactionSchema.parse(transactionData);
      const transaction = await storage.createBankCashTransaction(parsedTransactionData);
      res.status(201).json(transaction);
    } catch (error: any) {
      console.error("Error creating bank-cash transaction:", error);
      res.status(400).json({ message: error.message });
    }
  });

  // GP Entry routes
  app.get("/api/gp-entries", async (req, res) => {
    const entries = await storage.getGpEntries();
    res.json(entries);
  });

  app.get("/api/gp-entries/:id", async (req, res) => {
    const entry = await storage.getGpEntry(req.params.id);
    if (!entry) {
      return res.status(404).json({ message: "GP entry not found" });
    }
    
    const items = await storage.getGpEntryItems(req.params.id);
    res.json({ ...entry, items });
  });

  app.post("/api/gp-entries", async (req, res) => {
    try {
      const { items, ...entryData } = req.body;
      
      // Convert date string to Date object before validation
      if (entryData.gpDate && typeof entryData.gpDate === 'string') {
        entryData.gpDate = new Date(entryData.gpDate);
      }
      
      const parsedEntryData = insertGpEntrySchema.parse(entryData);
      
      const entry = await storage.createGpEntry(parsedEntryData);
      
      if (items && Array.isArray(items)) {
        for (const item of items) {
          const parsedItem = insertGpEntryItemSchema.parse({ ...item, gpId: entry.id });
          await storage.createGpEntryItem(parsedItem);
        }
      }
      
      res.status(201).json(entry);
    } catch (error: any) {
      console.error("Error creating GP entry:", error);
      res.status(400).json({ message: error.message });
    }
  });

  // Dashboard statistics
  app.get("/api/dashboard/stats", async (req, res) => {
    const customers = await storage.getCustomers();
    const vendors = await storage.getVendors();
    const products = await storage.getProducts();
    const salesInvoices = await storage.getSalesInvoices();
    const purchaseEntries = await storage.getPurchaseEntries();

    const todaySales = salesInvoices
      .filter(inv => {
        const today = new Date();
        const invDate = new Date(inv.invoiceDate);
        return invDate.toDateString() === today.toDateString();
      })
      .reduce((sum, inv) => sum + parseFloat(inv.totalAmount), 0);

    const totalOutstanding = salesInvoices
      .reduce((sum, inv) => sum + parseFloat(inv.outstandingAmount), 0);

    const sareeStock = products
      .filter(p => p.category === 'saree')
      .reduce((sum, p) => sum + parseFloat(p.stock || "0"), 0);

    const yarnStock = products
      .filter(p => p.category === 'yarn')
      .reduce((sum, p) => sum + parseFloat(p.stock || "0"), 0);

    const lowStockProducts = products.filter(p => {
      const stock = parseFloat(p.stock || "0");
      const minStock = parseFloat(p.minStock || "0");
      return stock < minStock;
    });

    res.json({
      todaySales,
      totalOutstanding,
      sareeStock,
      yarnStock,
      lowStockCount: lowStockProducts.length,
      totalCustomers: customers.length,
      totalVendors: vendors.length,
      totalProducts: products.length,
    });
  });

  // Database management routes
  app.get("/api/database/info", async (req, res) => {
    try {
      const info = await storage.getDatabaseInfo();
      res.json(info);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/database/backup", async (req, res) => {
    try {
      const { backupPath } = req.body;
      if (!backupPath) {
        return res.status(400).json({ message: "Backup path is required" });
      }
      
      await storage.backupDatabase(backupPath);
      res.json({ message: "Database backed up successfully", path: backupPath });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
