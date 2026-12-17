import CheckRounded from "@mui/icons-material/CheckRounded";
import TranslateRounded from "@mui/icons-material/TranslateRounded";
import ButtonBase from "@mui/material/ButtonBase";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Tooltip from "@mui/material/Tooltip";
import { useState } from "react";
import { SIZE } from "../theme";
import { LANGS, setLang, useLang, useT } from "../i18n";

/** Language menu: English (default), 简体中文, 繁體中文, 日本語. */
export function LanguageSwitch() {
  const t = useT();
  const lang = useLang((s) => s.lang);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const current = LANGS.find((l) => l.value === lang)!;

  return (
    <>
      <Tooltip title={t("app.language")}>
        <ButtonBase
          onClick={(e) => setAnchor(e.currentTarget)}
          aria-label={`${t("app.language")}: ${current.label}`}
          aria-haspopup="menu"
          aria-expanded={!!anchor}
          sx={{
            height: SIZE.control,
            px: 1.5,
            gap: 0.75,
            borderRadius: 999,
            bgcolor: "var(--surface)",
            color: "text.secondary",
            fontSize: 13,
            fontWeight: 600,
            "&:hover": { color: "text.primary" },
          }}
        >
          <TranslateRounded sx={{ fontSize: 18 }} />
          <span lang={current.tag}>{current.short}</span>
        </ButtonBase>
      </Tooltip>
      <Menu
        anchorEl={anchor}
        open={!!anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{ paper: { sx: { mt: 1, borderRadius: "16px", border: "1px solid var(--border)", minWidth: 180 } } }}
      >
        {LANGS.map((l) => (
          <MenuItem
            key={l.value}
            lang={l.tag}
            selected={l.value === lang}
            onClick={() => {
              setLang(l.value);
              setAnchor(null);
            }}
            sx={{ borderRadius: "10px", mx: 0.75, "&.Mui-selected, &.Mui-selected:hover": { bgcolor: "var(--container)", color: "var(--on-container)" } }}
          >
            <ListItemText>{l.label}</ListItemText>
            <ListItemIcon sx={{ minWidth: "0 !important", ml: 2, color: "inherit" }}>{l.value === lang && <CheckRounded fontSize="small" />}</ListItemIcon>
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
