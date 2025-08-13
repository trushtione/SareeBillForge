import { 
  type Customer, type InsertCustomer,
  type Vendor, type InsertVendor,
  type Product, type InsertProduct,
  type SalesInvoice, type InsertSalesInvoice,
  type SalesInvoiceItem, type InsertSalesInvoiceItem,
  type PurchaseEntry, type InsertPurchaseEntry,
  type PurchaseEntryItem, type InsertPurchaseEntryItem,
  type BankCashTransaction, type InsertBankCashTransaction,
  type GpEntry, type InsertGpEntry,
  type GpEntryItem, type InsertGpEntryItem
} from "@shared/schema";
import { randomUUID } from "crypto";
import { promises as fs } from "fs";
import path from "path";

export interface IStorage {
  // Customer operations
  getCustomers(): Promise<Customer[]>;
  getCustomer(id: string): Promise<Customer | undefined>;
  createCustomer(customer: InsertCustomer): Promise<Customer>;
  updateCustomer(id: string, customer: Partial<InsertCustomer>): Promise<Customer>;
  deleteCustomer(id: string): Promise<void>;

  // Vendor operations
  getVendors(): Promise<Vendor[]>;
  getVendor(id: string): Promise<Vendor | undefined>;
  createVendor(vendor: InsertVendor): Promise<Vendor>;
  updateVendor(id: string, vendor: Partial<InsertVendor>): Promise<Vendor>;
  deleteVendor(id: string): Promise<void>;

  // Product operations
  getProducts(): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  getProductsByCategory(category: string): Promise<Product[]>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product>;
  deleteProduct(id: string): Promise<void>;
  updateProductStock(id: string, quantity: number): Promise<void>;

  // Sales Invoice operations
  getSalesInvoices(): Promise<SalesInvoice[]>;
  getSalesInvoice(id: string): Promise<SalesInvoice | undefined>;
  getSalesInvoicesByCustomer(customerId: string): Promise<SalesInvoice[]>;
  createSalesInvoice(invoice: InsertSalesInvoice): Promise<SalesInvoice>;
  updateSalesInvoice(id: string, invoice: Partial<InsertSalesInvoice>): Promise<SalesInvoice>;
  deleteSalesInvoice(id: string): Promise<void>;

  // Sales Invoice Items
  getSalesInvoiceItems(invoiceId: string): Promise<SalesInvoiceItem[]>;
  createSalesInvoiceItem(item: InsertSalesInvoiceItem): Promise<SalesInvoiceItem>;
  updateSalesInvoiceItem(id: string, item: Partial<InsertSalesInvoiceItem>): Promise<SalesInvoiceItem>;
  deleteSalesInvoiceItem(id: string): Promise<void>;

  // Purchase Entry operations
  getPurchaseEntries(): Promise<PurchaseEntry[]>;
  getPurchaseEntry(id: string): Promise<PurchaseEntry | undefined>;
  getPurchaseEntriesByVendor(vendorId: string): Promise<PurchaseEntry[]>;
  createPurchaseEntry(entry: InsertPurchaseEntry): Promise<PurchaseEntry>;
  updatePurchaseEntry(id: string, entry: Partial<InsertPurchaseEntry>): Promise<PurchaseEntry>;
  deletePurchaseEntry(id: string): Promise<void>;

  // Purchase Entry Items
  getPurchaseEntryItems(entryId: string): Promise<PurchaseEntryItem[]>;
  createPurchaseEntryItem(item: InsertPurchaseEntryItem): Promise<PurchaseEntryItem>;
  updatePurchaseEntryItem(id: string, item: Partial<InsertPurchaseEntryItem>): Promise<PurchaseEntryItem>;
  deletePurchaseEntryItem(id: string): Promise<void>;

