import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { getApiLanguage } from "../config/apiLanguage";
import { getLocalizedPokemonDetail } from "../services/pokemonService";

export function usePokemonDetail(id: number | string) {
  const { i18n } = useTranslation();
  const language = getApiLanguage(i18n.language);

  return useQuery({
    queryKey: ["pokemon", "detail", language, String(id)],
    queryFn: () => getLocalizedPokemonDetail(language, id),
    enabled: Boolean(id),
  });
}