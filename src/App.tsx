import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";

// Pages
import Dashboard from "@/pages/Dashboard";
import GeneralLedger from "@/pages/finance/GeneralLedger";
import JournalEntries from "@/pages/finance/JournalEntries";
import TrialBalance from "@/pages/finance/TrialBalance";
import PurchaseRequisitions from "@/pages/procurement/PurchaseRequisitions";
import PurchaseOrders from "@/pages/procurement/PurchaseOrders";
import Vendors from "@/pages/procurement/Vendors";
import Inventory from "@/pages/materials/Inventory";
import StockMovements from "@/pages/materials/StockMovements";
import MaterialMaster from "@/pages/materials/MaterialMaster";
import SalesOrders from "@/pages/sales/SalesOrders";
import Deliveries from "@/pages/sales/Deliveries";
import Billing from "@/pages/sales/Billing";
import Customers from "@/pages/sales/Customers";
import CostCenters from "@/pages/controlling/CostCenters";
import ProfitCenters from "@/pages/controlling/ProfitCenters";
import InternalOrders from "@/pages/controlling/InternalOrders";
import Employees from "@/pages/hcm/Employees";
import OrgChart from "@/pages/hcm/OrgChart";
import LeaveRequests from "@/pages/hcm/LeaveRequests";
import DataManagement from "@/pages/DataManagement";
import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Dashboard />} />
            {/* Finance */}
            <Route path="/finance/gl" element={<GeneralLedger />} />
            <Route path="/finance/journal" element={<JournalEntries />} />
            <Route path="/finance/trial-balance" element={<TrialBalance />} />
            {/* Procurement */}
            <Route path="/procurement/requisitions" element={<PurchaseRequisitions />} />
            <Route path="/procurement/orders" element={<PurchaseOrders />} />
            <Route path="/procurement/vendors" element={<Vendors />} />
            {/* Materials */}
            <Route path="/materials/inventory" element={<Inventory />} />
            <Route path="/materials/movements" element={<StockMovements />} />
            <Route path="/materials/master" element={<MaterialMaster />} />
            {/* Sales */}
            <Route path="/sales/orders" element={<SalesOrders />} />
            <Route path="/sales/deliveries" element={<Deliveries />} />
            <Route path="/sales/billing" element={<Billing />} />
            <Route path="/sales/customers" element={<Customers />} />
            {/* Controlling */}
            <Route path="/controlling/cost-centers" element={<CostCenters />} />
            <Route path="/controlling/profit-centers" element={<ProfitCenters />} />
            <Route path="/controlling/orders" element={<InternalOrders />} />
            {/* HCM */}
            <Route path="/hcm/employees" element={<Employees />} />
            <Route path="/hcm/org-chart" element={<OrgChart />} />
            <Route path="/hcm/leave" element={<LeaveRequests />} />
            {/* Data */}
            <Route path="/data-management" element={<DataManagement />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;