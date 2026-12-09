import Box from "@mui/material/Box";
import InputBase from "@mui/material/InputBase";
import Slider from "@mui/material/Slider";
import Typography from "@mui/material/Typography";
import { useEffect, useState } from "react";
import { useT } from "../i18n";

type Props = {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  display?: (v: number) => string;
  parse?: (s: string) => number;
  onChange: (v: number) => void;
  onCommit?: () => void;
  onReset?: () => void;
};

/** Slider with a label and an editable value box. Double-click the label to reset. */
export function LabeledSlider(p: Props) {
  const t = useT();
  const fmt = (v: number) => (p.display ? p.display(v) : String(Math.round(v * 100) / 100));
  const [draft, setDraft] = useState(fmt(p.value));
  const [editing, setEditing] = useState(false);
  useEffect(() => {
    if (!editing) setDraft(fmt(p.value));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.value, editing]);

  const commitDraft = () => {
    setEditing(false);
    const n = p.parse ? p.parse(draft) : Number(draft);
    if (Number.isFinite(n)) {
      p.onChange(Math.min(p.max, Math.max(p.min, n)));
      p.onCommit?.();
    }
  };

  return (
    <Box>
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Typography
          variant="body2"
          color="text.secondary"
          onDoubleClick={p.onReset}
          title={p.onReset ? t("slider.resetHint") : undefined}
          sx={{ userSelect: "none", cursor: p.onReset ? "pointer" : "default" }}
        >
          {p.label}
        </Typography>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 0.5,
            px: 1.25,
            height: 30,
            borderRadius: 999,
            bgcolor: "var(--surface)",
            outline: "1.5px solid transparent",
            "&:focus-within": { outlineColor: "currentColor" },
          }}
        >
          <InputBase
            value={draft}
            onFocus={() => setEditing(true)}
            onChange={(e) => setDraft(e.target.value.replace(/[^\d.\-]/g, ""))}
            onBlur={commitDraft}
            onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
            slotProps={{ input: { "aria-label": t("slider.value", { label: p.label }), inputMode: "decimal", style: { textAlign: "right" } } }}
            sx={{ width: 50, fontSize: 13, fontWeight: 500, fontVariantNumeric: "tabular-nums" }}
          />
          {p.suffix && (
            <Typography variant="caption" color="text.secondary">
              {p.suffix}
            </Typography>
          )}
        </Box>
      </Box>
      <Slider
        value={p.value}
        min={p.min}
        max={p.max}
        step={p.step ?? 1}
        onChange={(_, v) => p.onChange(v as number)}
        onChangeCommitted={() => p.onCommit?.()}
        aria-label={p.label}
        sx={{ mt: 0.25 }}
      />
    </Box>
  );
}
