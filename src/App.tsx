import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppLayout } from "./components/layout/AppLayout";
import Dashboard from "./pages/Dashboard";
import DraftingStudio from "./pages/DraftingStudio";
import DraftEditor from "./pages/DraftEditor";
import Research from "./pages/Research";
import Clients from "./pages/Clients";
import Compliance from "./pages/Compliance";
import KnowledgeVault from "./pages/KnowledgeVault";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/drafting" element={<DraftingStudio />} />
            <Route path="/drafting/:id" element={<DraftEditor />} />
            <Route path="/research" element={<Research />} />
            <Route path="/clients" element={<Clients />} />
            <Route path="/compliance" element={<Compliance />} />
            <Route path="/knowledge" element={<KnowledgeVault />} />
            <Route path="/settings" element={<Settings />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