  // Bank/Cash Transaction operations
  getBankCashTransactions(): Promise<BankCashTransaction[]>;
  getBankCashTransaction(id: string): Promise<BankCashTransaction | undefined>;
  createBankCashTransaction(transaction: InsertBankCashTransaction): Promise<BankCashTransaction>;
  updateBankCashTransaction(id: string, transaction: Partial<InsertBankCashTransaction>): Promise<BankCashTransaction>;
  deleteBankCashTransaction(id: string): Promise<void>;

  // GP Entry operations
  getGpEntries(): Promise<GpEntry[]>;
  getGpEntry(id: string): Promise<GpEntry | undefined>;
  createGpEntry(entry: InsertGpEntry): Promise<GpEntry>;
  updateGpEntry(id: string, entry: Partial<InsertGpEntry>): Promise<GpEntry>;
  deleteGpEntry(id: string): Promise<void>;

  // GP Entry Items
  getGpEntryItems(entryId: string): Promise<GpEntryItem[]>;
  createGpEntryItem(item: InsertGpEntryItem): Promise<GpEntryItem>;
  updateGpEntryItem(id: string, item: Partial<InsertGpEntryItem>): Promise<GpEntryItem>;
  deleteGpEntryItem(id: string): Promise<void>;
}

export class FileStorage implements IStorage {
  private dataDir = path.join(process.cwd(), 'data');
  private customers: Map<string, Customer> = new Map();
  private vendors: Map<string, Vendor> = new Map();
  private products: Map<string, Product> = new Map();
  private salesInvoices: Map<string, SalesInvoice> = new Map();
  private salesInvoiceItems: Map<string, SalesInvoiceItem> = new Map();
  private purchaseEntries: Map<string, PurchaseEntry> = new Map();
  private purchaseEntryItems: Map<string, PurchaseEntryItem> = new Map();
  private bankCashTransactions: Map<string, BankCashTransaction> = new Map();
  private gpEntries: Map<string, GpEntry> = new Map();
  private gpEntryItems: Map<string, GpEntryItem> = new Map();

  constructor() {
    this.ensureDataDir();
    this.loadData();
  }

  private async ensureDataDir() {
    try {
      await fs.mkdir(this.dataDir, { recursive: true });
    } catch (error) {
      console.error('Error creating data directory:', error);
    }
  }

