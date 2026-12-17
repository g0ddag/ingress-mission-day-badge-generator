import CenterFocusStrongOutlined from "@mui/icons-material/CenterFocusStrongOutlined";
import CropFreeRounded from "@mui/icons-material/CropFreeRounded";
import FilterCenterFocusRounded from "@mui/icons-material/FilterCenterFocusRounded";
import FitScreenRounded from "@mui/icons-material/FitScreenRounded";
import FlipRounded from "@mui/icons-material/FlipRounded";
import GridOnRounded from "@mui/icons-material/GridOnRounded";
import RedoRounded from "@mui/icons-material/RedoRounded";
import RotateLeftRounded from "@mui/icons-material/RotateLeftRounded";
import RotateRightRounded from "@mui/icons-material/RotateRightRounded";
import UndoRounded from "@mui/icons-material/UndoRounded";
import VisibilityOutlined from "@mui/icons-material/VisibilityOutlined";
import ZoomInRounded from "@mui/icons-material/ZoomInRounded";
import ZoomOutRounded from "@mui/icons-material/ZoomOutRounded";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import Box from "@mui/material/Box";
import { labelSx } from "./Rule";
import Stack from "@mui/material/Stack";
import ToggleButton from "@mui/material/ToggleButton";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";
import { actions } from "../lib/actions";
import { coverScale } from "../lib/geometry";
import { selectActive, selectTemplate, useStore } from "../lib/store";
import { combo, IS_MAC, MOD, SHIFT } from "../lib/keys";
import { SIZE, TOUCH } from "../theme";
import { useT } from "../i18n";

function Tool({ title, onClick, disabled, children }: { title: string; onClick: () => void; disabled?: boolean; children: ReactNode }) {
  return (
    <Tooltip title={title}>
      <span>
        <IconButton aria-label={title} onClick={onClick} disabled={disabled}>
          {children}
        </IconButton>
      </span>
    </Tooltip>
  );
}

function ViewToggle({ title, value, onChange, children }: { title: string; value: boolean; onChange: () => void; children: ReactNode }) {
  return (
    <Tooltip title={title}>
      <ToggleButton value="on" size="small" selected={value} onChange={onChange} aria-label={title} sx={{
          border: "0 !important",
          p: 1,
          borderRadius: 999,
          color: "inherit",
          opacity: value ? 1 : 0.55,
          "&.Mui-selected, &.Mui-selected:hover": { bgcolor: "var(--container)", color: "var(--on-container)", borderColor: "transparent !important" },
        }}>
        {children}
      </ToggleButton>
    </Tooltip>
  );
}

