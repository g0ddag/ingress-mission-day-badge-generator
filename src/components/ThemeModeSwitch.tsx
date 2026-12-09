import DarkModeOutlined from "@mui/icons-material/DarkModeOutlined";
import LightModeOutlined from "@mui/icons-material/LightModeOutlined";
import SettingsBrightnessOutlined from "@mui/icons-material/SettingsBrightnessOutlined";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Tooltip from "@mui/material/Tooltip";
import { useColorScheme } from "@mui/material/styles";
import { SIZE } from "../theme";
import { useT } from "../i18n";

/** Light / System / Dark as a segmented pill. MUI remembers the choice (localStorage "mui-mode"). */
export function ThemeModeSwitch() {
  const { mode, setMode } = useColorScheme();
  const t = useT();
  if (!mode) return null;
  const options = [
    { value: "light", label: t("theme.light"), icon: <LightModeOutlined sx={{ fontSize: 18 }} /> },
    { value: "system", label: t("theme.system"), icon: <SettingsBrightnessOutlined sx={{ fontSize: 18 }} /> },
    { value: "dark", label: t("theme.dark"), icon: <DarkModeOutlined sx={{ fontSize: 18 }} /> },
  ] as const;
  return (
    <Box role="radiogroup" aria-label={t("theme.label")} sx={{ display: "flex", gap: 0.5, p: 0.5, borderRadius: 999, bgcolor: "background.paper" }}>
      {options.map((o) => (
        <Tooltip key={o.value} title={o.label}>
          <ButtonBase
            role="radio"
            aria-checked={mode === o.value}
            aria-label={o.label}
            onClick={() => setMode(o.value)}
            sx={{
              // 36 + the 4px track padding on each side = 44, the header control height.
              width: SIZE.pill,
              height: SIZE.pill,
              borderRadius: 999,
              color: mode === o.value ? "var(--on-container)" : "text.secondary",
              bgcolor: mode === o.value ? "var(--container)" : "transparent",
              transition: "background-color .15s, color .15s",
              "&:hover": { color: mode === o.value ? "var(--on-container)" : "text.primary" },
            }}
          >
            {o.icon}
          </ButtonBase>
        </Tooltip>
      ))}
    </Box>
  );
}
