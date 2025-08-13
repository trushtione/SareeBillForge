import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import SalesInvoice from "@/pages/sales-invoice";
import SalesRegister from "@/pages/sales-register";
import SalesOutstanding from "@/pages/sales-outstanding";
import PurchaseEntry from "@/pages/purchase-entry";
import PurchaseRegister from "@/pages/purchase-register";
import PurchaseOutstanding from "@/pages/purchase-outstanding";
import YarnStock from "@/pages/yarn-stock";
import GrayStock from "@/pages/gray-stock";
import BeamStock from "@/pages/beam-stock";
import SareeStock from "@/pages/saree-stock";
import Customers from "@/pages/customers";
import Vendors from "@/pages/vendors";
import Products from "@/pages/products";
import LedgerReports from "@/pages/ledger-reports";
import BankCash from "@/pages/bank-cash";
import GpRegister from "@/pages/gp-register";
import TestPDF from "@/pages/test-pdf";
import Header from "@/components/layout/header";
import Sidebar from "@/components/layout/sidebar";

function Router() {
  return (
    <div className="flex h-screen bg-slate-50">
      <Sidebar />
      <div className="flex-1 overflow-y-auto">
        <Header />
        <main className="p-6">
          <Switch>
            <Route path="/" component={Dashboard} />
            <Route path="/sales-invoice" component={SalesInvoice} />
            <Route path="/sales-register" component={SalesRegister} />
            <Route path="/sales-outstanding" component={SalesOutstanding} />
            <Route path="/purchase-entry" component={PurchaseEntry} />
            <Route path="/purchase-register" component={PurchaseRegister} />
            <Route path="/purchase-outstanding" component={PurchaseOutstanding} />
            <Route path="/yarn-stock" component={YarnStock} />
            <Route path="/gray-stock" component={GrayStock} />
            <Route path="/beam-stock" component={BeamStock} />
            <Route path="/saree-stock" component={SareeStock} />
            <Route path="/customers" component={Customers} />
            <Route path="/vendors" component={Vendors} />
            <Route path="/products" component={Products} />
            <Route path="/ledger-reports" component={LedgerReports} />
            <Route path="/bank-cash" component={BankCash} />
            <Route path="/gp-register" component={GpRegister} />
            <Route path="/test-pdf" component={TestPDF} />
            <Route component={NotFound} />
          </Switch>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