export function EditorToolbar() {
  const t = useT();
  const active = useStore(selectActive);
  const tpl = useStore(selectTemplate);
  const ghost = useStore((s) => s.ghost);
  const guides = useStore((s) => s.guides);
  const snap = useStore((s) => s.snap);
  const ready = active?.status === "ready";
  const zoom = ready && tpl ? `${Math.round((active.transform.scale / coverScale(active, tpl.imageArea, 0)) * 100)}%` : "-";
  const set = useStore.setState;

  return (
    <Stack sx={{ alignItems: "center", px: { xs: 1, md: 2 }, pb: { xs: 1.5, md: 2 }, gap: 1 }}>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: { xs: 0.25, lg: 0, xl: 0.25 },
          px: 0.75,
          py: 0.75,
          maxWidth: "100%",
          // Wraps to a second row when the editor column is narrow; never scrolls (centered scrolling hides the first buttons).
          flexWrap: "wrap",
          justifyContent: "center",
          borderRadius: "24px",
          bgcolor: "var(--surface)",
          color: "text.secondary",
          scrollbarWidth: "none",
          "& .MuiIconButton-root, & .MuiToggleButton-root": { p: 0, width: { xs: 33, lg: 31, xl: SIZE.pill }, height: SIZE.pill, minHeight: 0, [TOUCH]: { width: SIZE.touch, height: SIZE.touch } },
          "& .MuiSvgIcon-root": { fontSize: 19 },
          "& .MuiIconButton-root": { color: "inherit", borderRadius: 999, "&:hover": { bgcolor: "var(--container)", color: "text.primary" }, "&.Mui-disabled": { color: "inherit", opacity: 0.35 } },
          "& .MuiDivider-root": { borderColor: "var(--container)" },
          // Phones: an 8-column grid without the group dividers, so the 15 controls always sit in two rows
          // (8 + 7) and shrink a little on narrow screens instead of wrapping into a third.
          "@media (max-width: 599.95px)": {
            display: "grid",
            gridTemplateColumns: "repeat(8, minmax(0, 1fr))",
            justifyItems: "center",
            gap: "4px 2px",
            width: "100%",
            "& .MuiDivider-root": { display: "none" },
            // Tooltip wrappers (<span>) must fill their cell, or the button inside shrinks to its icon.
            "& > span": { display: "grid", placeItems: "center", width: "100%" },
            "& .MuiIconButton-root, & .MuiToggleButton-root": { width: "100%", maxWidth: SIZE.touch, height: "auto", aspectRatio: "1" },
          },
          "& > *": { flex: "none" },
        }}
        role="toolbar"
        aria-label={t("toolbar.label")}
      >
        <Tool title={t("toolbar.zoomOut")} onClick={() => actions.zoom(1 / 1.15)} disabled={!ready}>
          <ZoomOutRounded />
        </Tool>
        <Typography sx={{ fontSize: 13, fontWeight: 600, width: 44, textAlign: "center", fontVariantNumeric: "tabular-nums" }} aria-live="polite">
          {zoom}
        </Typography>
        <Tool title={t("toolbar.zoomIn")} onClick={() => actions.zoom(1.15)} disabled={!ready}>
          <ZoomInRounded />
        </Tool>
        <Divider orientation="vertical" flexItem sx={{ mx: { xs: 0, xl: 0.5 }, my: 0.75 }} />
        <Tool title={t("toolbar.rotateLeft", { key: combo(SHIFT, "[") })} onClick={() => actions.rotate(-90)} disabled={!ready}>
          <RotateLeftRounded />
        </Tool>
        <Tool title={t("toolbar.rotateRight", { key: combo(SHIFT, "]") })} onClick={() => actions.rotate(90)} disabled={!ready}>
          <RotateRightRounded />
        </Tool>
        <Tool title={t("toolbar.flipH")} onClick={() => actions.flip("h")} disabled={!ready}>
          <FlipRounded sx={{ color: active?.transform.flipH ? "var(--accent)" : undefined }} />
        </Tool>
        <Tool title={t("toolbar.flipV")} onClick={() => actions.flip("v")} disabled={!ready}>
          <FlipRounded sx={{ transform: "rotate(90deg)", color: active?.transform.flipV ? "var(--accent)" : undefined }} />
        </Tool>
        <Divider orientation="vertical" flexItem sx={{ mx: { xs: 0, xl: 0.5 }, my: 0.75 }} />
        <Tool title={t("toolbar.fill")} onClick={actions.fill} disabled={!ready}>
          <CropFreeRounded />
        </Tool>
        <Tool title={t("toolbar.fit")} onClick={actions.fit} disabled={!ready}>
          <FitScreenRounded />
        </Tool>
        <Tool title={t("toolbar.center")} onClick={actions.center} disabled={!ready}>
          <FilterCenterFocusRounded />
        </Tool>
        <Divider orientation="vertical" flexItem sx={{ mx: { xs: 0, xl: 0.5 }, my: 0.75 }} />
        <Tool title={t("toolbar.undo", { key: combo(MOD, "Z") })} onClick={actions.undo} disabled={!active?.canUndo}>
          <UndoRounded />
        </Tool>
        <Tool title={t("toolbar.redo", { key: IS_MAC ? combo(SHIFT, MOD, "Z") : combo(MOD, "Y") })} onClick={actions.redo} disabled={!active?.canRedo}>
          <RedoRounded />
        </Tool>
        <Divider orientation="vertical" flexItem sx={{ mx: { xs: 0, xl: 0.5 }, my: 0.75 }} />
        <ViewToggle title={t("toolbar.ghost")} value={ghost} onChange={() => set({ ghost: !ghost })}>
          <VisibilityOutlined fontSize="small" />
        </ViewToggle>
        <ViewToggle title={t("toolbar.guides")} value={guides} onChange={() => set({ guides: !guides })}>
          <GridOnRounded fontSize="small" />
        </ViewToggle>
        <ViewToggle title={t("toolbar.snap", { alt: IS_MAC ? "⌥ Option" : "Alt" })} value={snap} onChange={() => set({ snap: !snap })}>
          <CenterFocusStrongOutlined fontSize="small" />
        </ViewToggle>
      </Box>
      {ready && (
        <Typography sx={{ ...labelSx, fontSize: 13, fontWeight: 400, color: "text.secondary", textAlign: "center", textWrap: "balance", display: { xs: "none", md: "block" } }}>
          {t("toolbar.hint", { alt: IS_MAC ? "⌥ Option" : "Alt" })}
        </Typography>
      )}
    </Stack>
  );
}
