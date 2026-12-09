import CheckRounded from "@mui/icons-material/CheckRounded";
import DownloadRounded from "@mui/icons-material/DownloadRounded";
import FolderZipOutlined from "@mui/icons-material/FolderZipOutlined";
import RestartAltRounded from "@mui/icons-material/RestartAltRounded";
import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import Divider from "@mui/material/Divider";
import FormControlLabel from "@mui/material/FormControlLabel";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import TextField from "@mui/material/TextField";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Typography from "@mui/material/Typography";
import { keyframes } from "@mui/material/styles";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { actions, MAX_ZOOM, MIN_ZOOM } from "../lib/actions";
import { exportActive, exportZip, readyItems, readySelected } from "../lib/exporting";
import { areaCenter, coverScale, normalizeAngle } from "../lib/geometry";
import { fileNameFor, fitTextSize, itemChecks, textChecks } from "../lib/scene";
import { commit, resetText, selectActive, selectTemplate, setText, setTransform, TEXT_DEFAULTS, useStore } from "../lib/store";
import { labelSx } from "./Rule";
import { TOUCH } from "../theme";
import { useT } from "../i18n";
import { BadgeCanvas } from "./BadgeCanvas";
import { Checks } from "./Checks";
import { LabeledSlider } from "./LabeledSlider";

export type InspectorTab = "photo" | "text" | "export";

function Group({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <Box sx={{ px: { xs: 2, md: 2.5 }, py: 2 }}>
      <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", mb: 1.75, minHeight: 34 }}>
        <Typography sx={{ fontSize: 17, fontWeight: 500 }}>{title}</Typography>
        {action}
      </Stack>
      <Stack spacing={2}>{children}</Stack>
    </Box>
  );
}

function ColorPicker({ label, value, colors, onChange }: { label: string; value: string; colors: string[]; onChange: (v: string) => void }) {
  const t = useT();
  return (
    <Box>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
        {label}
      </Typography>
      {/* Swatches keep their size; on narrow screens the hex value wraps to its own line instead of squeezing them. */}
      <Stack direction="row" useFlexGap sx={{ alignItems: "center", flexWrap: "wrap", gap: 1, "& > button, & > label": { flex: "none" } }}>
        {colors.map((c) => (
          <Box
            key={c}
            component="button"
            type="button"
            aria-label={c}
            title={c}
            onClick={() => onChange(c)}
            sx={(t) => ({
              width: 32,
              height: 32,
              [TOUCH]: { width: 36, height: 36 },
              p: 0,
              borderRadius: "50%",
              cursor: "pointer",
              bgcolor: c,
              border: `1px solid ${(t.vars ?? t).palette.text.disabled}`,
              display: "grid",
              placeItems: "center",
              outline: value.toLowerCase() === c ? `2px solid ${(t.vars ?? t).palette.text.primary}` : "none",
              outlineOffset: 2,
            })}
          >
            {value.toLowerCase() === c && <CheckRounded sx={{ fontSize: 16, color: c === "#ffffff" || c === "#ffd24a" ? "#000" : "#fff" }} />}
          </Box>
        ))}
        <Box
          component="label"
          title={t("color.custom")}
          sx={(t) => ({
            position: "relative",
            width: 32,
            height: 32,
            [TOUCH]: { width: 36, height: 36 },
            borderRadius: "50%",
            cursor: "pointer",
            border: `1px solid ${(t.vars ?? t).palette.divider}`,
            background: "conic-gradient(#ff5f6d,#ffc371,#7cffb2,#22c3e6,#8a7dff,#ff5fd2,#ff5f6d)",
          })}
        >
          <input type="color" value={value} onChange={(e) => onChange(e.target.value)} style={{ position: "absolute", inset: 0, opacity: 0, cursor: "pointer" }} />
        </Box>
        <Typography sx={{ ...labelSx, ml: "auto !important" }}>
          {value.toUpperCase()}
        </Typography>
      </Stack>
    </Box>
  );
}

