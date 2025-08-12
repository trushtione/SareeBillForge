import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const customers = pgTable("customers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  contactPerson: text("contact_person"),
  phone: text("phone"),
  email: text("email"),
  address: text("address"),
  gstNumber: text("gst_number"),
  outstandingAmount: decimal("outstanding_amount", { precision: 12, scale: 2 }).default("0.00"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const vendors = pgTable("vendors", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  contactPerson: text("contact_person"),
  phone: text("phone"),
  email: text("email"),
  address: text("address"),
  gstNumber: text("gst_number"),
  outstandingAmount: decimal("outstanding_amount", { precision: 12, scale: 2 }).default("0.00"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const products = pgTable("products", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  category: text("category").notNull(), // yarn, gray_fabric, beam, saree
  color: text("color"),
  quality: text("quality"),
  unit: text("unit").notNull(), // kg, piece, meter
  rate: decimal("rate", { precision: 10, scale: 2 }),
  gstRate: decimal("gst_rate", { precision: 5, scale: 2 }).default("0.00"),
  stock: decimal("stock", { precision: 10, scale: 3 }).default("0.000"),
  minStock: decimal("min_stock", { precision: 10, scale: 3 }).default("0.000"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const salesInvoices = pgTable("sales_invoices", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  invoiceNumber: text("invoice_number").notNull().unique(),
  chalanNumber: text("chalan_number"),
  customerId: varchar("customer_id").references(() => customers.id).notNull(),
  invoiceDate: timestamp("invoice_date").notNull(),
  subtotal: decimal("subtotal", { precision: 12, scale: 2 }).notNull(),
  gstAmount: decimal("gst_amount", { precision: 12, scale: 2 }).default("0.00"),
  totalAmount: decimal("total_amount", { precision: 12, scale: 2 }).notNull(),
  paidAmount: decimal("paid_amount", { precision: 12, scale: 2 }).default("0.00"),
  outstandingAmount: decimal("outstanding_amount", { precision: 12, scale: 2 }).notNull(),
  status: text("status").notNull().default("pending"), // pending, paid, partial
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const salesInvoiceItems = pgTable("sales_invoice_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  invoiceId: varchar("invoice_id").references(() => salesInvoices.id).notNull(),
  productId: varchar("product_id").references(() => products.id).notNull(),
  quantity: decimal("quantity", { precision: 10, scale: 3 }).notNull(),
  rate: decimal("rate", { precision: 10, scale: 2 }).notNull(),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  gstRate: decimal("gst_rate", { precision: 5, scale: 2 }).default("0.00"),
  gstAmount: decimal("gst_amount", { precision: 12, scale: 2 }).default("0.00"),
  totalAmount: decimal("total_amount", { precision: 12, scale: 2 }).notNull(),
});

export const purchaseEntries = pgTable("purchase_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  purchaseNumber: text("purchase_number").notNull().unique(),
  vendorId: varchar("vendor_id").references(() => vendors.id).notNull(),
  purchaseDate: timestamp("purchase_date").notNull(),
  subtotal: decimal("subtotal", { precision: 12, scale: 2 }).notNull(),
  gstAmount: decimal("gst_amount", { precision: 12, scale: 2 }).default("0.00"),
  totalAmount: decimal("total_amount", { precision: 12, scale: 2 }).notNull(),
  paidAmount: decimal("paid_amount", { precision: 12, scale: 2 }).default("0.00"),
  outstandingAmount: decimal("outstanding_amount", { precision: 12, scale: 2 }).notNull(),
  status: text("status").notNull().default("pending"), // pending, paid, partial
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const purchaseEntryItems = pgTable("purchase_entry_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  purchaseId: varchar("purchase_id").references(() => purchaseEntries.id).notNull(),
  productId: varchar("product_id").references(() => products.id).notNull(),
  quantity: decimal("quantity", { precision: 10, scale: 3 }).notNull(),
  rate: decimal("rate", { precision: 10, scale: 2 }).notNull(),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  gstRate: decimal("gst_rate", { precision: 5, scale: 2 }).default("0.00"),
  gstAmount: decimal("gst_amount", { precision: 12, scale: 2 }).default("0.00"),
  totalAmount: decimal("total_amount", { precision: 12, scale: 2 }).notNull(),
});

export const bankCashTransactions = pgTable("bank_cash_transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  transactionType: text("transaction_type").notNull(), // receipt, payment
  accountType: text("account_type").notNull(), // bank, cash
  accountName: text("account_name"),
  partyId: varchar("party_id"), // customer_id or vendor_id
  partyType: text("party_type"), // customer, vendor
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  description: text("description"),
  referenceNumber: text("reference_number"),
  transactionDate: timestamp("transaction_date").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const gpEntries = pgTable("gp_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  gpNumber: text("gp_number").notNull().unique(),
  customerId: varchar("customer_id").references(() => customers.id).notNull(),
  gpDate: timestamp("gp_date").notNull(),
  totalQuantity: decimal("total_quantity", { precision: 10, scale: 3 }).notNull(),
  totalAmount: decimal("total_amount", { precision: 12, scale: 2 }).notNull(),
  status: text("status").notNull().default("pending"), // pending, completed
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const gpEntryItems = pgTable("gp_entry_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  gpId: varchar("gp_id").references(() => gpEntries.id).notNull(),
  productId: varchar("product_id").references(() => products.id).notNull(),
  quantity: decimal("quantity", { precision: 10, scale: 3 }).notNull(),
  rate: decimal("rate", { precision: 10, scale: 2 }).notNull(),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
});

// Insert schemas
export const insertCustomerSchema = createInsertSchema(customers).omit({ id: true, createdAt: true });
export const insertVendorSchema = createInsertSchema(vendors).omit({ id: true, createdAt: true });
export const insertProductSchema = createInsertSchema(products).omit({ id: true, createdAt: true });
export const insertSalesInvoiceSchema = createInsertSchema(salesInvoices).omit({ id: true, createdAt: true });
export const insertSalesInvoiceItemSchema = createInsertSchema(salesInvoiceItems).omit({ id: true });
export const insertPurchaseEntrySchema = createInsertSchema(purchaseEntries).omit({ id: true, createdAt: true });
export const insertPurchaseEntryItemSchema = createInsertSchema(purchaseEntryItems).omit({ id: true });
export const insertBankCashTransactionSchema = createInsertSchema(bankCashTransactions).omit({ id: true, createdAt: true });
export const insertGpEntrySchema = createInsertSchema(gpEntries).omit({ id: true, createdAt: true });
export const insertGpEntryItemSchema = createInsertSchema(gpEntryItems).omit({ id: true });

// Types
export type InsertCustomer = z.infer<typeof insertCustomerSchema>;
export type Customer = typeof customers.$inferSelect;
export type InsertVendor = z.infer<typeof insertVendorSchema>;
export type Vendor = typeof vendors.$inferSelect;
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof products.$inferSelect;
export type InsertSalesInvoice = z.infer<typeof insertSalesInvoiceSchema>;
export type SalesInvoice = typeof salesInvoices.$inferSelect;
export type InsertSalesInvoiceItem = z.infer<typeof insertSalesInvoiceItemSchema>;
export type SalesInvoiceItem = typeof salesInvoiceItems.$inferSelect;
export type InsertPurchaseEntry = z.infer<typeof insertPurchaseEntrySchema>;
export type PurchaseEntry = typeof purchaseEntries.$inferSelect;
export type InsertPurchaseEntryItem = z.infer<typeof insertPurchaseEntryItemSchema>;
export type PurchaseEntryItem = typeof purchaseEntryItems.$inferSelect;
export type InsertBankCashTransaction = z.infer<typeof insertBankCashTransactionSchema>;
export type BankCashTransaction = typeof bankCashTransactions.$inferSelect;
export type InsertGpEntry = z.infer<typeof insertGpEntrySchema>;
export type GpEntry = typeof gpEntries.$inferSelect;
export type InsertGpEntryItem = z.infer<typeof insertGpEntryItemSchema>;
export type GpEntryItem = typeof gpEntryItems.$inferSelect;
