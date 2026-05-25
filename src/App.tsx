import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";
import Login from "./pages/Login.tsx";
import AppShell from "./components/monthpay/AppShell";
import Home from "./pages/app/Home";
import Bills from "./pages/app/Bills";
import AddBill from "./pages/app/AddBill";
import Reminders from "./pages/app/Reminders";
import Profile from "./pages/app/Profile";
import Analytics from "./pages/app/Analytics";
import Insights from "./pages/app/Insights";
import Split from "./pages/app/Split";
import Scan from "./pages/app/Scan";
import { BillsProvider } from "./features/bills/store";
import Budgets from "./pages/app/Budgets";
import Goals from "./pages/app/Goals";
import Subscriptions from "./pages/app/Subscriptions";
import Rewards from "./pages/app/Rewards";
import Chat from "./pages/app/Chat";
import { FinanceProvider } from "./features/finance/store";
import { EmiProvider } from "./features/emi/store";
import Emis from "./pages/app/Emis";
import Calendar from "./pages/app/Calendar";
import Notifications from "./pages/app/Notifications";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BillsProvider>
        <FinanceProvider>
        <EmiProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<Login />} />
            <Route path="/app" element={<AppShell />}>
              <Route index element={<Home />} />
              <Route path="bills" element={<Bills />} />
              <Route path="add" element={<AddBill />} />
              <Route path="reminders" element={<Reminders />} />
              <Route path="profile" element={<Profile />} />
              <Route path="analytics" element={<Analytics />} />
              <Route path="insights" element={<Insights />} />
              <Route path="split" element={<Split />} />
              <Route path="scan" element={<Scan />} />
              <Route path="budgets" element={<Budgets />} />
              <Route path="goals" element={<Goals />} />
              <Route path="subscriptions" element={<Subscriptions />} />
              <Route path="rewards" element={<Rewards />} />
              <Route path="chat" element={<Chat />} />
              <Route path="emis" element={<Emis />} />
              <Route path="calendar" element={<Calendar />} />
              <Route path="notifications" element={<Notifications />} />
            </Route>
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
        </EmiProvider>
        </FinanceProvider>
      </BillsProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
