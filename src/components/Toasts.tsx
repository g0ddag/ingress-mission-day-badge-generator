import CheckCircleRounded from "@mui/icons-material/CheckCircleRounded";
import CloseRounded from "@mui/icons-material/CloseRounded";
import ErrorRounded from "@mui/icons-material/ErrorRounded";
import InfoRounded from "@mui/icons-material/InfoRounded";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Slide from "@mui/material/Slide";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { dismissToast, useStore } from "../lib/store";
import { useT } from "../i18n";

/** Stacked notifications (MUI's Snackbar shows one at a time; deletions need their own Undo). */
export function Toasts() {
  const tr = useT();
  const toasts = useStore((s) => s.toasts);
  return (
    <Stack
      spacing={1}
      role="status"
      data-layer="toasts"
      aria-live="polite"
      sx={{ position: "fixed", zIndex: (t) => t.zIndex.snackbar, right: 16, bottom: 16, left: { xs: 16, sm: "auto" }, maxWidth: { sm: 420 } }}
    >
      {toasts.map((t) => {
        const Icon = t.kind === "error" ? ErrorRounded : t.kind === "success" ? CheckCircleRounded : InfoRounded;
        return (
          <Slide key={t.id} direction="up" in mountOnEnter>
            <Box
              sx={(th) => ({
                display: "flex",
                alignItems: "center",
                gap: 1.25,
                pl: 2,
                pr: 1,
                py: 1,
                borderRadius: "20px",
                bgcolor: "background.paper",
                color: "text.primary",
                border: "1px solid var(--border)",
                boxShadow: "0 12px 32px rgba(16,24,40,.12)",
                ...th.applyStyles("dark", { boxShadow: "0 12px 32px rgba(0,0,0,.5)" }),
              })}
            >
              <Icon sx={{ fontSize: 20, color: t.kind === "error" ? "error.main" : t.kind === "success" ? "success.main" : "var(--accent)" }} />
              <Typography variant="body2" sx={{ flex: 1, fontWeight: 500, py: 0.75 }}>
                {t.text}
              </Typography>
              {t.action && (
                <Button
                  size="small"
                  onClick={() => {
                    t.action!.run();
                    dismissToast(t.id);
                  }}
                  variant="contained"
                >
                  {t.action.label}
                </Button>
              )}
              <IconButton size="small" aria-label={tr("toast.dismiss")} onClick={() => dismissToast(t.id)}>
                <CloseRounded fontSize="small" />
              </IconButton>
            </Box>
          </Slide>
        );
      })}
    </Stack>
  );
}
