import "./App.css";
import { useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";

import Home from "./pages/Home";
import PokemonListPage from "./pages/PokemonListPage";
import PokemonDetailPage from "./pages/PokemonDetailPage"; 
import PokemonSkillsPage from "./pages/PokemonSkillsPage"; 
import MainLayout from "./laoyuts/MainLayout/MainLayout";
import SettingsPage from "./pages/SettinsPage";
import { getStoredTheme, getStoredLanguage, applyTheme } from "./resources/config/preferences";
import PokemonListByTypePage from "./pages/PokemonListByTypePage";
const queryClient = new QueryClient();

function AppContent() {
  const { i18n } = useTranslation();

  useEffect(() => {
    const theme = getStoredTheme();
    const language = getStoredLanguage();

    applyTheme(theme);
    void i18n.changeLanguage(language);
  }, [i18n]);

  return (
    <Routes>
      <Route path="/" element={<Home />} />

      <Route element={<MainLayout />}>
        <Route path="/pokemon-list" element={<PokemonListPage />} />
        <Route path="/pokemon-details/:id" element={<PokemonDetailPage />} />
        <Route path="/types" element={<PokemonListByTypePage />} />
        <Route path="/skills" element={<PokemonSkillsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;