  private async loadData() {
    try {
      // Load customers
      const customersPath = path.join(this.dataDir, 'customers.json');
      if (await this.fileExists(customersPath)) {
        const data = await fs.readFile(customersPath, 'utf-8');
        const customers = JSON.parse(data);
        this.customers = new Map(customers.map((c: Customer) => [c.id, c]));
      }

      // Load vendors
      const vendorsPath = path.join(this.dataDir, 'vendors.json');
      if (await this.fileExists(vendorsPath)) {
        const data = await fs.readFile(vendorsPath, 'utf-8');
        const vendors = JSON.parse(data);
        this.vendors = new Map(vendors.map((v: Vendor) => [v.id, v]));
      }

      // Load products
      const productsPath = path.join(this.dataDir, 'products.json');
      if (await this.fileExists(productsPath)) {
        const data = await fs.readFile(productsPath, 'utf-8');
        const products = JSON.parse(data);
        this.products = new Map(products.map((p: Product) => [p.id, p]));
      }

      // Load sales invoices
      const invoicesPath = path.join(this.dataDir, 'salesInvoices.json');
      if (await this.fileExists(invoicesPath)) {
        const data = await fs.readFile(invoicesPath, 'utf-8');
        const invoices = JSON.parse(data);
        this.salesInvoices = new Map(invoices.map((i: SalesInvoice) => [i.id, i]));
      }

      // Load sales invoice items
      const invoiceItemsPath = path.join(this.dataDir, 'salesInvoiceItems.json');
      if (await this.fileExists(invoiceItemsPath)) {
        const data = await fs.readFile(invoiceItemsPath, 'utf-8');
        const items = JSON.parse(data);
        this.salesInvoiceItems = new Map(items.map((item: SalesInvoiceItem) => [item.id, item]));
      }

      // Load purchase entries
      const purchasesPath = path.join(this.dataDir, 'purchaseEntries.json');
      if (await this.fileExists(purchasesPath)) {
        const data = await fs.readFile(purchasesPath, 'utf-8');
        const purchases = JSON.parse(data);
        this.purchaseEntries = new Map(purchases.map((p: PurchaseEntry) => [p.id, p]));
      }

      // Load purchase entry items
      const purchaseItemsPath = path.join(this.dataDir, 'purchaseEntryItems.json');
      if (await this.fileExists(purchaseItemsPath)) {
        const data = await fs.readFile(purchaseItemsPath, 'utf-8');
        const items = JSON.parse(data);
        this.purchaseEntryItems = new Map(items.map((item: PurchaseEntryItem) => [item.id, item]));
      }

      // Load bank cash transactions
      const transactionsPath = path.join(this.dataDir, 'bankCashTransactions.json');
      if (await this.fileExists(transactionsPath)) {
        const data = await fs.readFile(transactionsPath, 'utf-8');
        const transactions = JSON.parse(data);
        this.bankCashTransactions = new Map(transactions.map((t: BankCashTransaction) => [t.id, t]));
      }

      // Load GP entries
      const gpEntriesPath = path.join(this.dataDir, 'gpEntries.json');
      if (await this.fileExists(gpEntriesPath)) {
        const data = await fs.readFile(gpEntriesPath, 'utf-8');
        const entries = JSON.parse(data);
        this.gpEntries = new Map(entries.map((e: GpEntry) => [e.id, e]));
      }

      // Load GP entry items
      const gpItemsPath = path.join(this.dataDir, 'gpEntryItems.json');
      if (await this.fileExists(gpItemsPath)) {
        const data = await fs.readFile(gpItemsPath, 'utf-8');
        const items = JSON.parse(data);
        this.gpEntryItems = new Map(items.map((item: GpEntryItem) => [item.id, item]));
      }

      console.log('Data loaded successfully from files');
    } catch (error) {
      console.error('Error loading data:', error);
    }
  }

  private async saveData() {
    try {
      // Save customers
      const customersPath = path.join(this.dataDir, 'customers.json');
      await fs.writeFile(customersPath, JSON.stringify(Array.from(this.customers.values()), null, 2));

      // Save vendors
      const vendorsPath = path.join(this.dataDir, 'vendors.json');
      await fs.writeFile(vendorsPath, JSON.stringify(Array.from(this.vendors.values()), null, 2));

      // Save products
      const productsPath = path.join(this.dataDir, 'products.json');
      await fs.writeFile(productsPath, JSON.stringify(Array.from(this.products.values()), null, 2));

      // Save sales invoices
      const invoicesPath = path.join(this.dataDir, 'salesInvoices.json');
      await fs.writeFile(invoicesPath, JSON.stringify(Array.from(this.salesInvoices.values()), null, 2));

      // Save sales invoice items
      const invoiceItemsPath = path.join(this.dataDir, 'salesInvoiceItems.json');
      await fs.writeFile(invoiceItemsPath, JSON.stringify(Array.from(this.salesInvoiceItems.values()), null, 2));

      // Save purchase entries
      const purchasesPath = path.join(this.dataDir, 'purchaseEntries.json');
      await fs.writeFile(purchasesPath, JSON.stringify(Array.from(this.purchaseEntries.values()), null, 2));

      // Save purchase entry items
      const purchaseItemsPath = path.join(this.dataDir, 'purchaseEntryItems.json');
      await fs.writeFile(purchaseItemsPath, JSON.stringify(Array.from(this.purchaseEntryItems.values()), null, 2));

      // Save bank cash transactions
      const transactionsPath = path.join(this.dataDir, 'bankCashTransactions.json');
      await fs.writeFile(transactionsPath, JSON.stringify(Array.from(this.bankCashTransactions.values()), null, 2));

      // Save GP entries
      const gpEntriesPath = path.join(this.dataDir, 'gpEntries.json');
      await fs.writeFile(gpEntriesPath, JSON.stringify(Array.from(this.gpEntries.values()), null, 2));

      // Save GP entry items
      const gpItemsPath = path.join(this.dataDir, 'gpEntryItems.json');
      await fs.writeFile(gpItemsPath, JSON.stringify(Array.from(this.gpEntryItems.values()), null, 2));

      console.log('Data saved successfully to files');
    } catch (error) {
      console.error('Error saving data:', error);
    }
  }

