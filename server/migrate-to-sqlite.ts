import { sqliteStorage } from './sqlite-storage';
import { promises as fs } from 'fs';
import path from 'path';

async function migrateData() {
  console.log('Starting migration from JSON to SQLite...');
  
  try {
    const dataDir = path.join(process.cwd(), 'data');
    
    // Migrate customers
    console.log('Migrating customers...');
    const customersPath = path.join(dataDir, 'customers.json');
    if (await fileExists(customersPath)) {
      const customersData = await fs.readFile(customersPath, 'utf-8');
      const customers = JSON.parse(customersData);
      
      for (const customer of customers) {
        await sqliteStorage.createCustomer({
          name: customer.name,
          address: customer.address,
          email: customer.email,
          contactPerson: customer.contactPerson,
          phone: customer.phone,
          gstNumber: customer.gstNumber,
          outstandingAmount: customer.outstandingAmount,
        }, customer.id);
      }
      console.log(`Migrated ${customers.length} customers`);
    }

    // Migrate vendors
    console.log('Migrating vendors...');
    const vendorsPath = path.join(dataDir, 'vendors.json');
    if (await fileExists(vendorsPath)) {
      const vendorsData = await fs.readFile(vendorsPath, 'utf-8');
      const vendors = JSON.parse(vendorsData);
      
      for (const vendor of vendors) {
        await sqliteStorage.createVendor({
          name: vendor.name,
          address: vendor.address,
          email: vendor.email,
          contactPerson: vendor.contactPerson,
          phone: vendor.phone,
          gstNumber: vendor.gstNumber,
          outstandingAmount: vendor.outstandingAmount,
        });
      }
      console.log(`Migrated ${vendors.length} vendors`);
    }

    // Migrate products
    console.log('Migrating products...');
    const productsPath = path.join(dataDir, 'products.json');
    if (await fileExists(productsPath)) {
      const productsData = await fs.readFile(productsPath, 'utf-8');
      const products = JSON.parse(productsData);
      
      for (const product of products) {
        await sqliteStorage.createProduct({
          name: product.name,
          category: product.category,
          unit: product.unit,
          color: product.color,
          quality: product.quality,
          rate: product.rate,
          gstRate: product.gstRate,
          stock: product.stock,
          minStock: product.minStock,
        }, product.id);
      }
      console.log(`Migrated ${products.length} products`);
    }

    // Migrate sales invoices
    console.log('Migrating sales invoices...');
    const invoicesPath = path.join(dataDir, 'salesInvoices.json');
    if (await fileExists(invoicesPath)) {
      const invoicesData = await fs.readFile(invoicesPath, 'utf-8');
      const invoices = JSON.parse(invoicesData);
      
      for (const invoice of invoices) {
        await sqliteStorage.createSalesInvoice({
          invoiceNumber: invoice.invoiceNumber,
          chalanNumber: invoice.chalanNumber,
          customerId: invoice.customerId,
          invoiceDate: invoice.invoiceDate,
          subtotal: invoice.subtotal,
          gstAmount: invoice.gstAmount,
          totalAmount: invoice.totalAmount,
          paidAmount: invoice.paidAmount,
          outstandingAmount: invoice.outstandingAmount,
          status: invoice.status,
          notes: invoice.notes,
        }, invoice.id);
      }
      console.log(`Migrated ${invoices.length} sales invoices`);
    }

    // Migrate sales invoice items
    console.log('Migrating sales invoice items...');
    const invoiceItemsPath = path.join(dataDir, 'salesInvoiceItems.json');
    if (await fileExists(invoiceItemsPath)) {
      const itemsData = await fs.readFile(invoiceItemsPath, 'utf-8');
      const items = JSON.parse(itemsData);
      
      for (const item of items) {
        await sqliteStorage.createSalesInvoiceItem({
          invoiceId: item.invoiceId,
          productId: item.productId,
          quantity: item.quantity,
          rate: item.rate,
          gstRate: item.gstRate,
          gstAmount: item.gstAmount,
          totalAmount: item.totalAmount,
        }, item.id);
      }
      console.log(`Migrated ${items.length} sales invoice items`);
    }

    // Migrate purchase entries
    console.log('Migrating purchase entries...');
    const purchasesPath = path.join(dataDir, 'purchaseEntries.json');
    if (await fileExists(purchasesPath)) {
      const purchasesData = await fs.readFile(purchasesPath, 'utf-8');
      const purchases = JSON.parse(purchasesData);
      
      for (const purchase of purchases) {
        await sqliteStorage.createPurchaseEntry({
          purchaseNumber: purchase.purchaseNumber,
          vendorId: purchase.vendorId,
          purchaseDate: purchase.purchaseDate,
          subtotal: purchase.subtotal,
          gstAmount: purchase.gstAmount,
          totalAmount: purchase.totalAmount,
          paidAmount: purchase.paidAmount,
          outstandingAmount: purchase.outstandingAmount,
          status: purchase.status,
          notes: purchase.notes,
        });
      }
      console.log(`Migrated ${purchases.length} purchase entries`);
    }

    // Migrate purchase entry items
    console.log('Migrating purchase entry items...');
    const purchaseItemsPath = path.join(dataDir, 'purchaseEntryItems.json');
    if (await fileExists(purchaseItemsPath)) {
      const itemsData = await fs.readFile(purchaseItemsPath, 'utf-8');
      const items = JSON.parse(itemsData);
      
      for (const item of items) {
        await sqliteStorage.createPurchaseEntryItem({
          purchaseId: item.purchaseId,
          productId: item.productId,
          quantity: item.quantity,
          rate: item.rate,
          gstRate: item.gstRate,
          gstAmount: item.gstAmount,
          totalAmount: item.totalAmount,
        });
      }
      console.log(`Migrated ${items.length} purchase entry items`);
    }

    // Migrate bank cash transactions
    console.log('Migrating bank cash transactions...');
    const transactionsPath = path.join(dataDir, 'bankCashTransactions.json');
    if (await fileExists(transactionsPath)) {
      const transactionsData = await fs.readFile(transactionsPath, 'utf-8');
      const transactions = JSON.parse(transactionsData);
      
      for (const transaction of transactions) {
        await sqliteStorage.createBankCashTransaction({
          amount: transaction.amount,
          transactionType: transaction.transactionType,
          accountType: transaction.accountType,
          accountName: transaction.accountName,
          partyId: transaction.partyId,
          partyType: transaction.partyType,
          referenceNumber: transaction.referenceNumber,
          transactionDate: transaction.transactionDate,
          description: transaction.description,
        });
      }
      console.log(`Migrated ${transactions.length} bank cash transactions`);
    }

    // Migrate GP entries
    console.log('Migrating GP entries...');
    const gpEntriesPath = path.join(dataDir, 'gpEntries.json');
    if (await fileExists(gpEntriesPath)) {
      const entriesData = await fs.readFile(gpEntriesPath, 'utf-8');
      const entries = JSON.parse(entriesData);
      
      for (const entry of entries) {
        await sqliteStorage.createGpEntry({
          customerId: entry.customerId,
          totalAmount: entry.totalAmount,
          gpNumber: entry.gpNumber,
          gpDate: entry.gpDate,
          totalQuantity: entry.totalQuantity,
          status: entry.status,
          notes: entry.notes,
        });
      }
      console.log(`Migrated ${entries.length} GP entries`);
    }

    // Migrate GP entry items
    console.log('Migrating GP entry items...');
    const gpItemsPath = path.join(dataDir, 'gpEntryItems.json');
    if (await fileExists(gpItemsPath)) {
      const itemsData = await fs.readFile(gpItemsPath, 'utf-8');
      const items = JSON.parse(itemsData);
      
      for (const item of items) {
        await sqliteStorage.createGpEntryItem({
          gpId: item.gpId,
          productId: item.productId,
          quantity: item.quantity,
          rate: item.rate,
          totalAmount: item.totalAmount,
        });
      }
      console.log(`Migrated ${items.length} GP entry items`);
    }

    console.log('Migration completed successfully!');
    
    // Get database info
    const dbInfo = await sqliteStorage.getDatabaseInfo();
    console.log('Database location:', dbInfo.path);
    console.log('Database size:', (dbInfo.size / 1024).toFixed(2), 'KB');
    console.log('Tables created:', dbInfo.tables.join(', '));

  } catch (error) {
    console.error('Migration failed:', error);
  } finally {
    sqliteStorage.close();
  }
}

async function fileExists(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

// Run migration if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  migrateData();
}

export { migrateData };
