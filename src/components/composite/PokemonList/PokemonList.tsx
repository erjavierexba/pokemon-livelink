import { useState } from "react";
import { useTranslation } from "react-i18next";
import { usePokemonList } from "../../../resources/hooks/usePokemonList"; 
import AppText from "../../unit/TextComponents/AppText"; 
import "./PokemonList.css";
import PokemonCard from "../../unit/PokemonCard/PokemonCard";
import AppTitle from "../../unit/TextComponents/AppTittle";

const PAGE_SIZE = 20;

function PokemonList() {
  const [page, setPage] = useState(1);
  const { t } = useTranslation();

  const offset = (page - 1) * PAGE_SIZE;
  const { data, isLoading, isError, error, isFetching } = usePokemonList(
    PAGE_SIZE,
    offset,
  );

  const totalPages = data ? Math.ceil(data.count / PAGE_SIZE) : 0;

  const handlePreviousPage = () => {
    setPage((prev) => Math.max(prev - 1, 1));
  };

  const handleNextPage = () => {
    if (!totalPages) return;
    setPage((prev) => Math.min(prev + 1, totalPages));
  };

  return (
    <section className="pokemon-list">
      <div className="pokemon-list__header">
        <AppTitle>
          {t("PokemonList.title")}
        </AppTitle>
      </div>

      {isError && (
        <AppText className="pokemon-list__state pokemon-list__state--error">
          {t("PokemonList.error", {
            message: error instanceof Error ? error.message : t("PokemonList.unknownError"),
          })}
        </AppText>
      )}

      {data && (
        <>
          <div className="pokemon-list__pagination">
            <button
              type="button"
              className="pokemon-list__button"
              onClick={handlePreviousPage}
              disabled={page === 1 || isFetching}
            >
              {t("PokemonList.previous")}
            </button>

            <AppText className="pokemon-list__page-indicator">
              {t("PokemonList.pageIndicator", {
                current: page,
                total: totalPages || 1,
              })}
            </AppText>

            <button
              type="button"
              className="pokemon-list__button"
              onClick={handleNextPage}
              disabled={page >= totalPages || isFetching}
            >
              {t("PokemonList.next")}
            </button>
          </div>

          <div className="pokemon-list__grid">
            {data.items.map((pokemon) => (
              <PokemonCard
                key={pokemon.id}
                id={pokemon.id}
                displayName={pokemon.displayName}
                image={pokemon.image}
                types={pokemon.types}
              />
            ))}
          </div>
        </>
      )}

      {!data && !isError && (
        <AppText className="pokemon-list__state">
          {isLoading ? t("PokemonList.loading") : t("PokemonList.empty")}
        </AppText>
      )}
    </section>
  );
}

export default PokemonList;