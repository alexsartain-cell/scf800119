import { Switch, Route, Router } from "wouter";
import { useHashLocation } from "wouter/use-hash-location";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import Layout from "@/components/Layout";
import AnimalsPage from "@/pages/AnimalsPage";
import AnimalDetailPage from "@/pages/AnimalDetailPage";
import MovementsPage from "@/pages/MovementsPage";
import MedicinePage from "@/pages/MedicinePage";
import RecordsPage from "@/pages/RecordsPage";
import FieldsPage from "@/pages/FieldsPage";
import NotFound from "@/pages/not-found";

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router hook={useHashLocation}>
        <Layout>
          <Switch>
            <Route path="/" component={AnimalsPage} />
            <Route path="/animals/:id" component={AnimalDetailPage} />
            <Route path="/movements" component={MovementsPage} />
            <Route path="/medicine" component={MedicinePage} />
            <Route path="/records" component={RecordsPage} />
            <Route path="/fields" component={FieldsPage} />
            <Route component={NotFound} />
          </Switch>
        </Layout>
      </Router>
      <Toaster />
    </QueryClientProvider>
  );
}