  private async fileExists(filePath: string): Promise<boolean> {
    try {
      await fs.access(filePath);
      return true;
    } catch {
      return false;
    }
  }

  // Customer operations
  async getCustomers(): Promise<Customer[]> {
    return Array.from(this.customers.values());
  }

  async getCustomer(id: string): Promise<Customer | undefined> {
    return this.customers.get(id);
  }

  async createCustomer(insertData: InsertCustomer): Promise<Customer> {
    const id = randomUUID();
    const customer: Customer = {
      id,
      createdAt: new Date(),
      name: insertData.name,
      address: insertData.address ?? null,
      email: insertData.email ?? null,
      contactPerson: insertData.contactPerson ?? null,
      phone: insertData.phone ?? null,
      gstNumber: insertData.gstNumber ?? null,
      outstandingAmount: insertData.outstandingAmount ?? null,
    };
    this.customers.set(id, customer);
    await this.saveData(); // Save after each operation
    return customer;
  }

  async updateCustomer(id: string, updates: Partial<InsertCustomer>): Promise<Customer> {
    const customer = this.customers.get(id);
    if (!customer) throw new Error("Customer not found");
    
    const updated = { ...customer, ...updates };
    this.customers.set(id, updated);
    await this.saveData(); // Save after each operation
    return updated;
  }

  async deleteCustomer(id: string): Promise<void> {
    this.customers.delete(id);
    await this.saveData(); // Save after each operation
  }

  // Vendor operations
  async getVendors(): Promise<Vendor[]> {
    return Array.from(this.vendors.values());
  }

  async getVendor(id: string): Promise<Vendor | undefined> {
    return this.vendors.get(id);
  }

  async createVendor(insertData: InsertVendor): Promise<Vendor> {
    const id = randomUUID();
    const vendor: Vendor = {
      id,
      createdAt: new Date(),
      name: insertData.name,
      address: insertData.address ?? null,
      email: insertData.email ?? null,
      contactPerson: insertData.contactPerson ?? null,
      phone: insertData.phone ?? null,
      gstNumber: insertData.gstNumber ?? null,
      outstandingAmount: insertData.outstandingAmount ?? null,
    };
    this.vendors.set(id, vendor);
    await this.saveData(); // Save after each operation
    return vendor;
  }

  async updateVendor(id: string, updates: Partial<InsertVendor>): Promise<Vendor> {
    const vendor = this.vendors.get(id);
    if (!vendor) throw new Error("Vendor not found");
    
    const updated = { ...vendor, ...updates };
    this.vendors.set(id, updated);
    await this.saveData(); // Save after each operation
    return updated;
  }

  async deleteVendor(id: string): Promise<void> {
    this.vendors.delete(id);
    await this.saveData(); // Save after each operation
  }

  // Product operations
  async getProducts(): Promise<Product[]> {
    return Array.from(this.products.values());
  }

  async getProduct(id: string): Promise<Product | undefined> {
    return this.products.get(id);
  }

  async getProductsByCategory(category: string): Promise<Product[]> {
    return Array.from(this.products.values()).filter(p => p.category === category);
  }

