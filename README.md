# 🎯 SareeBillForge - Complete Saree Business Management System

A comprehensive, modern business management application designed specifically for saree manufacturing and trading businesses. Built with React, TypeScript, and SQLite for robust, local data management.

## ✨ Features

### 🏢 **Business Management**
- **Customer Management** - Complete customer database with contact details and outstanding amounts
- **Vendor Management** - Track suppliers and purchase history
- **Product Catalog** - Manage saree inventory with categories, colors, quality, and stock levels
- **Multi-Category Support** - Yarn, Gray Fabric, Beam, and Saree categories

### 📊 **Sales & Invoicing**
- **Auto-Generated Invoice Numbers** - Smart numbering system (INV-YYYY-XXX)
- **Auto-Generated Chalan Numbers** - Sequential chalan tracking (CH-YYYY-XXX)
- **Professional PDF Generation** - Download invoices directly as PDFs
- **GST Calculation** - Automatic GST computation and tax management
- **Sales Register** - Complete sales history and reporting

### 📦 **Purchase Management**
- **Purchase Entries** - Track all vendor purchases
- **Stock Management** - Automatic stock updates on sales/purchases
- **Low Stock Alerts** - Monitor inventory levels

### 💰 **Financial Tracking**
- **Bank & Cash Transactions** - Complete financial record keeping
- **Outstanding Amounts** - Track customer and vendor dues
- **GP Entries** - Gate Pass management for goods movement
- **Dashboard Analytics** - Real-time business insights

### 🗄️ **Data Management**
- **SQLite Database** - Fast, reliable local data storage
- **Data Migration Tools** - Easy import from existing systems
- **Backup & Restore** - Secure data backup capabilities
- **Cross-Platform** - Works on Windows, macOS, and Linux

## 🚀 Technology Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Backend**: Node.js + Express.js
- **Database**: SQLite with better-sqlite3
- **UI Components**: Shadcn/ui + Tailwind CSS
- **State Management**: TanStack Query (React Query)
- **PDF Generation**: jsPDF
- **Form Handling**: React Hook Form + Zod validation

## 📋 Prerequisites

- Node.js 18+ 
- npm or yarn package manager
- Git

## 🛠️ Installation & Setup

### 1. Clone the Repository
```bash
git clone https://github.com/trushtione/SareeBillForge.git
cd SareeBillForge
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Start Development Server
```bash
npm run dev
```

The application will be available at `http://localhost:5000`

## 📁 Project Structure

```
SareeBillForge/
├── client/                 # React frontend application
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Application pages
│   │   ├── hooks/         # Custom React hooks
│   │   └── lib/           # Utility libraries
├── server/                 # Express.js backend
│   ├── index.ts           # Server entry point
│   ├── routes.ts          # API route definitions
│   └── sqlite-storage.ts  # Database operations
├── shared/                 # Shared schemas and types
├── data/                   # SQLite database files
└── scripts/                # Database migration and backup tools
```

## 🔧 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run migrate` - Migrate data to SQLite
- `npm run backup` - Create database backup

## 🗄️ Database Setup

### Initial Setup
The application automatically creates a SQLite database on first run. The database is stored in:
- **Windows**: `C:\CompanyData\BillingApp\saree-billing.db`
- **macOS/Linux**: `~/CompanyData/BillingApp/saree-billing.db`

### Data Migration
If you have existing data in JSON format, use the migration script:
```bash
npm run migrate
```

### Backup Database
Create regular backups of your data:
```bash
npm run backup
```

## 🌟 Key Features in Detail

### Auto-Numbering System
- **Invoice Numbers**: Automatically generated in format `INV-YYYY-XXX`
- **Chalan Numbers**: Sequential numbering `CH-YYYY-XXX`
- **Smart Incrementation**: Based on existing records for each year

### Stock Management
- **Real-time Updates**: Stock levels update automatically on sales/purchases
- **Low Stock Alerts**: Visual indicators for products below minimum stock
- **Category-based Organization**: Separate management for different product types

### Financial Tracking
- **Outstanding Amounts**: Track customer and vendor dues
- **Transaction History**: Complete audit trail of all financial activities
- **GST Management**: Automatic tax calculations and reporting

## 🔒 Security Features

- **Local Data Storage**: All data remains on your local machine
- **No External Dependencies**: Works completely offline
- **Data Validation**: Comprehensive input validation using Zod schemas
- **Error Handling**: Robust error handling and user feedback

## 📱 User Interface

- **Modern Design**: Clean, professional interface using Tailwind CSS
- **Responsive Layout**: Works on desktop, tablet, and mobile devices
- **Intuitive Navigation**: Easy-to-use sidebar navigation
- **Real-time Updates**: Live data updates without page refresh

## 🚀 Deployment

### Development
```bash
npm run dev
```

### Production Build
```bash
npm run build
npm run start
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue on GitHub
- Contact: [Your Contact Information]

## 🔄 Version History

- **v1.0.0** - Initial release with core business management features
- **v1.1.0** - Added SQLite database and auto-numbering system
- **v1.2.0** - Enhanced UI components and PDF generation

---

**Built with ❤️ for the Saree Business Community**

*Transform your saree business with modern, efficient management tools.*
