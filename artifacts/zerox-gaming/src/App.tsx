import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect } from "react";
import { initStorage } from "./lib/storage";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import SnowEffect from "./components/SnowEffect";
import MusicPlayer from "./components/MusicPlayer";
import AnnouncementBanner from "./components/AnnouncementBanner";
import EditModeBar from "./components/EditModeBar";

import Home from "./pages/Home";
import Bedrock from "./pages/Bedrock";
import Java from "./pages/Java";
import BoxPvP from "./pages/BoxPvP";
import PatchPage from "./pages/Patch";
import NoPatchPage from "./pages/NoPatch";
import About from "./pages/About";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Admin from "./pages/Admin";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function AppContent() {
  useEffect(() => {
    initStorage();
  }, []);

  return (
    <div style={{ minHeight: '100vh', background: 'hsl(240, 15%, 4%)', position: 'relative' }}>
      <SnowEffect />
      <div style={{ position: 'relative', zIndex: 2 }}>
        <AnnouncementBanner />
        <Navbar />
        <main>
          <Switch>
            <Route path="/" component={Home} />
            <Route path="/bedrock" component={Bedrock} />
            <Route path="/java" component={Java} />
            <Route path="/boxpvp" component={BoxPvP} />
            <Route path="/patch" component={PatchPage} />
            <Route path="/nopatch" component={NoPatchPage} />
            <Route path="/about" component={About} />
            <Route path="/auth" component={Auth} />
            <Route path="/dashboard" component={Dashboard} />
            <Route path="/admin" component={Admin} />
            <Route component={NotFound} />
          </Switch>
        </main>
        <Footer />
        <MusicPlayer />
        <EditModeBar />
      </div>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AppContent />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
