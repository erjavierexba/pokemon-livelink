import { useTranslation } from "react-i18next";
import AppHeader from "../../unit/TextComponents/AppHeader";
import AppText from "../../unit/TextComponents/AppText";
import type { LocalizedPokemonSkillItem } from "../../../resources/services/pokemonService";
import "./PokemonSkillDetail.css";

type PokemonSkillDetailProps = {
  skill: LocalizedPokemonSkillItem | null;
};

function PokemonSkillDetail({ skill }: PokemonSkillDetailProps) {
  const { t } = useTranslation();

  return (
    <article className="pokemon-skill-detail">
      <AppHeader level={2} className="pokemon-skill-detail__title">
        {t("PokemonSkills.detailTitle")}
      </AppHeader>

      {!skill && (
        <AppText className="pokemon-skill-detail__empty">
          {t("PokemonSkills.selectSkill")}
        </AppText>
      )}

      {skill && (
        <div className="pokemon-skill-detail__content">
          <div className="pokemon-skill-detail__header">
            <AppHeader level={3} className="pokemon-skill-detail__name">
              {skill.displayName}
            </AppHeader>

            <AppText className="pokemon-skill-detail__id">
              {t("PokemonSkills.skillId", { id: skill.id })}
            </AppText>
          </div>

          <div className="pokemon-skill-detail__description-box">
            <AppText className="pokemon-skill-detail__description">
              {skill.description || t("PokemonSkills.noDescription")}
            </AppText>
          </div>
        </div>
      )}
    </article>
  );
}

export default PokemonSkillDetail;