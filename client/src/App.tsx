import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { WelcomeScreen } from "@/components/welcome-screen";
import { BottomNavigation } from "@/components/bottom-navigation";
import { MissedDoseAlerts } from "@/components/missed-dose-alerts";
import { MissedDoseChecker } from "@/lib/missed-dose-checker";
import { useEffect } from "react";
import Home from "@/pages/home";
import AddMedicine from "@/pages/add-medicine";
import Identify from "@/pages/identify";
import History from "@/pages/history";
import Settings from "@/pages/settings";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/add-medicine" component={AddMedicine} />
      <Route path="/identify" component={Identify} />
      <Route path="/history" component={History} />
      <Route path="/settings" component={Settings} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  useEffect(() => {
    // Start monitoring for missed doses when app loads
    MissedDoseChecker.startMonitoring();
    
    // Cleanup old alerts on app start
    MissedDoseChecker.cleanupOldAlerts();
    
    return () => {
      MissedDoseChecker.stopMonitoring();
    };
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <div className="max-w-md mx-auto bg-white dark:bg-gray-800 shadow-lg min-h-screen relative">
            <WelcomeScreen />
            <MissedDoseAlerts />
            <Router />
            <BottomNavigation />
          </div>
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
