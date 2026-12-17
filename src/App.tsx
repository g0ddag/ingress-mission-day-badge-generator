import DownloadRounded from "@mui/icons-material/DownloadRounded";
import UploadFileRounded from "@mui/icons-material/UploadFileRounded";
import Backdrop from "@mui/material/Backdrop";
import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import IconButton from "@mui/material/IconButton";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useColorScheme, useTheme } from "@mui/material/styles";
import { useEffect, useRef, useState } from "react";
import { EditorToolbar } from "./components/EditorToolbar";
import { ImageList } from "./components/ImageList";
import { Inspector, type InspectorTab } from "./components/Inspector";
import { Stage } from "./components/Stage";
import { ThemeModeSwitch } from "./components/ThemeModeSwitch";
import { Toasts } from "./components/Toasts";
import { actions } from "./lib/actions";
import { loadAssets } from "./lib/assets";
import { ACCEPT } from "./lib/decode";
import { exportActive } from "./lib/exporting";
import { addFiles, loadSample, moveActive, removeItems, selectActive, selectAll, selectTemplate, useStore } from "./lib/store";
import { labelSx } from "./components/Rule";
import { LanguageSwitch } from "./components/LanguageSwitch";
import { GlassActionButton } from "./components/liquid-glass/glass-action-button";
import { GlassButton } from "./components/liquid-glass/glass-button";
import { SIZE } from "./theme";
import { useT } from "./i18n";

const BASE = import.meta.env.BASE_URL;

