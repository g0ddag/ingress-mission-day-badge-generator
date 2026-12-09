import Alert from "@mui/material/Alert";
import Stack from "@mui/material/Stack";
import type { Check } from "../lib/scene";

export function Checks({ checks }: { checks: Check[] }) {
  if (!checks.length) return null;
  return (
    <Stack spacing={1}>
      {checks.map((c) => (
        <Alert key={c.id} severity={c.level === "ok" ? "success" : c.level === "warn" ? "warning" : "error"} variant="outlined" sx={{ py: 0.25 }}>
          <strong>{c.label}</strong>
          {c.detail && <div style={{ opacity: 0.8 }}>{c.detail}</div>}
        </Alert>
      ))}
    </Stack>
  );
}
