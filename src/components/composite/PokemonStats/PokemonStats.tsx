import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import AppHeader from "../../unit/TextComponents/AppHeader";
import AppText from "../../unit/TextComponents/AppText";
import "./PokemonStats.css";

type PokemonStat = {
  name: string;
  value: number;
};

type PokemonStatsProps = {
  stats: PokemonStat[];
};

function getNormalizedStatPercentage(value: number) {
  const maxPokemonStat = 255;
  return Math.min((value / maxPokemonStat) * 100, 100);
}

function getStatColor(value: number) {
  if (value < 50) return "#7f1d1d";
  if (value < 80) return "#b45309";
  if (value < 110) return "#ca8a04";
  if (value < 140) return "#65a30d";
  return "#15803d";
}

function PokemonStats({ stats }: PokemonStatsProps) {
  const { t } = useTranslation();

  const mappedStats = useMemo(
    () =>
      stats.map((stat) => ({
        ...stat,
        percentage: getNormalizedStatPercentage(stat.value),
        color: getStatColor(stat.value),
      })),
    [stats],
  );

  return (
    <article className="pokemon-stats">
      <AppHeader level={2} className="pokemon-stats__title">
        {t("PokemonDetail.stats")}
      </AppHeader>

      <div className="pokemon-stats__list">
        {mappedStats.map((stat) => (
          <div key={stat.name} className="pokemon-stats__row">
            <div className="pokemon-stats__meta">
              <AppText bold className="pokemon-stats__name">
                {t(stat.name)}
              </AppText>
              <AppText className="pokemon-stats__value">
                {stat.value}
              </AppText>
            </div>

            <div className="pokemon-stats__track">
              <div
                className="pokemon-stats__fill"
                style={
                  {
                    "--stat-width": `${stat.percentage}%`,
                    "--stat-color": stat.color,
                  } as React.CSSProperties
                }
              />
            </div>
          </div>
        ))}
      </div>
    </article>
  );
}

export default PokemonStats;