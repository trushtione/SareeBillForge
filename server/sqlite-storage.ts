import Database from 'better-sqlite3';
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
import path from "path";
import { promises as fs } from "fs";
import os from "os";

// Utility function to safely convert values for SQLite
function safeValue(value: any): any {
  if (value === null || value === undefined) {
    return null;
  }
  
  if (value instanceof Date) {
    return value.toISOString();
  }
  
  if (typeof value === 'string') {
    // Try to convert numeric strings to numbers
    const parsed = parseFloat(value);
    if (!isNaN(parsed)) {
      return parsed;
    }
    return value;
  }
  
  if (typeof value === 'number') {
    // Check for NaN and Infinity
    if (isNaN(value) || !isFinite(value)) {
      console.warn(`Invalid numeric value detected: ${value}, converting to 0`);
      return 0;
    }
    return value;
  }
  
  if (typeof value === 'boolean') {
    return value ? 1 : 0;
  }
  
  // For other types, convert to string
  console.warn(`Converting unexpected type ${typeof value} to string: ${value}`);
  return String(value);
}

export class SQLiteStorage {
  private db: Database.Database;
  private dbPath: string;

  constructor() {
    this.dbPath = this.getDatabasePath();
    this.db = new Database(this.dbPath);
    this.initializeDatabase();
    console.log(`SQLite database initialized at: ${this.dbPath}`);
  }

  private getDatabasePath(): string {
    // Store database in a persistent location outside the app folder
    const platform = process.platform;
    let baseDir: string;

    if (platform === 'win32') {
      // Windows: C:\CompanyData\BillingApp\
      baseDir = path.join('C:', 'CompanyData', 'BillingApp');
    } else if (platform === 'darwin') {
      // macOS: ~/CompanyData/BillingApp/
      baseDir = path.join(os.homedir(), 'CompanyData', 'BillingApp');
    } else {
      // Linux: ~/CompanyData/BillingApp/
      baseDir = path.join(os.homedir(), 'CompanyData', 'BillingApp');
    }

    // Ensure directory exists
    try {
      fs.mkdirSync(baseDir, { recursive: true });
    } catch (error) {
      console.warn('Could not create CompanyData directory, using fallback location');
      baseDir = path.join(process.cwd(), 'data');
    }

    return path.join(baseDir, 'saree-billing.db');
  }

  private initializeDatabase() {
    // Enable foreign keys
    this.db.pragma('foreign_keys = ON');

    // Create tables
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS customers (
        id TEXT PRIMARY KEY,
        createdAt TEXT NOT NULL,
        name TEXT NOT NULL,
        address TEXT,
        email TEXT,
        contactPerson TEXT,
        phone TEXT,
        gstNumber TEXT,
        outstandingAmount REAL
      );

      CREATE TABLE IF NOT EXISTS vendors (
        id TEXT PRIMARY KEY,
        createdAt TEXT NOT NULL,
        name TEXT NOT NULL,
        address TEXT,
        email TEXT,
        contactPerson TEXT,
        phone TEXT,
        gstNumber TEXT,
        outstandingAmount REAL
      );

      CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY,
        createdAt TEXT NOT NULL,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        unit TEXT NOT NULL,
        color TEXT,
        quality TEXT,
        rate REAL,
        gstRate REAL,
        stock REAL,
        minStock REAL
      );

      CREATE TABLE IF NOT EXISTS salesInvoices (
        id TEXT PRIMARY KEY,
        createdAt TEXT NOT NULL,
        invoiceNumber TEXT NOT NULL,
        chalanNumber TEXT,
        customerId TEXT NOT NULL,
        invoiceDate TEXT NOT NULL,
        subtotal REAL NOT NULL,
        gstAmount REAL,
        totalAmount REAL NOT NULL,
        paidAmount REAL,
        outstandingAmount REAL NOT NULL,
        status TEXT NOT NULL,
        notes TEXT,
        FOREIGN KEY (customerId) REFERENCES customers (id)
      );

      CREATE TABLE IF NOT EXISTS salesInvoiceItems (
        id TEXT PRIMARY KEY,
        invoiceId TEXT NOT NULL,
        productId TEXT NOT NULL,
        quantity REAL NOT NULL,
        rate REAL NOT NULL,
        amount REAL NOT NULL,
        gstRate REAL,
        gstAmount REAL,
        totalAmount REAL NOT NULL,
        FOREIGN KEY (invoiceId) REFERENCES salesInvoices (id),
        FOREIGN KEY (productId) REFERENCES products (id)
      );

      CREATE TABLE IF NOT EXISTS purchaseEntries (
        id TEXT PRIMARY KEY,
        createdAt TEXT NOT NULL,
        purchaseNumber TEXT NOT NULL,
        vendorId TEXT NOT NULL,
        purchaseDate TEXT NOT NULL,
        subtotal REAL NOT NULL,
        gstAmount REAL,
        totalAmount REAL NOT NULL,
        paidAmount REAL,
        outstandingAmount REAL NOT NULL,
        status TEXT NOT NULL,
        notes TEXT,
        FOREIGN KEY (vendorId) REFERENCES vendors (id)
      );

