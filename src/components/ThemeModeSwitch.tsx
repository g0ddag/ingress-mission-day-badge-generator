import DarkModeOutlined from "@mui/icons-material/DarkModeOutlined";
import LightModeOutlined from "@mui/icons-material/LightModeOutlined";
import SettingsBrightnessOutlined from "@mui/icons-material/SettingsBrightnessOutlined";
import { useColorScheme } from "@mui/material/styles";
import { GlassTabs } from "./liquid-glass/glass-tabs";
import { useT } from "../i18n";

/** Light / System / Dark. MUI remembers the choice (localStorage "mui-mode"). */
export function ThemeModeSwitch() {
  const { mode, setMode } = useColorScheme();
  const t = useT();
  if (!mode) return null;
  return (
    <GlassTabs
      aria-label={t("theme.label")}
      value={mode}
      onValueChange={setMode}
      options={[
        { value: "light", "aria-label": t("theme.light"), label: <span className="flex" title={t("theme.light")}><LightModeOutlined /></span> },
        { value: "system", "aria-label": t("theme.system"), label: <span className="flex" title={t("theme.system")}><SettingsBrightnessOutlined /></span> },
        { value: "dark", "aria-label": t("theme.dark"), label: <span className="flex" title={t("theme.dark")}><DarkModeOutlined /></span> },
      ]}
    />
  );
}
