import { sqliteStorage } from './sqlite-storage';
import { promises as fs } from 'fs';
import path from 'path';
import os from 'os';

async function backupDatabase() {
  try {
    // Create backup directory
    const platform = process.platform;
    let backupDir: string;

    if (platform === 'win32') {
      backupDir = path.join('C:', 'CompanyData', 'BillingApp', 'Backups');
    } else if (platform === 'darwin') {
      backupDir = path.join(os.homedir(), 'CompanyData', 'BillingApp', 'Backups');
    } else {
      backupDir = path.join(os.homedir(), 'CompanyData', 'BillingApp', 'Backups');
    }

    // Ensure backup directory exists
    await fs.mkdir(backupDir, { recursive: true });

    // Create backup filename with timestamp
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupFilename = `saree-billing-backup-${timestamp}.db`;
    const backupPath = path.join(backupDir, backupFilename);

    // Perform backup
    await sqliteStorage.backupDatabase(backupPath);

    console.log('✅ Database backup completed successfully!');
    console.log(`📁 Backup location: ${backupPath}`);
    
    // Get backup file size
    const stats = await fs.stat(backupPath);
    const sizeKB = (stats.size / 1024).toFixed(2);
    console.log(`📊 Backup size: ${sizeKB} KB`);

    // List all backups
    const files = await fs.readdir(backupDir);
    const backupFiles = files.filter(f => f.endsWith('.db')).sort().reverse();
    
    console.log('\n📋 Available backups:');
    backupFiles.slice(0, 5).forEach(file => {
      console.log(`   ${file}`);
    });

    if (backupFiles.length > 5) {
      console.log(`   ... and ${backupFiles.length - 5} more`);
    }

  } catch (error) {
    console.error('❌ Backup failed:', error);
  } finally {
    sqliteStorage.close();
  }
}

// Run backup if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  backupDatabase();
}

export { backupDatabase };
