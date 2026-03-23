import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { getApiLanguage } from "../config/apiLanguage"; 
import { getLocalizedPokemonList } from "../services/pokemonService";

export function usePokemonList(limit = 20, offset = 0) {
  const { i18n } = useTranslation();
  const language = getApiLanguage(i18n.language);

  return useQuery({
    queryKey: ["pokemon", "list", language, limit, offset],
    queryFn: () => getLocalizedPokemonList(language, limit, offset),
    placeholderData: (previousData) => previousData,
  });
}