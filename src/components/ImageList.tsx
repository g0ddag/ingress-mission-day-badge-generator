import AddRounded from "@mui/icons-material/AddRounded";
import CheckRounded from "@mui/icons-material/CheckRounded";
import CloseRounded from "@mui/icons-material/CloseRounded";
import DeleteOutlineRounded from "@mui/icons-material/DeleteOutlineRounded";
import ErrorOutlineRounded from "@mui/icons-material/ErrorOutlineRounded";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import CircularProgress from "@mui/material/CircularProgress";
import IconButton from "@mui/material/IconButton";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import Stack from "@mui/material/Stack";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { useRef, useState } from "react";
import { moveItem, removeItems, select, selectAll, useStore, type Item } from "../lib/store";
import { BadgeCanvas } from "./BadgeCanvas";
import { labelSx } from "./Rule";
import { combo, MOD, SHIFT } from "../lib/keys";
import { SIZE, TOUCH } from "../theme";
import { useT } from "../i18n";

/** A compact (phone) tile: the 64px badge plus 8px padding on each side. The add tile matches it. */
const THUMB = 80;

/**
 * Image list. Click selects, Cmd/Ctrl-click toggles, Shift-click selects a range,
 * the checkbox toggles. Drag a row (mouse or touch) or press Alt+↑/↓ to reorder:
 * the order is the ZIP numbering.
 */
export function ImageList({ onAdd, horizontal }: { onAdd: () => void; horizontal: boolean }) {
  const t = useT();
  const items = useStore((s) => s.items);
  const selected = useStore((s) => s.selected);
  const activeId = useStore((s) => s.activeId);
  const listRef = useRef<HTMLUListElement>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const pending = useRef<{ id: string; x: number; y: number; pointer: number; el: HTMLElement } | null>(null);
  const suppressClick = useRef(false);

  const allSelected = items.length > 0 && selected.length === items.length;
  const multi = selected.length > 1;

  const onPointerDown = (e: React.PointerEvent<HTMLElement>, id: string) => {
    if (e.button !== 0) return;
    if ((e.target as HTMLElement).closest("[data-no-drag]")) return;
    pending.current = { id, x: e.clientX, y: e.clientY, pointer: e.pointerId, el: e.currentTarget };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const p = pending.current;
    if (!p || e.pointerId !== p.pointer) return;
    if (!dragId) {
      if (Math.hypot(e.clientX - p.x, e.clientY - p.y) < 6) return;
      setDragId(p.id);
      p.el.setPointerCapture(e.pointerId);
    }
    e.preventDefault();
    const rows = Array.from(listRef.current!.querySelectorAll<HTMLElement>("[data-row-id]"));
    const from = rows.findIndex((el) => el.dataset.rowId === p.id);
    const pos = horizontal ? e.clientX : e.clientY;
    let to = from;
    rows.forEach((el, i) => {
      if (i === from) return;
      const r = el.getBoundingClientRect();
      const mid = horizontal ? r.left + r.width / 2 : r.top + r.height / 2;
      if (i < from && pos < mid) to = Math.min(to, i);
      if (i > from && pos > mid) to = Math.max(to, i);
    });
    if (to !== from) moveItem(from, to);
  };

  const endDrag = (e: React.PointerEvent) => {
    const p = pending.current;
    if (!p || e.pointerId !== p.pointer) return;
    if (dragId) {
      suppressClick.current = true;
      setTimeout(() => (suppressClick.current = false), 0);
    }
    pending.current = null;
    setDragId(null);
  };

  const onRowClick = (e: React.MouseEvent, id: string) => {
    if (suppressClick.current) return;
    select(id, e.shiftKey ? "range" : e.metaKey || e.ctrlKey ? "toggle" : "single");
  };

  const onRowKey = (e: React.KeyboardEvent, index: number) => {
    if (!e.altKey) return;
    const back = e.key === "ArrowUp" || e.key === "ArrowLeft";
    const fwd = e.key === "ArrowDown" || e.key === "ArrowRight";
    if (!back && !fwd) return;
    e.preventDefault();
    e.stopPropagation();
    moveItem(index, Math.max(0, Math.min(items.length - 1, index + (back ? -1 : 1))));
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0, overflow: "hidden" }}>
      <Stack direction="row" spacing={1} sx={{ alignItems: "center", px: { xs: 2, md: 2.5 }, py: { xs: 1.5, md: 2 }, mb: 1.5, bgcolor: "var(--strip)", borderBottom: "1px solid var(--border)" }}>
        <Typography variant="h5" sx={{ flex: 1, fontSize: { xs: 24, md: 28 } }}>
          {multi ? t("images.selected", { n: selected.length }) : t("images.title")}
        </Typography>
        {items.length > 1 && (
          <Tooltip title={allSelected ? t("images.selectNone") : t("images.selectAllKey", { key: combo(MOD, "A") })}>
            <Checkbox
              size="small"
              checked={allSelected}
              indeterminate={multi && !allSelected}
              onChange={() => selectAll(!allSelected)}
              slotProps={{ input: { "aria-label": allSelected ? t("images.selectNone") : t("images.selectAll") } }}
            />
          </Tooltip>
        )}
        {multi ? (
          <Tooltip title={t("images.delete_other", { n: selected.length })}>
            <IconButton size="small" onClick={() => removeItems([...selected])} aria-label={t("images.deleteSelected")} sx={{ bgcolor: "var(--surface)", borderRadius: 999 }}>
              <DeleteOutlineRounded fontSize="small" />
            </IconButton>
          </Tooltip>
        ) : null}
        {!multi && (
          <Box sx={{ ...labelSx, fontSize: 12, px: 1.25, py: 0.5, borderRadius: 999, bgcolor: "var(--surface)", whiteSpace: "nowrap" }}>
            {t("images.count_other", { n: items.length })}
          </Box>
        )}
      </Stack>

      <List
        ref={listRef}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        sx={{
          flex: 1,
          overflow: "auto",
          px: { xs: 1.5, md: 2 },
          pt: 0.5,
          pb: 2,
          display: "flex",
          flexDirection: horizontal ? "row" : "column",
          gap: 1.25,
        }}
      >
        {items.map((item, index) => (
          <Row
            key={item.id}
            item={item}
            index={index}
            active={item.id === activeId}
            selected={selected.includes(item.id)}
            showCheck={multi}
            dragging={dragId === item.id}
            compact={horizontal}
            onPointerDown={(e) => onPointerDown(e, item.id)}
            onClick={(e) => onRowClick(e, item.id)}
            onKeyDown={(e) => onRowKey(e, index)}
          />
        ))}
        <ListItem disablePadding sx={{ width: horizontal ? "auto" : "100%", flex: "none" }}>
          <Button
            fullWidth={!horizontal}
            variant="outlined"
            startIcon={horizontal ? undefined : <AddRounded />}
            onClick={onAdd}
            aria-label={t("app.addImages")}
            sx={{ borderStyle: "dashed", color: "text.secondary", ...(horizontal ? { width: THUMB, height: THUMB, minWidth: 0, p: 0, borderRadius: "20px" } : { minHeight: 52, borderRadius: 999 }) }}
          >
            {horizontal ? <AddRounded /> : t("app.addImages")}
          </Button>
        </ListItem>
      </List>
      {items.length > 1 && !horizontal && (
        <Typography sx={{ ...labelSx, fontSize: 13, fontWeight: 400, color: "text.secondary", px: 2.5, pb: 2 }}>
          {t("images.reorderHint", { mod: MOD, shift: SHIFT })}
        </Typography>
      )}
    </Box>
  );
}

