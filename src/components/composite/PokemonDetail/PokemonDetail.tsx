import { useMemo } from "react"; 
import { useTranslation } from "react-i18next";
import "./PokemonDetail.css";
import { usePokemonDetail } from "../../../resources/hooks/usePokemonDetail";
import AppText from "../../unit/TextComponents/AppText";
import AppTitle from "../../unit/TextComponents/AppTittle";
import PokemonAbilities from "../PokemonAbilities/PokemonAbilities";
import PokemonStats from "../PokemonStats/PokemonStats";
import PokemonTypes from "../PokemonTypes/PokemonTypes"; 
import PokemonDetailHero from "../PokemonDetailHero/PokemonDetailHero";

function PokemonDetail({ pokemonId }: { pokemonId: number }) {
  const id  = pokemonId;
  const { t } = useTranslation();

  const numericId = useMemo(() => Number(id), [id]);
  const { data, isLoading, isError, error } = usePokemonDetail(numericId);

  if (!id || Number.isNaN(numericId)) {
    return (
      <section className="pokemon-detail">
        <AppText className="pokemon-detail__state pokemon-detail__state--error">
          {t("PokemonDetail.invalidId")}
        </AppText>
      </section>
    );
  }

  if (isLoading) {
    return (
      <section className="pokemon-detail">
        <AppText className="pokemon-detail__state">
          {t("PokemonDetail.loading")}
        </AppText>
      </section>
    );
  }

  if (isError || !data) {
    return (
      <section className="pokemon-detail">
        <AppText className="pokemon-detail__state pokemon-detail__state--error">
          {t("PokemonDetail.error", {
            message:
              error instanceof Error
                ? error.message
                : t("PokemonDetail.unknownError"),
          })}
        </AppText>
      </section>
    );
  }

  return (
    <section className="pokemon-detail">
      <div className="pokemon-detail__header">
        <AppTitle>{data.displayName}</AppTitle>
        <AppText className="pokemon-detail__subtitle">
          {t("PokemonDetail.cardId", {
            id: String(data.id).padStart(3, "0"),
          })}
        </AppText>
      </div>
      <div className="pokemon-detail__layout">
        <PokemonDetailHero
          image={data.image}
          displayName={data.displayName}
          pokemonId={data.id}
          description={data.description}
          cry={data.cry}
        />

        <div className="pokemon-detail__content">
          <PokemonTypes types={data.types} />
          <PokemonAbilities abilities={data.abilities} />
          <PokemonStats stats={data.stats} /> 
        </div>
      </div>
      
    </section>
  );
}

export default PokemonDetail;