import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { usePokemonSkills } from "../../../resources/hooks/usePokemonSkills";
import AppText from "../../unit/TextComponents/AppText";
import AppTitle from "../../unit/TextComponents/AppTittle";
import "./PokemonSkills.css";
import PokemonSkillDetail from "../PokemonSkillDetail/PokemonSkillDetail";
import PokemonSkillsList from "../PokemonSkillsList/PokemonSkillsList";
import useIsMobileOrTablet from "../../../resources/hooks/useIsMobileOrTablet";

const PAGE_SIZE = 20;

function PokemonSkills() {
  const { t } = useTranslation();
  const isMobileOrTablet = useIsMobileOrTablet(900);

  const [page, setPage] = useState(1);
  const [selectedSkillId, setSelectedSkillId] = useState<number | null>(null);

  const detailRef = useRef<HTMLDivElement | null>(null);

  const offset = (page - 1) * PAGE_SIZE;
  const { data, isLoading, isError, error, isFetching } = usePokemonSkills(
    PAGE_SIZE,
    offset,
  );

  const totalPages = data ? Math.ceil(data.count / PAGE_SIZE) : 0;

  useEffect(() => {
    if (data?.items.length) {
      setSelectedSkillId((current) => {
        const stillExists = data.items.some((item) => item.id === current);
        return stillExists ? current : data.items[0].id;
      });
    } else {
      setSelectedSkillId(null);
    }
  }, [data]);

  const selectedSkill =
    data?.items.find((item) => item.id === selectedSkillId) ?? null;

  const handlePreviousPage = () => {
    setPage((prev) => Math.max(prev - 1, 1));
  };

  const handleNextPage = () => {
    if (!totalPages) return;
    setPage((prev) => Math.min(prev + 1, totalPages));
  };

  const handleSelectSkill = (id: number) => {
    setSelectedSkillId(id);

    if (isMobileOrTablet) {
      requestAnimationFrame(() => {
        detailRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    }
  };

  return (
    <section className="pokemon-skills">
      <div className="pokemon-skills__header">
        <AppTitle>{t("PokemonSkills.title")}</AppTitle>
        <AppText className="pokemon-skills__subtitle">
          {t("PokemonSkills.subtitle")}
        </AppText>
      </div>

      {isError && (
        <AppText className="pokemon-skills__state pokemon-skills__state--error">
          {t("PokemonSkills.error", {
            message:
              error instanceof Error
                ? error.message
                : t("PokemonSkills.unknownError"),
          })}
        </AppText>
      )}

      {!isError && !data && (
        <AppText className="pokemon-skills__state">
          {isLoading ? t("PokemonSkills.loading") : t("PokemonSkills.empty")}
        </AppText>
      )}

      {data && (
        <>
          <div className="pokemon-skills__pagination">
            <button
              type="button"
              className="pokemon-skills__button"
              onClick={handlePreviousPage}
              disabled={page === 1 || isFetching}
            >
              {t("PokemonSkills.previous")}
            </button>

            <AppText className="pokemon-skills__page-indicator">
              {t("PokemonSkills.pageIndicator", {
                current: page,
                total: totalPages || 1,
              })}
            </AppText>

            <button
              type="button"
              className="pokemon-skills__button"
              onClick={handleNextPage}
              disabled={page >= totalPages || isFetching}
            >
              {t("PokemonSkills.next")}
            </button>
          </div>

          <div className="pokemon-skills__layout">
            <PokemonSkillsList
              skills={data.items}
              selectedSkillId={selectedSkillId}
              onSelectSkill={handleSelectSkill}
            />

            <div ref={detailRef} className="pokemon-skills__detail-anchor">
              <PokemonSkillDetail skill={selectedSkill} />
            </div>
          </div>
        </>
      )}
    </section>
  );
}

export default PokemonSkills;