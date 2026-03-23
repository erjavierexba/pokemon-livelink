import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { getApiLanguage } from "../config/apiLanguage";
import { getLocalizedPokemonSkills } from "../services/pokemonService";

export function usePokemonSkills(limit = 20, offset = 0) {
  const { i18n } = useTranslation();
  const language = getApiLanguage(i18n.language);

  return useQuery({
    queryKey: ["pokemon", "skills", language, limit, offset],
    queryFn: () => getLocalizedPokemonSkills(language, limit, offset),
    placeholderData: (previousData) => previousData,
  });
}