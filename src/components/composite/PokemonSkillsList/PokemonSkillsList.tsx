import { useTranslation } from "react-i18next";
import AppHeader from "../../unit/TextComponents/AppHeader";
import AppText from "../../unit/TextComponents/AppText";
import type { LocalizedPokemonSkillItem } from "../../../resources/services/pokemonService";
import "./PokemonSkillsList.css";

type PokemonSkillsListProps = {
  skills: LocalizedPokemonSkillItem[];
  selectedSkillId: number | null;
  onSelectSkill: (id: number) => void;
};

function PokemonSkillsList({
  skills,
  selectedSkillId,
  onSelectSkill,
}: PokemonSkillsListProps) {
  const { t } = useTranslation();

  return (
    <article className="pokemon-skills-list">
      <AppHeader level={2} className="pokemon-skills-list__title">
        {t("PokemonSkills.listTitle")}
      </AppHeader>

      <ul className="pokemon-skills-list__items">
        {skills.map((skill) => {
          const isSelected = skill.id === selectedSkillId;

          return (
            <li key={skill.id} className="pokemon-skills-list__item">
              <button
                type="button"
                className={[
                  "pokemon-skills-list__button",
                  isSelected && "pokemon-skills-list__button--selected",
                ]
                  .filter(Boolean)
                  .join(" ")}
                onClick={() => onSelectSkill(skill.id)}
                aria-pressed={isSelected}
              >
                <div className="pokemon-skills-list__button-content">
                  <AppText bold className="pokemon-skills-list__name">
                    {skill.displayName}
                  </AppText>

                  <AppText className="pokemon-skills-list__id">
                    {t("PokemonSkills.skillId", { id: skill.id })}
                  </AppText>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </article>
  );
}

export default PokemonSkillsList;