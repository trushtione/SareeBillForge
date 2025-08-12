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

export class MemStorage implements IStorage {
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

  // Customer operations
  async getCustomers(): Promise<Customer[]> {
    return Array.from(this.customers.values());
  }

  async getCustomer(id: string): Promise<Customer | undefined> {
    return this.customers.get(id);
  }

  async createCustomer(insertCustomer: InsertCustomer): Promise<Customer> {
    const id = randomUUID();
    const customer: Customer = {
      ...insertCustomer,
      id,
      createdAt: new Date(),
    };
    this.customers.set(id, customer);
    return customer;
  }

  async updateCustomer(id: string, updates: Partial<InsertCustomer>): Promise<Customer> {
    const customer = this.customers.get(id);
    if (!customer) throw new Error("Customer not found");
    
    const updated = { ...customer, ...updates };
    this.customers.set(id, updated);
    return updated;
  }

  async deleteCustomer(id: string): Promise<void> {
    this.customers.delete(id);
  }

  // Vendor operations
  async getVendors(): Promise<Vendor[]> {
    return Array.from(this.vendors.values());
  }

  async getVendor(id: string): Promise<Vendor | undefined> {
    return this.vendors.get(id);
  }

  async createVendor(insertVendor: InsertVendor): Promise<Vendor> {
    const id = randomUUID();
    const vendor: Vendor = {
      ...insertVendor,
      id,
      createdAt: new Date(),
    };
    this.vendors.set(id, vendor);
    return vendor;
  }

  async updateVendor(id: string, updates: Partial<InsertVendor>): Promise<Vendor> {
    const vendor = this.vendors.get(id);
    if (!vendor) throw new Error("Vendor not found");
    
    const updated = { ...vendor, ...updates };
    this.vendors.set(id, updated);
    return updated;
  }

  async deleteVendor(id: string): Promise<void> {
    this.vendors.delete(id);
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

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const id = randomUUID();
    const product: Product = {
      ...insertProduct,
      id,
      createdAt: new Date(),
    };
    this.products.set(id, product);
    return product;
  }

  async updateProduct(id: string, updates: Partial<InsertProduct>): Promise<Product> {
    const product = this.products.get(id);
    if (!product) throw new Error("Product not found");
    
    const updated = { ...product, ...updates };
    this.products.set(id, updated);
    return updated;
  }

  async deleteProduct(id: string): Promise<void> {
    this.products.delete(id);
  }