  async createProduct(insertData: InsertProduct): Promise<Product> {
    const id = randomUUID();
    const product: Product = {
      id,
      createdAt: new Date(),
      name: insertData.name,
      category: insertData.category,
      unit: insertData.unit,
      color: insertData.color ?? null,
      quality: insertData.quality ?? null,
      rate: insertData.rate ?? null,
      gstRate: insertData.gstRate ?? null,
      stock: insertData.stock ?? null,
      minStock: insertData.minStock ?? null,
    };
    this.products.set(id, product);
    await this.saveData(); // Save after each operation
    return product;
  }

  async updateProduct(id: string, updates: Partial<InsertProduct>): Promise<Product> {
    const product = this.products.get(id);
    if (!product) throw new Error("Product not found");
    
    const updated = { ...product, ...updates };
    this.products.set(id, updated);
    await this.saveData(); // Save after each operation
    return updated;
  }

  async deleteProduct(id: string): Promise<void> {
    this.products.delete(id);
    await this.saveData(); // Save after each operation
  }

  async updateProductStock(id: string, quantity: number): Promise<void> {
    const product = this.products.get(id);
    if (!product) throw new Error("Product not found");
    
    const currentStock = parseFloat(product.stock || "0");
    const newStock = currentStock + quantity;
    
    const updated = { ...product, stock: newStock.toString() };
    this.products.set(id, updated);
    await this.saveData(); // Save after each operation
  }

  // Sales Invoice operations
  async getSalesInvoices(): Promise<SalesInvoice[]> {
    return Array.from(this.salesInvoices.values());
  }

  async getSalesInvoice(id: string): Promise<SalesInvoice | undefined> {
    return this.salesInvoices.get(id);
  }

  async getSalesInvoicesByCustomer(customerId: string): Promise<SalesInvoice[]> {
    return Array.from(this.salesInvoices.values()).filter(inv => inv.customerId === customerId);
  }

  async createSalesInvoice(insertData: InsertSalesInvoice): Promise<SalesInvoice> {
    const id = randomUUID();
    const invoice: SalesInvoice = {
      id,
      createdAt: new Date(),
      invoiceNumber: insertData.invoiceNumber,
      chalanNumber: insertData.chalanNumber ?? null,
      customerId: insertData.customerId,
      invoiceDate: insertData.invoiceDate,
      subtotal: insertData.subtotal,
      gstAmount: insertData.gstAmount ?? null,
      totalAmount: insertData.totalAmount,
      paidAmount: insertData.paidAmount ?? null,
      outstandingAmount: insertData.outstandingAmount,
      status: insertData.status ?? "pending",
      notes: insertData.notes ?? null,
    };
    this.salesInvoices.set(id, invoice);
    await this.saveData(); // Save after each operation
    return invoice;
  }

  async updateSalesInvoice(id: string, updates: Partial<InsertSalesInvoice>): Promise<SalesInvoice> {
    const invoice = this.salesInvoices.get(id);
    if (!invoice) throw new Error("Sales invoice not found");
    
    const updated = { ...invoice, ...updates };
    this.salesInvoices.set(id, updated);
    await this.saveData(); // Save after each operation
    return updated;
  }

  async deleteSalesInvoice(id: string): Promise<void> {
    this.salesInvoices.delete(id);
    await this.saveData(); // Save after each operation
  }

  // Sales Invoice Items
  async getSalesInvoiceItems(invoiceId: string): Promise<SalesInvoiceItem[]> {
    return Array.from(this.salesInvoiceItems.values()).filter(item => item.invoiceId === invoiceId);
  }

  async createSalesInvoiceItem(insertItem: InsertSalesInvoiceItem): Promise<SalesInvoiceItem> {
    const id = randomUUID();
    const item: SalesInvoiceItem = { 
      ...insertItem, 
      id,
      gstRate: insertItem.gstRate ?? null,
      gstAmount: insertItem.gstAmount ?? null,
    };
    this.salesInvoiceItems.set(id, item);
    await this.saveData(); // Save after each operation
    return item;
  }