function PhotoTab() {
  const t = useT();
  const item = useStore(selectActive);
  const tpl = useStore(selectTemplate);
  const s = useStore();
  const background = useStore((st) => st.background);
  const base = useMemo(() => (item && tpl && item.status === "ready" ? coverScale(item, tpl.imageArea, 0) : 1), [item, tpl]);
  const center = areaCenter(tpl?.imageArea ?? { x: 0, y: 0, w: 800, h: 460 });

  const setZoom = (logZoom: number) => {
    if (!item) return;
    const target = base * Math.exp(logZoom);
    const f = target / item.transform.scale;
    setTransform(item.id, { scale: target, cx: center.x + (item.transform.cx - center.x) * f, cy: center.y + (item.transform.cy - center.y) * f });
  };

  return (
    <>
      <Group title={t("photo.placement")}>
        {!item || item.status !== "ready" ? (
          <Typography variant="body2" color="text.secondary">
            {t("photo.empty")}
          </Typography>
        ) : (
          <>
            <Paper sx={{ px: 2, py: 1.5, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 2, borderRadius: "16px", bgcolor: "var(--surface)" }}>
              <Typography variant="body2" noWrap sx={{ fontWeight: 500 }}>
                {item.name}
              </Typography>
              <Typography color="text.secondary" sx={{ ...labelSx, flex: "none" }}>
                {item.width}×{item.height}
                {item.via && item.via !== "browser" ? ` · ${item.via.toUpperCase()}` : ""}
              </Typography>
            </Paper>
            <LabeledSlider
              label={t("photo.zoom")}
              min={Math.log(MIN_ZOOM)}
              max={Math.log(MAX_ZOOM)}
              step={0.001}
              value={Math.log(item.transform.scale / base)}
              display={(v) => String(Math.round(Math.exp(v) * 100))}
              parse={(v) => Math.log(Number(v) / 100)}
              suffix="%"
              onChange={setZoom}
              onCommit={() => commit(item.id)}
              onReset={() => (setZoom(0), commit(item.id))}
            />
            <LabeledSlider
              label={t("photo.rotation")}
              min={-180}
              max={180}
              step={0.5}
              value={item.transform.rotation}
              suffix="°"
              onChange={(v) => setTransform(item.id, { rotation: normalizeAngle(v) })}
              onCommit={() => commit(item.id)}
              onReset={() => (setTransform(item.id, { rotation: 0 }), commit(item.id))}
            />
            <Stack direction="row" spacing={2}>
              <Box sx={{ flex: 1 }}>
                <LabeledSlider
                  label="X"
                  min={-800}
                  max={800}
                  value={Math.round(item.transform.cx - center.x)}
                  onChange={(v) => setTransform(item.id, { cx: center.x + v })}
                  onCommit={() => commit(item.id)}
                  onReset={() => (setTransform(item.id, { cx: center.x }), commit(item.id))}
                />
              </Box>
              <Box sx={{ flex: 1 }}>
                <LabeledSlider
                  label="Y"
                  min={-800}
                  max={800}
                  value={Math.round(item.transform.cy - center.y)}
                  onChange={(v) => setTransform(item.id, { cy: center.y + v })}
                  onCommit={() => commit(item.id)}
                  onReset={() => (setTransform(item.id, { cy: center.y }), commit(item.id))}
                />
              </Box>
            </Stack>
            {/* Equal widths: four columns, or 2 × 2 on phones where four would not fit "Reset" with its icon. */}
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", sm: "repeat(4, minmax(0, 1fr))" }, gap: 1, "& .MuiButton-root": { whiteSpace: "nowrap", paddingInline: 1 } }}>
              <Button variant="outlined" size="small" onClick={actions.fill}>{t("photo.fill")}</Button>
              <Button variant="outlined" size="small" onClick={actions.fit}>{t("photo.fit")}</Button>
              <Button variant="outlined" size="small" onClick={actions.center}>{t("photo.center")}</Button>
              <Button variant="outlined" size="small" onClick={actions.reset} startIcon={<RestartAltRounded />}>
                {t("common.reset")}
              </Button>
            </Box>
            <Checks checks={itemChecks(s, item)} />
          </>
        )}
      </Group>
      <Divider />
      <Group title={t("photo.background")}>
        <ColorPicker
          label={t("photo.backgroundHint")}
          value={background}
          colors={["#000000", "#ffffff", "#10182a", "#22c3e6", "#16a98f"]}
          onChange={(v) => useStore.setState({ background: v })}
        />
      </Group>
    </>
  );
}

