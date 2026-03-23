import { Trans, useTranslation } from "react-i18next";
import type { HTMLAttributes } from "react";
import AppText from "./AppText";

type AppTransProps = {
  i18nKey: string;
  values?: Record<string, unknown>;
  textProps?: HTMLAttributes<HTMLParagraphElement>;
};

function AppTrans({ i18nKey, values, textProps }: AppTransProps) {
  const { t } = useTranslation();

  return (
    <AppText {...textProps}>
      <Trans
        i18nKey={i18nKey}
        values={values}
        defaults={t(i18nKey)}
        components={{
          bold: <span className="app-text--bold" />,
          italic: <span className="app-text--italic" />,
          underline: <span className="app-text--underline" />,
        }}
      />
    </AppText>
  );
}

export default AppTrans;