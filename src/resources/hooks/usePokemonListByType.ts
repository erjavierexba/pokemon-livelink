import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { getApiLanguage } from "../config/apiLanguage";
import { getLocalizedPokemonListByType } from "../services/pokemonService";

export function usePokemonListByType(type: string) {
  const { i18n } = useTranslation();
  const language = getApiLanguage(i18n.language);

  return useQuery({
    queryKey: ["pokemon", "type", language, type],
    queryFn: () => getLocalizedPokemonListByType(language, type),
    enabled: Boolean(type),
  });
}