      CREATE TABLE IF NOT EXISTS purchaseEntryItems (
        id TEXT PRIMARY KEY,
        purchaseId TEXT NOT NULL,
        productId TEXT NOT NULL,
        quantity REAL NOT NULL,
        rate REAL NOT NULL,
        gstRate REAL,
        gstAmount REAL,
        totalAmount REAL NOT NULL,
        FOREIGN KEY (purchaseId) REFERENCES purchaseEntries (id),
        FOREIGN KEY (productId) REFERENCES products (id)
      );

      CREATE TABLE IF NOT EXISTS bankCashTransactions (
        id TEXT PRIMARY KEY,
        createdAt TEXT NOT NULL,
        amount REAL NOT NULL,
        transactionType TEXT NOT NULL,
        accountType TEXT NOT NULL,
        accountName TEXT,
        partyId TEXT,
        partyType TEXT,
        referenceNumber TEXT,
        transactionDate TEXT NOT NULL,
        description TEXT
      );

      CREATE TABLE IF NOT EXISTS gpEntries (
        id TEXT PRIMARY KEY,
        createdAt TEXT NOT NULL,
        customerId TEXT NOT NULL,
        totalAmount REAL NOT NULL,
        gpNumber TEXT NOT NULL,
        gpDate TEXT NOT NULL,
        totalQuantity REAL NOT NULL,
        status TEXT NOT NULL,
        notes TEXT,
        FOREIGN KEY (customerId) REFERENCES customers (id)
      );

      CREATE TABLE IF NOT EXISTS gpEntryItems (
        id TEXT PRIMARY KEY,
        gpId TEXT NOT NULL,
        productId TEXT NOT NULL,
        quantity REAL NOT NULL,
        rate REAL NOT NULL,
        totalAmount REAL NOT NULL,
        FOREIGN KEY (gpId) REFERENCES gpEntries (id),
        FOREIGN KEY (productId) REFERENCES products (id)
      );

      -- Create indexes for better performance
      CREATE INDEX IF NOT EXISTS idx_salesInvoices_customerId ON salesInvoices(customerId);
      CREATE INDEX IF NOT EXISTS idx_salesInvoices_date ON salesInvoices(invoiceDate);
      CREATE INDEX IF NOT EXISTS idx_purchaseEntries_vendorId ON purchaseEntries(vendorId);
      CREATE INDEX IF NOT EXISTS idx_purchaseEntries_date ON purchaseEntries(purchaseDate);
      CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
      CREATE INDEX IF NOT EXISTS idx_bankCashTransactions_date ON bankCashTransactions(transactionDate);
    `);
  }

  // Customer operations
  async getCustomers(): Promise<Customer[]> {
    const stmt = this.db.prepare('SELECT * FROM customers ORDER BY createdAt DESC');
    return stmt.all() as Customer[];
  }

  async getCustomer(id: string): Promise<Customer | undefined> {
    const stmt = this.db.prepare('SELECT * FROM customers WHERE id = ?');
    return stmt.get(id) as Customer | undefined;
  }

  async createCustomer(insertData: InsertCustomer, customId?: string): Promise<Customer> {
    const id = customId || randomUUID();
    const customer: Customer = {
      id,
      createdAt: new Date().toISOString(),
      name: insertData.name,
      address: insertData.address ?? null,
      email: insertData.email ?? null,
      contactPerson: insertData.contactPerson ?? null,
      phone: insertData.phone ?? null,
      gstNumber: insertData.gstNumber ?? null,
      outstandingAmount: insertData.outstandingAmount ?? null,
    };

    const stmt = this.db.prepare(`
      INSERT INTO customers (id, createdAt, name, address, email, contactPerson, phone, gstNumber, outstandingAmount)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    stmt.run(customer.id, customer.createdAt, customer.name, customer.address, 
             customer.email, customer.contactPerson, customer.phone, 
             customer.gstNumber, customer.outstandingAmount);
    