export default function App() {
  const fileInput = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [tab, setTab] = useState<InspectorTab>("photo");
  const assets = useStore((s) => s.assets);
  const busy = useStore((s) => s.busy);
  const activeReady = useStore((s) => selectActive(s)?.status === "ready");
  const theme = useTheme();
  // The tab icon follows the theme in use: sunset by day, moonrise at night.
  const { mode, systemMode } = useColorScheme();
  const dark = (mode === "system" ? systemMode : mode) === "dark";
  useEffect(() => {
    document.querySelectorAll<HTMLLinkElement>('link[rel="icon"]').forEach((link) => {
      const png = link.type === "image/png";
      // The ?v= suffix makes browsers fetch a redrawn icon instead of the copy they keep; raise it when the icon changes.
      link.href = `${dark ? (png ? "/brand/favicon-48-dark.png" : "/favicon-dark.ico") : png ? "/brand/favicon-48.png" : "/favicon.ico"}?v=4`;
    });
  }, [dark]);
  const t = useT();
  // Three columns and text buttons only from lg (1200px); below that the editor column would be too narrow.
  const large = useMediaQuery(theme.breakpoints.up("lg"));

  const browse = () => fileInput.current?.click();
  const download = () => {
    if (!useStore.getState().rights) setTab("export");
    return exportActive();
  };

  // Template, fonts and metadata.
  useEffect(() => {
    loadAssets()
      .then((a) => {
        useStore.setState((s) => ({ assets: a, templateId: a.templates.some((t) => t.id === s.templateId) ? s.templateId : a.templates[0].id }));
        const s = useStore.getState();
        const tpl = selectTemplate(s);
        if (tpl && (s.text.centerY < tpl.text.minY || s.text.centerY > tpl.text.maxY)) useStore.setState({ text: { ...s.text, centerY: tpl.text.centerY } });
        // https://md.ingress.observer/?sample opens the editor with the sample photo loaded.
        const url = new URL(location.href);
        if (url.searchParams.has("sample")) {
          url.searchParams.delete("sample");
          history.replaceState(null, "", url.pathname + url.search + url.hash);
          if (!s.items.length) void loadSample();
        }
      })
      .catch((e) => setLoadError(e instanceof Error ? e.message : String(e)));
  }, []);

  // Drag & drop anywhere, and paste.
  useEffect(() => {
    let depth = 0;
    const hasFiles = (e: DragEvent) => !!e.dataTransfer && Array.from(e.dataTransfer.types).includes("Files");
    const enter = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      depth++;
      setDragging(true);
    };
    const over = (e: DragEvent) => {
      if (hasFiles(e)) e.preventDefault();
    };
    const leave = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      depth = Math.max(0, depth - 1);
      if (!depth) setDragging(false);
    };
    const drop = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      depth = 0;
      setDragging(false);
      void addFiles(e.dataTransfer!.files);
    };
    const paste = (e: ClipboardEvent) => {
      const files = Array.from(e.clipboardData?.files ?? []);
      if (files.length) {
        e.preventDefault();
        void addFiles(files);
      }
    };
    window.addEventListener("dragenter", enter);
    window.addEventListener("dragover", over);
    window.addEventListener("dragleave", leave);
    window.addEventListener("drop", drop);
    window.addEventListener("paste", paste);
    return () => {
      window.removeEventListener("dragenter", enter);
      window.removeEventListener("dragover", over);
      window.removeEventListener("dragleave", leave);
      window.removeEventListener("drop", drop);
      window.removeEventListener("paste", paste);
    };
  }, []);

  // Keyboard shortcuts (ignored while typing).
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      const typing = el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName));
      if (typing && !(el instanceof HTMLInputElement && (el.type === "range" || el.type === "checkbox"))) return;
      if (el?.getAttribute("role") === "slider" && e.key.startsWith("Arrow")) return;
      const mod = e.metaKey || e.ctrlKey;
      const k = e.key;
      let handled = true;
      if (mod && k.toLowerCase() === "z") e.shiftKey ? actions.redo() : actions.undo();
      else if (mod && k.toLowerCase() === "y") actions.redo();
      else if (mod && k.toLowerCase() === "o") browse();
      else if (mod && k.toLowerCase() === "s") void download();
      else if (mod && k.toLowerCase() === "a") selectAll(true);
      else if (mod) handled = false;
      else if (k === "Delete" || k === "Backspace") removeItems([...useStore.getState().selected]);
      else if (e.altKey && k === "ArrowUp") moveActive(-1);
      else if (e.altKey && k === "ArrowDown") moveActive(1);
      else if (k === "ArrowLeft") actions.move(e.shiftKey ? -10 : -1, 0);
      else if (k === "ArrowRight") actions.move(e.shiftKey ? 10 : 1, 0);
      else if (k === "ArrowUp") actions.move(0, e.shiftKey ? -10 : -1);
      else if (k === "ArrowDown") actions.move(0, e.shiftKey ? 10 : 1);
      else if (k === "+" || k === "=") actions.zoom(1.1);
      else if (k === "-" || k === "_") actions.zoom(1 / 1.1);
      else if (k === "[" || k === "{") actions.rotate(e.shiftKey ? -90 : -1);
      else if (k === "]" || k === "}") actions.rotate(e.shiftKey ? 90 : 1);
      else if (k.toLowerCase() === "f") actions.fill();
      else if (k.toLowerCase() === "g") actions.fit();
      else if (k.toLowerCase() === "c") actions.center();
      else if (k.toLowerCase() === "h") actions.flip("h");
      else if (k.toLowerCase() === "v") actions.flip("v");
      else handled = false;
      if (handled) e.preventDefault();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  const panel = { bgcolor: "background.paper", borderRadius: "20px", overflow: "hidden", minHeight: 0 } as const;
  // The button shows a check only for a file that was saved, so anything else has to count as a failure.
  const save = async () => {
    if (!(await download())) throw new Error("not saved");
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: { md: "100dvh" }, minHeight: "100dvh", p: { xs: 1.5, md: 2 }, gap: { xs: 1.5, md: 2 } }}>
      <Box component="header" sx={{ flex: "none", display: "flex", flexWrap: { xs: "wrap", sm: "nowrap" }, alignItems: "center", columnGap: { xs: 1, sm: 2 }, rowGap: 1.5, px: { xs: 0.5, md: 1 } }}>
        <Box component="img" src={`${BASE}brand/logo-256.webp`} alt="" sx={(t) => ({ width: 36, height: 36, flex: "none", ...t.applyStyles("dark", { display: "none" }) })} />
        <Box component="img" src={`${BASE}brand/logo-256-dark.webp`} alt="" sx={(t) => ({ display: "none", width: 36, height: 36, flex: "none", ...t.applyStyles("dark", { display: "block" }) })} />
        <Box sx={{ minWidth: 0, flex: 1, flexBasis: { xs: "calc(100% - 48px)", sm: "auto" } }}>
          <Typography component="h1" variant="h4" sx={{ fontSize: { xs: 18, md: 20 }, lineHeight: 1.25, letterSpacing: "-0.03em", textWrap: "balance" }}>
            Ingress Mission Day Badge Generator
          </Typography>
          <Typography variant="body2" color="textSecondary" noWrap sx={{ display: { xs: "none", lg: "block" }, lineHeight: 1.4 }}>
            {t("app.subtitle")}
          </Typography>
        </Box>
        <Box sx={{ flex: { xs: 1, sm: "none" } }} />
        <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 1, sm: 1.5 }, flex: "none", "& .MuiButton-root": { whiteSpace: "nowrap" } }}>
        <LanguageSwitch />
        <ThemeModeSwitch />
        {large ? (
          <GlassButton material="tinted" className="bg-neutral-200 text-neutral-900 dark:bg-neutral-800 dark:text-white" onClick={browse} icon={<UploadFileRounded />} iconPosition="start">
            {t("app.addImages")}
          </GlassButton>
        ) : (
          <Tooltip title={t("app.addImages")}>
            <IconButton onClick={browse} aria-label={t("app.addImages")} sx={{ width: SIZE.control, height: SIZE.control, bgcolor: "var(--surface)", borderRadius: 999 }}>
              <UploadFileRounded fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
        {large ? (
          <GlassActionButton material="tinted" className="bg-neutral-900 text-white dark:bg-white dark:text-neutral-900" onAction={save} disabled={!activeReady} icon={<DownloadRounded />} pendingLabel={t("export.rendering")} successLabel={t("toast.savedShort")} resetAfter={1800}>
            {t("app.downloadPng")}
          </GlassActionButton>
        ) : (
          <IconButton onClick={() => void download()} disabled={busy || !activeReady} aria-label={t("app.downloadPng")} sx={{ width: SIZE.control, height: SIZE.control, bgcolor: "primary.main", color: "primary.contrastText", borderRadius: 999, "&:hover": { bgcolor: "primary.dark", color: "primary.contrastText" } }}>
            <DownloadRounded fontSize="small" />
          </IconButton>
        )}
        </Box>
      </Box>

      {!assets ? (
        <Stack direction="row" spacing={2} sx={{ alignItems: "center", justifyContent: "center", flex: 1 }}>
          {loadError ? (
            <Typography color="error">{t("app.loadFailed", { error: loadError })}</Typography>
          ) : (
            <>
              <CircularProgress size={18} color="inherit" /> <Typography sx={labelSx}>{t("app.loading")}</Typography>
            </>
          )}
        </Stack>
      ) : (
        <Box
          component="main"
          sx={{
            flex: 1,
            minHeight: 0,
            display: "grid",
            gap: { xs: 1.5, md: 2 },
            // Phone: one column. Medium (900–1199px): image strip above the editor, settings on the right. Large: three columns.
            gridTemplateColumns: { xs: "1fr", md: "minmax(0,1fr) 340px", lg: "260px minmax(0,1fr) 340px", xl: "280px minmax(0,1fr) 360px" },
            gridTemplateRows: { md: "auto minmax(0,1fr)", lg: "minmax(0,1fr)" },
            gridTemplateAreas: { xs: '"list" "stage" "inspector"', md: '"list inspector" "stage inspector"', lg: '"list stage inspector"' },
          }}
        >
          <Box sx={{ ...panel, gridArea: "list" }}>
            <ImageList onAdd={browse} horizontal={!large} />
          </Box>
          <Box component="section" aria-label={t("app.editor")} sx={{ ...panel, gridArea: "stage", position: "relative", display: "flex", flexDirection: "column", minWidth: 0, minHeight: { xs: "min(112vw, 78vh)", md: 0 } }}>
            <Stage onEmptyClick={browse} />
            <EditorToolbar />
          </Box>
          <Box sx={{ ...panel, gridArea: "inspector" }}>
            <Inspector tab={tab} onTab={setTab} />
          </Box>
        </Box>
      )}

      <Stack component="footer" direction={{ xs: "column", sm: "row" }} spacing={1} sx={{ flex: "none", px: 1, justifyContent: "space-between" }}>
        <Typography sx={{ ...labelSx, fontSize: 12, fontWeight: 400 }}>
          {t("app.trademark")}
        </Typography>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", flex: "none" }}>
          <Link href={`https://github.com/ngaicde/ingress-mission-day-badge-generator/releases/tag/v${__APP_VERSION__}`} target="_blank" rel="noopener" color="textSecondary" underline="hover" sx={{ ...labelSx, fontSize: 12, fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" }}>
            v{__APP_VERSION__}
          </Link>
          <Link href="https://github.com/ngaicde/ingress-mission-day-badge-generator" target="_blank" rel="noopener" color="textSecondary" underline="hover" sx={{ ...labelSx, fontSize: 12, flex: "none" }}>
            {t("app.source")}
          </Link>
        </Stack>
      </Stack>

      <input
        ref={fileInput}
        type="file"
        accept={ACCEPT}
        multiple
        hidden
        onChange={(e) => {
          if (e.target.files) void addFiles(e.target.files);
          e.target.value = "";
        }}
      />

      <Backdrop open={dragging} sx={{ zIndex: (t) => t.zIndex.modal, pointerEvents: "none", bgcolor: "rgba(0,0,0,.6)" }}>
        <Box sx={{ px: 8, py: 6, textAlign: "center", bgcolor: "background.paper", borderRadius: "20px" }}>
          <UploadFileRounded sx={{ fontSize: 40, color: "var(--accent)" }} />
          <Typography variant="h3" sx={{ mt: 1, fontSize: 40 }}>
            {t("app.dropToAdd")}
          </Typography>
          <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
            {t("app.dropFormats")}
          </Typography>
        </Box>
      </Backdrop>
      <Toasts />
    </Box>
  );
}