  async updateSalesInvoiceItem(id: string, updates: Partial<InsertSalesInvoiceItem>): Promise<SalesInvoiceItem> {
    const item = this.salesInvoiceItems.get(id);
    if (!item) throw new Error("Sales invoice item not found");
    
    const updated = { ...item, ...updates };
    this.salesInvoiceItems.set(id, updated);
    await this.saveData(); // Save after each operation
    return updated;
  }

  async deleteSalesInvoiceItem(id: string): Promise<void> {
    this.salesInvoiceItems.delete(id);
    await this.saveData(); // Save after each operation
  }

  // Purchase Entry operations
  async getPurchaseEntries(): Promise<PurchaseEntry[]> {
    return Array.from(this.purchaseEntries.values());
  }

  async getPurchaseEntry(id: string): Promise<PurchaseEntry | undefined> {
    return this.purchaseEntries.get(id);
  }

  async getPurchaseEntriesByVendor(vendorId: string): Promise<PurchaseEntry[]> {
    return Array.from(this.purchaseEntries.values()).filter(entry => entry.vendorId === vendorId);
  }

  async createPurchaseEntry(insertData: InsertPurchaseEntry): Promise<PurchaseEntry> {
    const id = randomUUID();
    const entry: PurchaseEntry = {
      id,
      createdAt: new Date(),
      purchaseNumber: insertData.purchaseNumber,
      vendorId: insertData.vendorId,
      purchaseDate: insertData.purchaseDate,
      subtotal: insertData.subtotal,
      gstAmount: insertData.gstAmount ?? null,
      totalAmount: insertData.totalAmount,
      paidAmount: insertData.paidAmount ?? null,
      outstandingAmount: insertData.outstandingAmount,
      status: insertData.status ?? "pending",
      notes: insertData.notes ?? null,
    };
    this.purchaseEntries.set(id, entry);
    await this.saveData(); // Save after each operation
    return entry;
  }

  async updatePurchaseEntry(id: string, updates: Partial<InsertPurchaseEntry>): Promise<PurchaseEntry> {
    const entry = this.purchaseEntries.get(id);
    if (!entry) throw new Error("Purchase entry not found");
    
    const updated = { ...entry, ...updates };
    this.purchaseEntries.set(id, updated);
    await this.saveData(); // Save after each operation
    return updated;
  }

  async deletePurchaseEntry(id: string): Promise<void> {
    this.purchaseEntries.delete(id);
    await this.saveData(); // Save after each operation
  }

  // Purchase Entry Items
  async getPurchaseEntryItems(entryId: string): Promise<PurchaseEntryItem[]> {
    return Array.from(this.purchaseEntryItems.values()).filter(item => item.purchaseId === entryId);
  }

  async createPurchaseEntryItem(insertItem: InsertPurchaseEntryItem): Promise<PurchaseEntryItem> {
    const id = randomUUID();
    const item: PurchaseEntryItem = { 
      ...insertItem, 
      id,
      gstRate: insertItem.gstRate ?? null,
      gstAmount: insertItem.gstAmount ?? null,
    };
    this.purchaseEntryItems.set(id, item);
    await this.saveData(); // Save after each operation
    return item;
  }

  async updatePurchaseEntryItem(id: string, updates: Partial<InsertPurchaseEntryItem>): Promise<PurchaseEntryItem> {
    const item = this.purchaseEntryItems.get(id);
    if (!item) throw new Error("Purchase entry item not found");
    
    const updated = { ...item, ...updates };
    this.purchaseEntryItems.set(id, updated);
    await this.saveData(); // Save after each operation
    return updated;
  }

  async deletePurchaseEntryItem(id: string): Promise<void> {
    this.purchaseEntryItems.delete(id);
    await this.saveData(); // Save after each operation
  }

  // Bank/Cash Transaction operations
  async getBankCashTransactions(): Promise<BankCashTransaction[]> {
    return Array.from(this.bankCashTransactions.values());
  }