    return customer;
  }

  async updateCustomer(id: string, updates: Partial<InsertCustomer>): Promise<Customer> {
    const customer = await this.getCustomer(id);
    if (!customer) throw new Error("Customer not found");
    
    const updated = { ...customer, ...updates };
    
    const stmt = this.db.prepare(`
      UPDATE customers 
      SET name = ?, address = ?, email = ?, contactPerson = ?, phone = ?, gstNumber = ?, outstandingAmount = ?
      WHERE id = ?
    `);
    
    stmt.run(updated.name, updated.address, updated.email, updated.contactPerson,
             updated.phone, updated.gstNumber, updated.outstandingAmount, id);
    
    return updated;
  }

  async deleteCustomer(id: string): Promise<void> {
    const stmt = this.db.prepare('DELETE FROM customers WHERE id = ?');
    stmt.run(id);
  }

  // Vendor operations
  async getVendors(): Promise<Vendor[]> {
    const stmt = this.db.prepare('SELECT * FROM vendors ORDER BY createdAt DESC');
    return stmt.all() as Vendor[];
  }

  async getVendor(id: string): Promise<Vendor | undefined> {
    const stmt = this.db.prepare('SELECT * FROM vendors WHERE id = ?');
    return stmt.get(id) as Vendor | undefined;
  }

  async createVendor(insertData: InsertVendor, customId?: string): Promise<Vendor> {
    const id = customId || randomUUID();
    const vendor: Vendor = {
      id,
      createdAt: new Date().toISOString(),
      name: insertData.name,
      address: insertData.address ?? null,
      email: insertData.email ?? null,
      contactPerson: insertData.contactPerson ?? null,
      phone: insertData.phone ?? null,
      gstNumber: insertData.gstNumber ?? null,
      outstandingAmount: insertData.outstandingAmount ?? null,
    };

    const stmt = this.db.prepare(`
      INSERT INTO vendors (id, createdAt, name, address, email, contactPerson, phone, gstNumber, outstandingAmount)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    stmt.run(vendor.id, vendor.createdAt, vendor.name, vendor.address, 
             vendor.email, vendor.contactPerson, vendor.phone, 
             vendor.gstNumber, vendor.outstandingAmount);
    
    return vendor;
  }

  async updateVendor(id: string, updates: Partial<InsertVendor>): Promise<Vendor> {
    const vendor = await this.getVendor(id);
    if (!vendor) throw new Error("Vendor not found");
    
    const updated = { ...vendor, ...updates };
    
    const stmt = this.db.prepare(`
      UPDATE vendors 
      SET name = ?, address = ?, email = ?, contactPerson = ?, phone = ?, gstNumber = ?, outstandingAmount = ?
      WHERE id = ?
    `);
    
    stmt.run(updated.name, updated.address, updated.email, updated.contactPerson,
             updated.phone, updated.gstNumber, updated.outstandingAmount, id);
    
    return updated;
  }

  async deleteVendor(id: string): Promise<void> {
    const stmt = this.db.prepare('DELETE FROM vendors WHERE id = ?');
    stmt.run(id);
  }

  // Product operations
  async getProducts(): Promise<Product[]> {
    const stmt = this.db.prepare('SELECT * FROM products ORDER BY createdAt DESC');
    return stmt.all() as Product[];
  }

  async getProduct(id: string): Promise<Product | undefined> {
    const stmt = this.db.prepare('SELECT * FROM products WHERE id = ?');
    return stmt.get(id) as Product | undefined;
  }

  async getProductsByCategory(category: string): Promise<Product[]> {
    const stmt = this.db.prepare('SELECT * FROM products WHERE category = ? ORDER BY name');
    return stmt.all(category) as Product[];
  }

  async createProduct(insertData: InsertProduct, customId?: string): Promise<Product> {
    const id = customId || randomUUID();
    const product: Product = {
      id,
      createdAt: new Date().toISOString(),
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

    const stmt = this.db.prepare(`
      INSERT INTO products (id, createdAt, name, category, unit, color, quality, rate, gstRate, stock, minStock)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    stmt.run(product.id, product.createdAt, product.name, product.category, product.unit,
             product.color, product.quality, product.rate, product.gstRate, product.stock, product.minStock);
    
    return product;
  }

  async updateProduct(id: string, updates: Partial<InsertProduct>): Promise<Product> {
    const product = await this.getProduct(id);
    if (!product) throw new Error("Product not found");
    
    const updated = { ...product, ...updates };
    
    const stmt = this.db.prepare(`
      UPDATE products 
      SET name = ?, category = ?, unit = ?, color = ?, quality = ?, rate = ?, gstRate = ?, stock = ?, minStock = ?
      WHERE id = ?
    `);
    
    stmt.run(updated.name, updated.category, updated.unit, updated.color, updated.quality,
             updated.rate, updated.gstRate, updated.stock, updated.minStock, id);
    
    return updated;
  }

  async deleteProduct(id: string): Promise<void> {
    const stmt = this.db.prepare('DELETE FROM products WHERE id = ?');
    stmt.run(id);
  }

  async updateProductStock(id: string, quantity: number): Promise<void> {
    const stmt = this.db.prepare('UPDATE products SET stock = stock + ? WHERE id = ?');
    stmt.run(quantity, id);
  }

  // Sales Invoice operations
  async getSalesInvoices(): Promise<SalesInvoice[]> {
    const stmt = this.db.prepare('SELECT * FROM salesInvoices ORDER BY invoiceDate DESC');
    return stmt.all() as SalesInvoice[];
  }

  async getSalesInvoice(id: string): Promise<SalesInvoice | undefined> {
    const stmt = this.db.prepare('SELECT * FROM salesInvoices WHERE id = ?');
    return stmt.get(id) as SalesInvoice | undefined;
  }

  /**
   * Compute next invoice number for a given year using pattern INV-YYYY-XXX
   */
  getNextInvoiceNumber(year: number): string {
    const prefix = `INV-${year}-`;
    const stmt = this.db.prepare('SELECT invoiceNumber FROM salesInvoices WHERE invoiceNumber LIKE ?');
    const rows = stmt.all(`${prefix}%`) as { invoiceNumber: string }[];
    let maxSeq = 0;
    for (const row of rows) {
      if (!row.invoiceNumber) continue;
      const parts = row.invoiceNumber.split('-');
      const seqStr = parts[parts.length - 1];
      const seq = parseInt(seqStr, 10);
      if (!Number.isNaN(seq) && seq > maxSeq) maxSeq = seq;
    }
    const nextSeq = (maxSeq + 1).toString().padStart(3, '0');
    return `${prefix}${nextSeq}`;
  }

  /**
   * Compute next chalan number for a given year using pattern CH-YYYY-XXX
   */
  getNextChalanNumber(year: number): string {
    const prefix = `CH-${year}-`;
    const stmt = this.db.prepare('SELECT chalanNumber FROM salesInvoices WHERE chalanNumber LIKE ?');
    const rows = stmt.all(`${prefix}%`) as { chalanNumber: string }[];
    let maxSeq = 0;
    for (const row of rows) {
      if (!row.chalanNumber) continue;
      const parts = row.chalanNumber.split('-');
      const seqStr = parts[parts.length - 1];
      const seq = parseInt(seqStr, 10);
      if (!Number.isNaN(seq) && seq > maxSeq) maxSeq = seq;
    }
    const nextSeq = (maxSeq + 1).toString().padStart(3, '0');
    return `${prefix}${nextSeq}`;
  }

  async getSalesInvoicesByCustomer(customerId: string): Promise<SalesInvoice[]> {
    const stmt = this.db.prepare('SELECT * FROM salesInvoices WHERE customerId = ? ORDER BY invoiceDate DESC');
    return stmt.all(customerId) as SalesInvoice[];
  }

  async createSalesInvoice(insertData: InsertSalesInvoice, customId?: string): Promise<SalesInvoice> {
    const id = customId || randomUUID();
    
    // Ensure numeric values are properly converted
    const subtotal = typeof insertData.subtotal === 'string' ? parseFloat(insertData.subtotal) : insertData.subtotal;
    const gstAmount = insertData.gstAmount ? (typeof insertData.gstAmount === 'string' ? parseFloat(insertData.gstAmount) : insertData.gstAmount) : null;
    const totalAmount = typeof insertData.totalAmount === 'string' ? parseFloat(insertData.totalAmount) : insertData.totalAmount;
    const paidAmount = insertData.paidAmount ? (typeof insertData.paidAmount === 'string' ? parseFloat(insertData.paidAmount) : insertData.paidAmount) : null;
    const outstandingAmount = typeof insertData.outstandingAmount === 'string' ? parseFloat(insertData.outstandingAmount) : insertData.outstandingAmount;
    
    const invoice: SalesInvoice = {
      id,
      createdAt: new Date().toISOString(),
      invoiceNumber: insertData.invoiceNumber,
      chalanNumber: insertData.chalanNumber ?? null,
      customerId: insertData.customerId,
      invoiceDate: insertData.invoiceDate,
      subtotal,
      gstAmount,
      totalAmount,
      paidAmount,
      outstandingAmount,
      status: insertData.status ?? "pending",
      notes: insertData.notes ?? null,
    };

    const stmt = this.db.prepare(`
      INSERT INTO salesInvoices (id, createdAt, invoiceNumber, chalanNumber, customerId, invoiceDate, 
                                subtotal, gstAmount, totalAmount, paidAmount, outstandingAmount, status, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    try {
      const values = [
        invoice.id, 
        invoice.createdAt, 
        invoice.invoiceNumber, 
        invoice.chalanNumber,
        invoice.customerId, 
        safeValue(invoice.invoiceDate), 
        safeValue(invoice.subtotal), 
        safeValue(invoice.gstAmount),
        safeValue(invoice.totalAmount), 
        safeValue(invoice.paidAmount), 
        safeValue(invoice.outstandingAmount), 
        invoice.status, 
        invoice.notes
      ];
      
      console.log("Inserting sales invoice with values:", values);
      console.log("Value types:", values.map(v => ({ value: v, type: typeof v })));
      stmt.run(...values);
    } catch (dbError: any) {
      console.error("Database error inserting sales invoice:", dbError);
      console.error("Values that caused error:", {
        id: invoice.id,
        subtotal: invoice.subtotal,
        gstAmount: invoice.gstAmount,
        totalAmount: invoice.totalAmount,
        paidAmount: invoice.paidAmount,
        outstandingAmount: invoice.outstandingAmount
      });
      throw new Error(`Database error: ${dbError.message}`);
    }
    
    return invoice;
  }

  async updateSalesInvoice(id: string, updates: Partial<InsertSalesInvoice>): Promise<SalesInvoice> {
    const invoice = await this.getSalesInvoice(id);
    if (!invoice) throw new Error("Sales invoice not found");
    
    // Ensure numeric values are properly converted
    const processedUpdates = { ...updates };
    if (processedUpdates.subtotal !== undefined) {
      processedUpdates.subtotal = typeof processedUpdates.subtotal === 'string' ? parseFloat(processedUpdates.subtotal) : processedUpdates.subtotal;
    }
    if (processedUpdates.gstAmount !== undefined) {
      processedUpdates.gstAmount = processedUpdates.gstAmount ? (typeof processedUpdates.gstAmount === 'string' ? parseFloat(processedUpdates.gstAmount) : processedUpdates.gstAmount) : null;
    }
    if (processedUpdates.totalAmount !== undefined) {
      processedUpdates.totalAmount = typeof processedUpdates.totalAmount === 'string' ? parseFloat(processedUpdates.totalAmount) : processedUpdates.totalAmount;
    }
    if (processedUpdates.paidAmount !== undefined) {
      processedUpdates.paidAmount = processedUpdates.paidAmount ? (typeof processedUpdates.paidAmount === 'string' ? parseFloat(processedUpdates.paidAmount) : processedUpdates.paidAmount) : null;
    }
    if (processedUpdates.outstandingAmount !== undefined) {
      processedUpdates.outstandingAmount = typeof processedUpdates.outstandingAmount === 'string' ? parseFloat(processedUpdates.outstandingAmount) : processedUpdates.outstandingAmount;
    }
    
    const updated = { ...invoice, ...processedUpdates };
    
    const stmt = this.db.prepare(`
      UPDATE salesInvoices 
      SET invoiceNumber = ?, chalanNumber = ?, customerId = ?, invoiceDate = ?, subtotal = ?, 
          gstAmount = ?, totalAmount = ?, paidAmount = ?, outstandingAmount = ?, status = ?, notes = ?
      WHERE id = ?
    `);
    
    try {
      const values = [
        updated.invoiceNumber, 
        updated.chalanNumber, 
        updated.customerId, 
        updated.invoiceDate,
        safeValue(updated.subtotal), 
        safeValue(updated.gstAmount), 
        safeValue(updated.totalAmount), 
        safeValue(updated.paidAmount),
        safeValue(updated.outstandingAmount), 
        updated.status, 
        updated.notes, 
        id
      ];
      
      console.log("Updating sales invoice with values:", values);
      stmt.run(...values);
    } catch (dbError: any) {
      console.error("Database error updating sales invoice:", dbError);
      throw new Error(`Database error: ${dbError.message}`);
    }
    
    return updated;
  }

  async deleteSalesInvoice(id: string): Promise<void> {
    const stmt = this.db.prepare('DELETE FROM salesInvoices WHERE id = ?');
    stmt.run(id);
  }

  // Sales Invoice Items
  async getSalesInvoiceItems(invoiceId: string): Promise<SalesInvoiceItem[]> {
    const stmt = this.db.prepare('SELECT * FROM salesInvoiceItems WHERE invoiceId = ?');
    return stmt.all(invoiceId) as SalesInvoiceItem[];
  }

  async createSalesInvoiceItem(insertItem: InsertSalesInvoiceItem, customId?: string): Promise<SalesInvoiceItem> {
    const id = customId || randomUUID();
    
    // Ensure numeric values are properly converted
    const quantity = typeof insertItem.quantity === 'string' ? parseFloat(insertItem.quantity) : insertItem.quantity;
    const rate = typeof insertItem.rate === 'string' ? parseFloat(insertItem.rate) : insertItem.rate;
    const gstRate = insertItem.gstRate ? (typeof insertItem.gstRate === 'string' ? parseFloat(insertItem.gstRate) : insertItem.gstRate) : null;
    const gstAmount = insertItem.gstAmount ? (typeof insertItem.gstAmount === 'string' ? parseFloat(insertItem.gstAmount) : insertItem.gstAmount) : null;
    const totalAmount = typeof insertItem.totalAmount === 'string' ? parseFloat(insertItem.totalAmount) : insertItem.totalAmount;
    
    const item: SalesInvoiceItem = { 
      ...insertItem, 
      id,
      quantity,
      rate,
      gstRate,
      gstAmount,
      totalAmount,
    };

    const stmt = this.db.prepare(`
      INSERT INTO salesInvoiceItems (id, invoiceId, productId, quantity, rate, amount, gstRate, gstAmount, totalAmount)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    try {
      const values = [
        item.id, 
        item.invoiceId, 
        item.productId, 
        safeValue(item.quantity), 
        safeValue(item.rate),
        safeValue(item.amount || item.totalAmount), // Use amount if provided, fallback to totalAmount
        safeValue(item.gstRate), 
        safeValue(item.gstAmount), 
        safeValue(item.totalAmount)
      ];
      
      console.log("Inserting sales invoice item with values:", values);
      stmt.run(...values);
    } catch (dbError: any) {
      console.error("Database error inserting sales invoice item:", dbError);
      console.error("Values that caused error:", {
        id: item.id,
        quantity: item.quantity,
        rate: item.rate,
        amount: item.amount,
        gstRate: item.gstRate,
        gstAmount: item.gstAmount,
        totalAmount: item.totalAmount
      });
      throw new Error(`Database error: ${dbError.message}`);
    }
    
    return item;
  }

  async updateSalesInvoiceItem(id: string, updates: Partial<InsertSalesInvoiceItem>): Promise<SalesInvoiceItem> {
    // Ensure numeric values are properly converted
    const processedUpdates = { ...updates };
    if (processedUpdates.quantity !== undefined) {
      processedUpdates.quantity = typeof processedUpdates.quantity === 'string' ? parseFloat(processedUpdates.quantity) : processedUpdates.quantity;
    }
    if (processedUpdates.rate !== undefined) {
      processedUpdates.rate = typeof processedUpdates.rate === 'string' ? parseFloat(processedUpdates.rate) : processedUpdates.rate;
    }
    if (processedUpdates.gstRate !== undefined) {
      processedUpdates.gstRate = processedUpdates.gstRate ? (typeof processedUpdates.gstRate === 'string' ? parseFloat(processedUpdates.gstRate) : processedUpdates.gstRate) : null;
    }
    if (processedUpdates.gstAmount !== undefined) {
      processedUpdates.gstAmount = processedUpdates.gstAmount ? (typeof processedUpdates.gstAmount === 'string' ? parseFloat(processedUpdates.gstAmount) : processedUpdates.gstAmount) : null;
    }
    if (processedUpdates.totalAmount !== undefined) {
      processedUpdates.totalAmount = typeof processedUpdates.totalAmount === 'string' ? parseFloat(processedUpdates.totalAmount) : processedUpdates.totalAmount;
    }
    
    const stmt = this.db.prepare(`
      UPDATE salesInvoiceItems 
      SET invoiceId = ?, productId = ?, quantity = ?, rate = ?, amount = ?, gstRate = ?, gstAmount = ?, totalAmount = ?
      WHERE id = ?
    `);
    
    try {
      const values = [
        processedUpdates.invoiceId, 
        processedUpdates.productId, 
        safeValue(processedUpdates.quantity), 
        safeValue(processedUpdates.rate),
        safeValue(processedUpdates.amount || processedUpdates.totalAmount), // Use amount if provided, fallback to totalAmount
        safeValue(processedUpdates.gstRate), 
        safeValue(processedUpdates.gstAmount), 
        safeValue(processedUpdates.totalAmount), 
        id
      ];
      
      console.log("Updating sales invoice item with values:", values);
      stmt.run(...values);
    } catch (dbError: any) {
      console.error("Database error updating sales invoice item:", dbError);
      throw new Error(`Database error: ${dbError.message}`);
    }
    
    return { id, ...processedUpdates } as SalesInvoiceItem;
  }

  async deleteSalesInvoiceItem(id: string): Promise<void> {
    const stmt = this.db.prepare('DELETE FROM salesInvoiceItems WHERE id = ?');
    stmt.run(id);
  }

  // Purchase Entry operations
  async getPurchaseEntries(): Promise<PurchaseEntry[]> {
    const stmt = this.db.prepare('SELECT * FROM purchaseEntries ORDER BY purchaseDate DESC');
    return stmt.all() as PurchaseEntry[];
  }

  async getPurchaseEntry(id: string): Promise<PurchaseEntry | undefined> {
    const stmt = this.db.prepare('SELECT * FROM purchaseEntries WHERE id = ?');
    return stmt.get(id) as PurchaseEntry | undefined;
  }

  async getPurchaseEntriesByVendor(vendorId: string): Promise<PurchaseEntry[]> {
    const stmt = this.db.prepare('SELECT * FROM purchaseEntries WHERE vendorId = ? ORDER BY purchaseDate DESC');
    return stmt.all(vendorId) as PurchaseEntry[];
  }

  async createPurchaseEntry(insertData: InsertPurchaseEntry): Promise<PurchaseEntry> {
    const id = randomUUID();
    const entry: PurchaseEntry = {
      id,
      createdAt: new Date().toISOString(),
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

    const stmt = this.db.prepare(`
      INSERT INTO purchaseEntries (id, createdAt, purchaseNumber, vendorId, purchaseDate, 
                                 subtotal, gstAmount, totalAmount, paidAmount, outstandingAmount, status, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    stmt.run(entry.id, entry.createdAt, entry.purchaseNumber, entry.vendorId,
             entry.purchaseDate, entry.subtotal, entry.gstAmount, entry.totalAmount,
             entry.paidAmount, entry.outstandingAmount, entry.status, entry.notes);
    
    return entry;
  }

  async updatePurchaseEntry(id: string, updates: Partial<InsertPurchaseEntry>): Promise<PurchaseEntry> {
    const entry = await this.getPurchaseEntry(id);
    if (!entry) throw new Error("Purchase entry not found");
    
    const updated = { ...entry, ...updates };
    
    const stmt = this.db.prepare(`
      UPDATE purchaseEntries 
      SET purchaseNumber = ?, vendorId = ?, purchaseDate = ?, subtotal = ?, 
          gstAmount = ?, totalAmount = ?, paidAmount = ?, outstandingAmount = ?, status = ?, notes = ?
      WHERE id = ?
    `);
    
    stmt.run(updated.purchaseNumber, updated.vendorId, updated.purchaseDate,
             updated.subtotal, updated.gstAmount, updated.totalAmount, updated.paidAmount,
             updated.outstandingAmount, updated.status, updated.notes, id);
    
    return updated;
  }

  async deletePurchaseEntry(id: string): Promise<void> {
    const stmt = this.db.prepare('DELETE FROM purchaseEntries WHERE id = ?');
    stmt.run(id);
  }

  // Purchase Entry Items
  async getPurchaseEntryItems(entryId: string): Promise<PurchaseEntryItem[]> {
    const stmt = this.db.prepare('SELECT * FROM purchaseEntryItems WHERE purchaseId = ?');
    return stmt.all(entryId) as PurchaseEntryItem[];
  }

  async createPurchaseEntryItem(insertItem: InsertPurchaseEntryItem): Promise<PurchaseEntryItem> {
    const id = randomUUID();
    const item: PurchaseEntryItem = { 
      ...insertItem, 
      id,
      gstRate: insertItem.gstRate ?? null,
      gstAmount: insertItem.gstAmount ?? null,
    };

    const stmt = this.db.prepare(`
      INSERT INTO purchaseEntryItems (id, purchaseId, productId, quantity, rate, gstRate, gstAmount, totalAmount)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    stmt.run(item.id, item.purchaseId, item.productId, item.quantity, item.rate,
             item.gstRate, item.gstAmount, item.totalAmount);
    
    return item;
  }

  async updatePurchaseEntryItem(id: string, updates: Partial<InsertPurchaseEntryItem>): Promise<PurchaseEntryItem> {
    const stmt = this.db.prepare(`
      UPDATE purchaseEntryItems 
      SET purchaseId = ?, productId = ?, quantity = ?, rate = ?, gstRate = ?, gstAmount = ?, totalAmount = ?
      WHERE id = ?
    `);
    
    stmt.run(updates.purchaseId, updates.productId, updates.quantity, updates.rate,
             updates.gstRate, updates.gstAmount, updates.totalAmount, id);
    
    return { id, ...updates } as PurchaseEntryItem;
  }

  async deletePurchaseEntryItem(id: string): Promise<void> {
    const stmt = this.db.prepare('DELETE FROM purchaseEntryItems WHERE id = ?');
    stmt.run(id);
  }

  // Bank/Cash Transaction operations
  async getBankCashTransactions(): Promise<BankCashTransaction[]> {
    const stmt = this.db.prepare('SELECT * FROM bankCashTransactions ORDER BY transactionDate DESC');
    return stmt.all() as BankCashTransaction[];
  }

  async getBankCashTransaction(id: string): Promise<BankCashTransaction | undefined> {
    const stmt = this.db.prepare('SELECT * FROM bankCashTransactions WHERE id = ?');
    return stmt.get(id) as BankCashTransaction | undefined;
  }

  async createBankCashTransaction(insertData: InsertBankCashTransaction): Promise<BankCashTransaction> {
    const id = randomUUID();
    const transaction: BankCashTransaction = {
      id,
      createdAt: new Date().toISOString(),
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

    const stmt = this.db.prepare(`
      INSERT INTO bankCashTransactions (id, createdAt, amount, transactionType, accountType, accountName, 
                                      partyId, partyType, referenceNumber, transactionDate, description)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    stmt.run(transaction.id, transaction.createdAt, transaction.amount, transaction.transactionType,
             transaction.accountType, transaction.accountName, transaction.partyId, transaction.partyType,
             transaction.referenceNumber, transaction.transactionDate, transaction.description);
    
    return transaction;
  }

  async updateBankCashTransaction(id: string, updates: Partial<InsertBankCashTransaction>): Promise<BankCashTransaction> {
    const transaction = await this.getBankCashTransaction(id);
    if (!transaction) throw new Error("Transaction not found");
    
    const updated = { ...transaction, ...updates };
    
    const stmt = this.db.prepare(`
      UPDATE bankCashTransactions 
      SET amount = ?, transactionType = ?, accountType = ?, accountName = ?, partyId = ?, 
          partyType = ?, referenceNumber = ?, transactionDate = ?, description = ?
      WHERE id = ?
    `);
    
    stmt.run(updated.amount, updated.transactionType, updated.accountType, updated.accountName,
             updated.partyId, updated.partyType, updated.referenceNumber, updated.transactionDate,
             updated.description, id);
    
    return updated;
  }

  async deleteBankCashTransaction(id: string): Promise<void> {
    const stmt = this.db.prepare('DELETE FROM bankCashTransactions WHERE id = ?');
    stmt.run(id);
  }

  // GP Entry operations
  async getGpEntries(): Promise<GpEntry[]> {
    const stmt = this.db.prepare('SELECT * FROM gpEntries ORDER BY gpDate DESC');
    return stmt.all() as GpEntry[];
  }

  async getGpEntry(id: string): Promise<GpEntry | undefined> {
    const stmt = this.db.prepare('SELECT * FROM gpEntries WHERE id = ?');
    return stmt.get(id) as GpEntry | undefined;
  }

  async createGpEntry(insertData: InsertGpEntry): Promise<GpEntry> {
    const id = randomUUID();
    const entry: GpEntry = {
      id,
      createdAt: new Date().toISOString(),
      customerId: insertData.customerId,
      totalAmount: insertData.totalAmount,
      gpNumber: insertData.gpNumber,
      gpDate: insertData.gpDate,
      totalQuantity: insertData.totalQuantity,
      status: insertData.status ?? "pending",
      notes: insertData.notes ?? null,
    };

    const stmt = this.db.prepare(`
      INSERT INTO gpEntries (id, createdAt, customerId, totalAmount, gpNumber, gpDate, totalQuantity, status, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    stmt.run(entry.id, entry.createdAt, entry.customerId, entry.totalAmount,
             entry.gpNumber, entry.gpDate, entry.totalQuantity, entry.status, entry.notes);
    
    return entry;
  }

  async updateGpEntry(id: string, updates: Partial<InsertGpEntry>): Promise<GpEntry> {
    const entry = await this.getGpEntry(id);
    if (!entry) throw new Error("GP entry not found");
    
    const updated = { ...entry, ...updates };
    
    const stmt = this.db.prepare(`
      UPDATE gpEntries 
      SET customerId = ?, totalAmount = ?, gpNumber = ?, gpDate = ?, totalQuantity = ?, status = ?, notes = ?
      WHERE id = ?
    `);
    
    stmt.run(updated.customerId, updated.totalAmount, updated.gpNumber,
             updated.gpDate, updated.totalQuantity, updated.status, updated.notes, id);
    
    return updated;
  }

  async deleteGpEntry(id: string): Promise<void> {
    const stmt = this.db.prepare('DELETE FROM gpEntries WHERE id = ?');
    stmt.run(id);
  }

  // GP Entry Items
  async getGpEntryItems(entryId: string): Promise<GpEntryItem[]> {
    const stmt = this.db.prepare('SELECT * FROM gpEntryItems WHERE gpId = ?');
    return stmt.all(entryId) as GpEntryItem[];
  }

  async createGpEntryItem(insertItem: InsertGpEntryItem): Promise<GpEntryItem> {
    const id = randomUUID();
    const item: GpEntryItem = { ...insertItem, id };

    const stmt = this.db.prepare(`
      INSERT INTO gpEntryItems (id, gpId, productId, quantity, rate, totalAmount)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    
    stmt.run(item.id, item.gpId, item.productId, item.quantity, item.rate, item.totalAmount);
    
    return item;
  }

  async updateGpEntryItem(id: string, updates: Partial<InsertGpEntryItem>): Promise<GpEntryItem> {
    const stmt = this.db.prepare(`
      UPDATE gpEntryItems 
      SET gpId = ?, productId = ?, quantity = ?, rate = ?, totalAmount = ?
      WHERE id = ?
    `);
    
    stmt.run(updates.gpId, updates.productId, updates.quantity, updates.rate, updates.totalAmount, id);
    
    return { id, ...updates } as GpEntryItem;
  }

  async deleteGpEntryItem(id: string): Promise<void> {
    const stmt = this.db.prepare('DELETE FROM gpEntryItems WHERE id = ?');
    stmt.run(id);
  }

  // Database management methods
  async backupDatabase(backupPath: string): Promise<void> {
    // Simple file copy backup
    const { copyFile } = await import('fs/promises');
    await copyFile(this.dbPath, backupPath);
    console.log(`Database backed up to: ${backupPath}`);
  }

  async getDatabaseInfo(): Promise<{ path: string; size: number; tables: string[] }> {
    const stats = await fs.stat(this.dbPath);
    const tables = this.db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all() as { name: string }[];
    
    return {
      path: this.dbPath,
      size: stats.size,
      tables: tables.map(t => t.name)
    };
  }

  close(): void {
    this.db.close();
  }
}

export const sqliteStorage = new SQLiteStorage();