function TextTab() {
  const t = useT();
  const s = useStore();
  const { text } = s;
  const tpl = selectTemplate(s);
  const weights = s.assets?.fonts.fonts ?? [];
  const checks = textChecks(s);
  const overflow = checks.some((c) => c.id === "overflow");
  const centerY = tpl?.text.centerY ?? 516.5;

  return (
    <>
      <Group
        title={t("text.title")}
        action={
          <Button size="small" onClick={resetText} startIcon={<RestartAltRounded />}>
            {t("common.reset")}
          </Button>
        }
      >
        <Box>
        <Typography component="label" htmlFor="event-name" sx={{ display: "block", fontSize: 14, color: "text.secondary", mb: 1 }}>
          {t("text.eventName")}
        </Typography>
        <TextField
          id="event-name"
          placeholder="BEIJING 2027"
          value={text.content}
          onChange={(e) => setText({ content: e.target.value })}
          fullWidth
          autoComplete="off"
          slotProps={{
            htmlInput: { maxLength: 48, spellCheck: false, style: { fontWeight: 500, fontSize: 17, letterSpacing: "0.02em" } },
          }}
        />
        </Box>
        <FormControlLabel control={<Switch checked={text.uppercase} onChange={(e) => setText({ uppercase: e.target.checked })} />} label={t("text.allCaps")} />
        <Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            {t("text.weight")}
          </Typography>
          <ToggleButtonGroup
            exclusive
            size="small"
            value={text.weight}
            onChange={(_, v) => v !== null && setText({ weight: v })}
            aria-label={t("text.weight")}
          >
            {weights.map((f) => (
              <ToggleButton key={f.weight} value={f.weight} sx={{ fontWeight: f.weight >= 700 ? 700 : 500 }}>
                {f.name}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Box>
        <LabeledSlider label={t("text.size")} min={14} max={64} step={0.25} value={text.size} suffix="px" onChange={(v) => setText({ size: v })} onReset={() => setText({ size: TEXT_DEFAULTS.size })} />
        <LabeledSlider
          label={t("text.letterSpacing")}
          min={0}
          max={24}
          step={0.5}
          value={text.letterSpacing}
          suffix="px"
          onChange={(v) => setText({ letterSpacing: v })}
          onReset={() => setText({ letterSpacing: TEXT_DEFAULTS.letterSpacing })}
        />
        <LabeledSlider
          label={t("text.verticalPosition")}
          min={tpl?.text.minY ?? 478}
          max={tpl?.text.maxY ?? 548}
          step={0.5}
          value={text.centerY}
          display={(v) => String(Math.round((v - centerY) * 10) / 10)}
          parse={(v) => Number(v) + centerY}
          onChange={(v) => setText({ centerY: v })}
          onReset={() => setText({ centerY })}
        />
        <ColorPicker label={t("text.color")} value={text.color} colors={["#ffffff", "#22c3e6", "#2fd3a8", "#ffd24a"]} onChange={(v) => setText({ color: v })} />
        <Checks checks={checks} />
        {overflow && (
          <Button variant="outlined" onClick={() => setText({ size: fitTextSize(s) })}>
            {t("text.autoFit")}
          </Button>
        )}
      </Group>
    </>
  );
}

function Preview() {
  const t = useT();
  const item = useStore(selectActive);
  return (
    <Group title={t("preview.title")}>
      <Stack direction="row" spacing={2} sx={{ alignItems: "flex-end" }}>
        <Stack spacing={1} sx={{ alignItems: "center" }}>
          <Paper sx={{ borderRadius: "20px", overflow: "hidden", lineHeight: 0, border: "1px solid var(--border)" }}>
            <BadgeCanvas item={item} size={200} radius={0} label={t("preview.output")} />
          </Paper>
          <Typography sx={{ ...labelSx, fontSize: 11 }}>
            {t("preview.outputCaption")}
          </Typography>
        </Stack>
        <Stack spacing={1.5} sx={{ alignItems: "center" }}>
          <Paper sx={{ borderRadius: "14px", overflow: "hidden", lineHeight: 0, border: "1px solid var(--border)" }}>
            <BadgeCanvas item={item} size={84} radius={0} label={t("preview.at", { n: 84 })} />
          </Paper>
          <Typography sx={{ ...labelSx, fontSize: 11 }}>
            84 px
          </Typography>
          <Paper sx={{ borderRadius: "9px", overflow: "hidden", lineHeight: 0, border: "1px solid var(--border)" }}>
            <BadgeCanvas item={item} size={42} radius={0} label={t("preview.at", { n: 42 })} />
          </Paper>
          <Typography sx={{ ...labelSx, fontSize: 11 }}>
            42 px
          </Typography>
        </Stack>
      </Stack>
    </Group>
  );
}

const shake = keyframes`
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-6px); }
  40% { transform: translateX(5px); }
  60% { transform: translateX(-3px); }
  80% { transform: translateX(2px); }
`;

function ExportTab() {
  const t = useT();
  const s = useStore();
  const item = selectActive(s);
  const ready = readyItems(s);
  const sel = readySelected(s);
  const [nudge, setNudge] = useState(false);
  useEffect(() => {
    if (!s.consentNudge) return;
    setNudge(true);
    const t = setTimeout(() => setNudge(false), 700);
    return () => clearTimeout(t);
  }, [s.consentNudge]);

  return (
    <>
      <Group title={t("export.title")}>
        <Paper sx={{ px: 2.5, py: 2, borderRadius: "20px", bgcolor: "var(--surface)", display: "flex", alignItems: "baseline", gap: 1.25 }}>
          <Typography variant="h2" sx={{ fontSize: 56, lineHeight: 1 }}>
            512
          </Typography>
          <Typography sx={{ fontSize: 16, fontWeight: 500, color: "text.secondary" }}>× 512 px · PNG</Typography>
        </Paper>
        <Paper
          sx={{
            px: 1.25,
            py: 0.75,
            borderRadius: "16px",
            bgcolor: "var(--surface)",
            outline: nudge ? "2px solid var(--accent)" : "2px solid transparent",
            animation: nudge ? `${shake} .5s` : undefined,
          }}
        >
          <FormControlLabel
            control={<Checkbox checked={s.rights} onChange={(e) => useStore.setState({ rights: e.target.checked })} />}
            label={<Typography variant="body2">{t("export.permission")}</Typography>}
          />
        </Paper>
        <Button variant="contained" size="large" startIcon={<DownloadRounded />} disabled={!item || item.status !== "ready" || s.busy} onClick={exportActive}>
          {s.busy ? t("export.rendering") : t("app.downloadPng")}
        </Button>
        {sel.length > 1 && (
          <Button variant="outlined" startIcon={<FolderZipOutlined />} disabled={s.busy} onClick={() => exportZip(sel)}>
            {t("export.selectedZip", { n: sel.length })}
          </Button>
        )}
        {ready.length > 1 && (
          <Button variant="outlined" startIcon={<FolderZipOutlined />} disabled={s.busy} onClick={() => exportZip(ready)}>
            {t("export.allZip", { n: ready.length })}
          </Button>
        )}
        <Typography variant="body2" color="text.secondary">
          {t("export.review")}
        </Typography>
        {ready.length > 1 && (
          <Accordion disableGutters variant="outlined">
            <AccordionSummary>
              <Typography sx={labelSx}>{t("export.zipNames")}</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Box component="ol" sx={{ m: 0, pl: 2.5, fontFamily: "monospace", fontSize: 11, wordBreak: "break-all" }}>
                {ready.map((i, n) => (
                  <li key={i.id}>{fileNameFor(s, i, n, ready.length)}</li>
                ))}
              </Box>
            </AccordionDetails>
          </Accordion>
        )}
      </Group>
    </>
  );
}

export function Inspector({ tab, onTab }: { tab: InspectorTab; onTab: (t: InspectorTab) => void }) {
  const t = useT();
  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0, overflow: "hidden" }}>
      <Tabs value={tab} onChange={(_, v) => onTab(v)} variant="fullWidth" sx={{ flex: "none", px: { xs: 2, md: 2.5 }, py: { xs: 1.5, md: 2 }, bgcolor: "var(--strip)", borderBottom: "1px solid var(--border)" }}>
        <Tab value="photo" label={t("tab.photo")} />
        <Tab value="text" label={t("tab.text")} />
        <Tab value="export" label={t("tab.export")} />
      </Tabs>
      <Box sx={{ flex: 1, overflow: "auto" }} role="tabpanel">
        {tab === "photo" && <PhotoTab />}
        {tab === "text" && (
          <>
            <TextTab />
            <Preview />
          </>
        )}
        {tab === "export" && (
          <>
            <ExportTab />
            <Preview />
          </>
        )}
      </Box>
    </Box>
  );
}