  async updateProductStock(id: string, quantity: number): Promise<void> {
    const product = this.products.get(id);
    if (!product) throw new Error("Product not found");
    
    const currentStock = parseFloat(product.stock || "0");
    const newStock = currentStock + quantity;
    
    const updated = { ...product, stock: newStock.toString() };
    this.products.set(id, updated);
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

  async createSalesInvoice(insertInvoice: InsertSalesInvoice): Promise<SalesInvoice> {
    const id = randomUUID();
    const invoice: SalesInvoice = {
      ...insertInvoice,
      id,
      createdAt: new Date(),
    };
    this.salesInvoices.set(id, invoice);
    return invoice;
  }

  async updateSalesInvoice(id: string, updates: Partial<InsertSalesInvoice>): Promise<SalesInvoice> {
    const invoice = this.salesInvoices.get(id);
    if (!invoice) throw new Error("Sales invoice not found");
    
    const updated = { ...invoice, ...updates };
    this.salesInvoices.set(id, updated);
    return updated;
  }

  async deleteSalesInvoice(id: string): Promise<void> {
    this.salesInvoices.delete(id);
  }

  // Sales Invoice Items
  async getSalesInvoiceItems(invoiceId: string): Promise<SalesInvoiceItem[]> {
    return Array.from(this.salesInvoiceItems.values()).filter(item => item.invoiceId === invoiceId);
  }

  async createSalesInvoiceItem(insertItem: InsertSalesInvoiceItem): Promise<SalesInvoiceItem> {
    const id = randomUUID();
    const item: SalesInvoiceItem = { ...insertItem, id };
    this.salesInvoiceItems.set(id, item);
    return item;
  }

  async updateSalesInvoiceItem(id: string, updates: Partial<InsertSalesInvoiceItem>): Promise<SalesInvoiceItem> {
    const item = this.salesInvoiceItems.get(id);
    if (!item) throw new Error("Sales invoice item not found");
    
    const updated = { ...item, ...updates };
    this.salesInvoiceItems.set(id, updated);
    return updated;
  }

  async deleteSalesInvoiceItem(id: string): Promise<void> {
    this.salesInvoiceItems.delete(id);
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

  async createPurchaseEntry(insertEntry: InsertPurchaseEntry): Promise<PurchaseEntry> {
    const id = randomUUID();
    const entry: PurchaseEntry = {
      ...insertEntry,
      id,
      createdAt: new Date(),
    };
    this.purchaseEntries.set(id, entry);
    return entry;
  }

  async updatePurchaseEntry(id: string, updates: Partial<InsertPurchaseEntry>): Promise<PurchaseEntry> {
    const entry = this.purchaseEntries.get(id);
    if (!entry) throw new Error("Purchase entry not found");
    
    const updated = { ...entry, ...updates };
    this.purchaseEntries.set(id, updated);
    return updated;
  }

  async deletePurchaseEntry(id: string): Promise<void> {
    this.purchaseEntries.delete(id);
  }

  // Purchase Entry Items
  async getPurchaseEntryItems(entryId: string): Promise<PurchaseEntryItem[]> {
    return Array.from(this.purchaseEntryItems.values()).filter(item => item.purchaseId === entryId);
  }

  async createPurchaseEntryItem(insertItem: InsertPurchaseEntryItem): Promise<PurchaseEntryItem> {
    const id = randomUUID();
    const item: PurchaseEntryItem = { ...insertItem, id };
    this.purchaseEntryItems.set(id, item);
    return item;
  }

  async updatePurchaseEntryItem(id: string, updates: Partial<InsertPurchaseEntryItem>): Promise<PurchaseEntryItem> {
    const item = this.purchaseEntryItems.get(id);
    if (!item) throw new Error("Purchase entry item not found");
    
    const updated = { ...item, ...updates };
    this.purchaseEntryItems.set(id, updated);
    return updated;
  }

  async deletePurchaseEntryItem(id: string): Promise<void> {
    this.purchaseEntryItems.delete(id);
  }

  // Bank/Cash Transaction operations
  async getBankCashTransactions(): Promise<BankCashTransaction[]> {
    return Array.from(this.bankCashTransactions.values());
  }

  async getBankCashTransaction(id: string): Promise<BankCashTransaction | undefined> {
    return this.bankCashTransactions.get(id);
  }

  async createBankCashTransaction(insertTransaction: InsertBankCashTransaction): Promise<BankCashTransaction> {
    const id = randomUUID();
    const transaction: BankCashTransaction = {
      ...insertTransaction,
      id,
      createdAt: new Date(),
    };
    this.bankCashTransactions.set(id, transaction);
    return transaction;
  }

  async updateBankCashTransaction(id: string, updates: Partial<InsertBankCashTransaction>): Promise<BankCashTransaction> {
    const transaction = this.bankCashTransactions.get(id);
    if (!transaction) throw new Error("Transaction not found");
    
    const updated = { ...transaction, ...updates };
    this.bankCashTransactions.set(id, updated);
    return updated;
  }

  async deleteBankCashTransaction(id: string): Promise<void> {
    this.bankCashTransactions.delete(id);
  }

  // GP Entry operations
  async getGpEntries(): Promise<GpEntry[]> {
    return Array.from(this.gpEntries.values());
  }

  async getGpEntry(id: string): Promise<GpEntry | undefined> {
    return this.gpEntries.get(id);
  }

  async createGpEntry(insertEntry: InsertGpEntry): Promise<GpEntry> {
    const id = randomUUID();
    const entry: GpEntry = {
      ...insertEntry,
      id,
      createdAt: new Date(),
    };
    this.gpEntries.set(id, entry);
    return entry;
  }

  async updateGpEntry(id: string, updates: Partial<InsertGpEntry>): Promise<GpEntry> {
    const entry = this.gpEntries.get(id);
    if (!entry) throw new Error("GP entry not found");
    
    const updated = { ...entry, ...updates };
    this.gpEntries.set(id, updated);
    return updated;
  }

  async deleteGpEntry(id: string): Promise<void> {
    this.gpEntries.delete(id);
  }

  // GP Entry Items
  async getGpEntryItems(entryId: string): Promise<GpEntryItem[]> {
    return Array.from(this.gpEntryItems.values()).filter(item => item.gpId === entryId);
  }

  async createGpEntryItem(insertItem: InsertGpEntryItem): Promise<GpEntryItem> {
    const id = randomUUID();
    const item: GpEntryItem = { ...insertItem, id };
    this.gpEntryItems.set(id, item);
    return item;
  }

  async updateGpEntryItem(id: string, updates: Partial<InsertGpEntryItem>): Promise<GpEntryItem> {
    const item = this.gpEntryItems.get(id);
    if (!item) throw new Error("GP entry item not found");
    
    const updated = { ...item, ...updates };
    this.gpEntryItems.set(id, updated);
    return updated;
  }

  async deleteGpEntryItem(id: string): Promise<void> {
    this.gpEntryItems.delete(id);
  }
}

export const storage = new MemStorage();