const ext = (name: string) => (name.includes(".") ? name.split(".").pop()!.slice(0, 4).toUpperCase() : "IMG");

function Row(p: {
  item: Item;
  index: number;
  active: boolean;
  selected: boolean;
  showCheck: boolean;
  dragging: boolean;
  compact: boolean;
  onPointerDown: (e: React.PointerEvent<HTMLElement>) => void;
  onClick: (e: React.MouseEvent) => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
}) {
  const { item } = p;
  const t = useT();
  const size = p.compact ? 64 : 52;
  const thumb =
    item.status === "ready" ? (
      <BadgeCanvas item={item} size={size} radius={12} label={t("images.badgeFor", { name: item.name })} />
    ) : (
      <Box sx={{ width: size, height: size, borderRadius: "12px", display: "grid", placeItems: "center", bgcolor: "rgba(127,127,127,.15)" }}>
        {item.status === "loading" ? <CircularProgress size={18} color="inherit" /> : <ErrorOutlineRounded color="error" />}
      </Box>
    );
  const number = String(p.index + 1).padStart(2, "0");

  return (
    <ListItem
      data-row-id={item.id}
      disablePadding
      onPointerDown={p.onPointerDown}
      sx={{
        flex: "none",
        width: p.compact ? "auto" : "100%",
        position: "relative",
        borderRadius: "20px",
        touchAction: "none",
        transition: "transform .2s, box-shadow .2s",
        ...(p.dragging && { transform: "scale(1.03)", boxShadow: "0 16px 40px rgba(0,0,0,.3)", zIndex: 2 }),
        "&:hover .row-delete": { opacity: 1 },
      }}
    >
      <ListItemButton
        selected={p.selected}
        onClick={p.onClick}
        onKeyDown={p.onKeyDown}
        aria-current={p.active}
        title={item.error ?? t("images.dragToReorder", { name: item.name })}
        sx={(t) => ({
          gap: p.compact ? 0 : 1.25,
          // Right padding reserves room for the delete button, which sits inside the card.
          p: p.compact ? 1 : "12px 42px 12px 12px",
          borderRadius: "20px",
          bgcolor: "var(--surface)",
          cursor: p.dragging ? "grabbing" : "grab",
          flexDirection: p.compact ? "column" : "row",
          outline: p.active ? `2px solid ${(t.vars ?? t).palette.primary.main}` : "2px solid transparent",
          outlineOffset: 2,
          transition: "outline-color .15s, filter .15s",
          "&:hover": { bgcolor: "var(--surface)", borderColor: "var(--border)" },
          "&.Mui-selected, &.Mui-selected:hover": { bgcolor: (t.vars ?? t).palette.action.selected },
        })}
      >
        {!p.compact && (
          <>
            <Box sx={{ flex: "none", width: 34, textAlign: "center" }}>
              <Typography sx={{ fontWeight: 600, fontSize: 21, lineHeight: 1.15, fontVariantNumeric: "tabular-nums" }}>{number}</Typography>
              <Typography sx={{ fontSize: 12, color: "text.secondary", mt: 0.25 }}>{ext(item.name)}</Typography>
            </Box>
            <Box sx={{ alignSelf: "stretch", width: "1.5px", bgcolor: "text.primary", opacity: 0.25, my: 0.5 }} />
            <Box sx={{ flex: 1, minWidth: 0 }}>
              {/* Up to two lines, breaking at - _ . before mid-word, so names stay readable in the narrow column. */}
              <Typography
                sx={{ fontWeight: 600, fontSize: 14, lineHeight: 1.3, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", overflowWrap: "anywhere" }}
              >
                {item.name.replace(/\.[^.]+$/, "").replace(/([-_.])/g, "$1\u200B")}
              </Typography>
              <Typography noWrap sx={{ fontSize: 12, mt: 0.25, color: item.status === "error" ? "error.main" : "text.secondary", fontVariantNumeric: "tabular-nums" }}>
                {item.status === "ready" ? `${item.width}×${item.height}` : item.status === "error" ? item.error : t("images.decoding")}
              </Typography>
            </Box>
          </>
        )}
        <Box sx={{ position: "relative", flex: "none", lineHeight: 0 }}>
          {thumb}
          {(p.showCheck || p.compact) && (
            <Checkbox
              size="small"
              checked={p.selected}
              data-no-drag
              icon={<Box sx={{ width: 18, height: 18, borderRadius: 999, border: "2px solid #fff", bgcolor: "rgba(0,0,0,.35)" }} />}
              checkedIcon={
                <Box sx={{ width: 18, height: 18, borderRadius: 999, bgcolor: "var(--accent)", display: "grid", placeItems: "center" }}>
                  <CheckRounded sx={{ fontSize: 14, color: "primary.contrastText" }} />
                </Box>
              }
              onClick={(e) => {
                e.stopPropagation();
                select(item.id, "toggle");
              }}
              slotProps={{ input: { "aria-label": t("images.selectOne", { name: item.name }) } }}
              // Touch: a 36px hit area around the same 18px dot.
              sx={{ position: "absolute", top: 4, right: 4, p: 0.25, [TOUCH]: { top: -5, right: -5, p: "9px" } }}
            />
          )}
          {p.compact && (
            <Box sx={{ position: "absolute", bottom: 4, left: 4, px: 0.75, borderRadius: 999, fontSize: 11, fontWeight: 600, lineHeight: "18px", bgcolor: "rgba(18,18,18,.75)", color: "#fff" }}>
              {number}
            </Box>
          )}
        </Box>
      </ListItemButton>
      {!p.compact && (
        <IconButton
          className="row-delete"
          size="small"
          aria-label={t("images.remove", { name: item.name })}
          onClick={() => removeItems([item.id])}
          data-no-drag
          sx={{
            position: "absolute",
            top: "50%",
            right: 8,
            transform: "translateY(-50%)",
            width: 32,
            height: 32,
            [TOUCH]: { width: SIZE.touch, height: SIZE.touch },
            borderRadius: 999,
            color: "text.secondary",
            opacity: { xs: 1, md: p.active ? 1 : 0.55 },
            transition: "opacity .15s, background-color .15s, color .15s",
            "&:hover, &:focus-visible": { opacity: 1, bgcolor: "error.main", color: "#fff" },
          }}
        >
          <CloseRounded sx={{ fontSize: 18 }} />
        </IconButton>
      )}
    </ListItem>
  );
}