  async getBankCashTransaction(id: string): Promise<BankCashTransaction | undefined> {
    return this.bankCashTransactions.get(id);
  }

  async createBankCashTransaction(insertData: InsertBankCashTransaction): Promise<BankCashTransaction> {
    const id = randomUUID();
    const transaction: BankCashTransaction = {
      id,
      createdAt: new Date(),
      amount: insertData.amount,
      transactionType: insertData.transactionType,
      accountType: insertData.accountType,
      accountName: insertData.accountName ?? null,
      partyId: insertData.partyId ?? null,
      partyType: insertData.partyType ?? null,
      referenceNumber: insertData.referenceNumber ?? null,
      transactionDate: insertData.transactionDate,
      description: insertData.description ?? null,
    };
    this.bankCashTransactions.set(id, transaction);
    await this.saveData(); // Save after each operation
    return transaction;
  }

  async updateBankCashTransaction(id: string, updates: Partial<InsertBankCashTransaction>): Promise<BankCashTransaction> {
    const transaction = this.bankCashTransactions.get(id);
    if (!transaction) throw new Error("Transaction not found");
    
    const updated = { ...transaction, ...updates };
    this.bankCashTransactions.set(id, updated);
    await this.saveData(); // Save after each operation
    return updated;
  }

  async deleteBankCashTransaction(id: string): Promise<void> {
    this.bankCashTransactions.delete(id);
    await this.saveData(); // Save after each operation
  }

  // GP Entry operations
  async getGpEntries(): Promise<GpEntry[]> {
    return Array.from(this.gpEntries.values());
  }

  async getGpEntry(id: string): Promise<GpEntry | undefined> {
    return this.gpEntries.get(id);
  }

  async createGpEntry(insertData: InsertGpEntry): Promise<GpEntry> {
    const id = randomUUID();
    const entry: GpEntry = {
      id,
      createdAt: new Date(),
      customerId: insertData.customerId,
      totalAmount: insertData.totalAmount,
      gpNumber: insertData.gpNumber,
      gpDate: insertData.gpDate,
      totalQuantity: insertData.totalQuantity,
      status: insertData.status ?? "pending",
      notes: insertData.notes ?? null,
    };
    this.gpEntries.set(id, entry);
    await this.saveData(); // Save after each operation
    return entry;
  }

  async updateGpEntry(id: string, updates: Partial<InsertGpEntry>): Promise<GpEntry> {
    const entry = this.gpEntries.get(id);
    if (!entry) throw new Error("GP entry not found");
    
    const updated = { ...entry, ...updates };
    this.gpEntries.set(id, updated);
    await this.saveData(); // Save after each operation
    return updated;
  }

  async deleteGpEntry(id: string): Promise<void> {
    this.gpEntries.delete(id);
    await this.saveData(); // Save after each operation
  }

  // GP Entry Items
  async getGpEntryItems(entryId: string): Promise<GpEntryItem[]> {
    return Array.from(this.gpEntryItems.values()).filter(item => item.gpId === entryId);
  }

  async createGpEntryItem(insertItem: InsertGpEntryItem): Promise<GpEntryItem> {
    const id = randomUUID();
    const item: GpEntryItem = { ...insertItem, id };
    this.gpEntryItems.set(id, item);
    await this.saveData(); // Save after each operation
    return item;
  }

  async updateGpEntryItem(id: string, updates: Partial<InsertGpEntryItem>): Promise<GpEntryItem> {
    const item = this.gpEntryItems.get(id);
    if (!item) throw new Error("GP entry item not found");
    
    const updated = { ...item, ...updates };
    this.gpEntryItems.set(id, updated);
    await this.saveData(); // Save after each operation
    return updated;
  }

  async deleteGpEntryItem(id: string): Promise<void> {
    this.gpEntryItems.delete(id);
    await this.saveData(); // Save after each operation
  }
}

export const storage = new FileStorage();
