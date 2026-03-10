import { useState, useEffect, useRef, useCallback } from "react";
import {
  Box,
  Typography,
  Button,
  Stack,
  Paper,
  IconButton,
  Chip,
  Fade,
} from "@mui/material";
import PlayArrowRoundedIcon from "@mui/icons-material/PlayArrowRounded";
import StopRoundedIcon from "@mui/icons-material/StopRounded";
import TimerRoundedIcon from "@mui/icons-material/TimerRounded";
import VolumeUpRoundedIcon from "@mui/icons-material/VolumeUpRounded";
import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";

const API_BASE = import.meta.env.VITE_API_BASE || "/api";

interface Estado {
  activo: boolean;
  intervalo: number;
  proxima_hora: string;
}

export default function App() {
  const [estado, setEstado] = useState<Estado>({
    activo: false,
    intervalo: 0,
    proxima_hora: "--:--:--",
  });
  const [loading, setLoading] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<string>("");
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchEstado = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/estado`);
      const data: Estado = await res.json();
      setEstado(data);
    } catch (err) {
      console.error("Error obteniendo estado:", err);
    }
  }, []);

  // Polling del estado cada 2 segundos
  useEffect(() => {
    fetchEstado();
    const id = setInterval(fetchEstado, 2000);
    return () => clearInterval(id);
  }, [fetchEstado]);

  // Countdown en tiempo real
  useEffect(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (!estado.activo || estado.proxima_hora === "--:--:--") {
      setCountdown("");
      return;
    }

    const calcCountdown = () => {
      const ahora = new Date();
      const [h, m, s] = estado.proxima_hora.split(":").map(Number);
      const proxima = new Date();
      proxima.setHours(h, m, s, 0);

      // Si la hora ya pasó, asumimos que es para mañana
      if (proxima.getTime() < ahora.getTime()) {
        proxima.setDate(proxima.getDate() + 1);
      }

      const diff = proxima.getTime() - ahora.getTime();
      if (diff <= 0) {
        setCountdown("00:00");
        return;
      }

      const mins = Math.floor(diff / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      setCountdown(
        `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`,
      );
    };

    calcCountdown();
    intervalRef.current = setInterval(calcCountdown, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [estado.activo, estado.proxima_hora]);

  const playAhora = async () => {
    setLoading("play");
    try {
      await fetch(`${API_BASE}/play-ahora`, { method: "POST" });
      await fetchEstado();
    } catch (err) {
      console.error("Error:", err);
    }
    setLoading(null);
  };

  const programar = async (minutos: number) => {
    setLoading(`prog-${minutos}`);
    try {
      await fetch(`${API_BASE}/programar/${minutos}`, { method: "POST" });
      await fetchEstado();
    } catch (err) {
      console.error("Error:", err);
    }
    setLoading(null);
  };

  const detener = async () => {
    setLoading("stop");
    try {
      await fetch(`${API_BASE}/detener`, { method: "POST" });
      await fetchEstado();
    } catch (err) {
      console.error("Error:", err);
    }
    setLoading(null);
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background:
          "linear-gradient(135deg, #0a0e1a 0%, #1a1040 50%, #0a0e1a 100%)",
        p: 2,
        position: "relative",
        overflow: "hidden",
        "&::before": {
          content: '""',
          position: "absolute",
          top: "-50%",
          left: "-50%",
          width: "200%",
          height: "200%",
          background:
            "radial-gradient(circle at 30% 50%, rgba(124,77,255,0.08) 0%, transparent 50%), radial-gradient(circle at 70% 50%, rgba(0,229,255,0.06) 0%, transparent 50%)",
          animation: "pulse 8s ease-in-out infinite alternate",
        },
        "@keyframes pulse": {
          "0%": { transform: "scale(1) rotate(0deg)" },
          "100%": { transform: "scale(1.1) rotate(5deg)" },
        },
      }}
    >
      <Fade in timeout={800}>
        <Paper
          elevation={0}
          sx={{
            maxWidth: 420,
            width: "100%",
            p: 4,
            borderRadius: 4,
            background: "rgba(19, 24, 41, 0.85)",
            backdropFilter: "blur(24px)",
            border: "1px solid rgba(124, 77, 255, 0.15)",
            position: "relative",
            zIndex: 1,
          }}
        >
          {/* Header */}
          <Stack alignItems="center" spacing={1} sx={{ mb: 4 }}>
            <Box
              sx={{
                width: 56,
                height: 56,
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "linear-gradient(135deg, #7c4dff 0%, #448aff 100%)",
                boxShadow: "0 8px 32px rgba(124, 77, 255, 0.3)",
                mb: 1,
              }}
            >
              <VolumeUpRoundedIcon sx={{ fontSize: 28, color: "#fff" }} />
            </Box>
            <Typography
              variant="h4"
              sx={{
                fontWeight: 800,
                background: "linear-gradient(135deg, #e0e0e0 0%, #7c4dff 100%)",
                backgroundClip: "text",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                letterSpacing: "-0.5px",
              }}
            >
              App Silencio
            </Typography>
            <Chip
              icon={<AccessTimeRoundedIcon sx={{ fontSize: 16 }} />}
              label={estado.activo ? "Activo" : "Inactivo"}
              size="small"
              color={estado.activo ? "success" : "default"}
              variant={estado.activo ? "filled" : "outlined"}
              sx={{ fontWeight: 600 }}
            />
          </Stack>

          {/* Próxima ejecución */}
          <Paper
            sx={{
              p: 3,
              mb: 3,
              borderRadius: 3,
              background: "rgba(124, 77, 255, 0.06)",
              border: "1px solid rgba(124, 77, 255, 0.12)",
              textAlign: "center",
            }}
          >
            <Typography
              variant="caption"
              sx={{
                color: "rgba(255,255,255,0.5)",
                textTransform: "uppercase",
                letterSpacing: 2,
                fontWeight: 600,
                fontSize: "0.7rem",
              }}
            >
              Próxima reproducción
            </Typography>
            <Typography
              variant="h3"
              sx={{
                fontWeight: 700,
                mt: 1,
                fontFamily: "'Inter', monospace",
                color: estado.activo ? "#7c4dff" : "rgba(255,255,255,0.2)",
                letterSpacing: 2,
              }}
            >
              {estado.proxima_hora}
            </Typography>
            {countdown && (
              <Fade in>
                <Stack
                  direction="row"
                  justifyContent="center"
                  alignItems="center"
                  spacing={0.5}
                  sx={{ mt: 1 }}
                >
                  <TimerRoundedIcon sx={{ fontSize: 14, color: "#00e5ff" }} />
                  <Typography
                    variant="body2"
                    sx={{ color: "#00e5ff", fontWeight: 600 }}
                  >
                    en {countdown}
                  </Typography>
                </Stack>
              </Fade>
            )}
            {estado.activo && estado.intervalo > 0 && (
              <Typography
                variant="body2"
                sx={{ color: "rgba(255,255,255,0.4)", mt: 1 }}
              >
                Intervalo: cada {estado.intervalo} min
              </Typography>
            )}
          </Paper>

          {/* Botón Play */}
          <Box sx={{ display: "flex", justifyContent: "center", mb: 3 }}>
            <IconButton
              onClick={playAhora}
              disabled={loading === "play"}
              sx={{
                width: 72,
                height: 72,
                background: "linear-gradient(135deg, #7c4dff 0%, #651fff 100%)",
                color: "#fff",
                boxShadow: "0 8px 32px rgba(124, 77, 255, 0.35)",
                transition: "all 0.3s ease",
                "&:hover": {
                  background:
                    "linear-gradient(135deg, #9c6fff 0%, #7c4dff 100%)",
                  transform: "scale(1.08)",
                  boxShadow: "0 12px 40px rgba(124, 77, 255, 0.5)",
                },
                "&:active": {
                  transform: "scale(0.95)",
                },
              }}
            >
              <PlayArrowRoundedIcon sx={{ fontSize: 40 }} />
            </IconButton>
          </Box>

          {/* Botones de intervalo */}
          <Typography
            variant="caption"
            sx={{
              color: "rgba(255,255,255,0.4)",
              textTransform: "uppercase",
              letterSpacing: 2,
              fontWeight: 600,
              fontSize: "0.65rem",
              display: "block",
              textAlign: "center",
              mb: 1.5,
            }}
          >
            Programar intervalo
          </Typography>
          <Stack direction="row" spacing={1.5} sx={{ mb: 3 }}>
            {[15, 30, 60].map((min) => (
              <Button
                key={min}
                fullWidth
                variant={
                  estado.activo && estado.intervalo === min
                    ? "contained"
                    : "outlined"
                }
                onClick={() => programar(min)}
                disabled={loading === `prog-${min}`}
                sx={{
                  py: 1.5,
                  borderRadius: 3,
                  fontWeight: 700,
                  fontSize: "1rem",
                  borderColor: "rgba(124, 77, 255, 0.3)",
                  color:
                    estado.activo && estado.intervalo === min
                      ? "#fff"
                      : "#7c4dff",
                  background:
                    estado.activo && estado.intervalo === min
                      ? "linear-gradient(135deg, #7c4dff 0%, #651fff 100%)"
                      : "transparent",
                  transition: "all 0.3s ease",
                  "&:hover": {
                    borderColor: "#7c4dff",
                    background:
                      estado.activo && estado.intervalo === min
                        ? "linear-gradient(135deg, #9c6fff 0%, #7c4dff 100%)"
                        : "rgba(124, 77, 255, 0.08)",
                    transform: "translateY(-2px)",
                  },
                }}
              >
                {min} min
              </Button>
            ))}
          </Stack>

          {/* Botón Detener */}
          <Button
            fullWidth
            variant="outlined"
            startIcon={<StopRoundedIcon />}
            onClick={detener}
            disabled={!estado.activo || loading === "stop"}
            sx={{
              py: 1.5,
              borderRadius: 3,
              fontWeight: 600,
              borderColor: "rgba(255, 82, 82, 0.4)",
              color: "#ff5252",
              transition: "all 0.3s ease",
              "&:hover": {
                borderColor: "#ff5252",
                background: "rgba(255, 82, 82, 0.08)",
              },
              "&.Mui-disabled": {
                borderColor: "rgba(255, 255, 255, 0.08)",
                color: "rgba(255, 255, 255, 0.15)",
              },
            }}
          >
            Detener
          </Button>
        </Paper>
      </Fade>
      <Typography
        variant="caption"
        sx={{
          position: "absolute",
          bottom: 16, //16 significa 16 pixeles desde abajo
          color: "rgba(255,255,255,0.25)",
          fontSize: "0.7rem",
          letterSpacing: 0.5,
          zIndex: 1,
        }}
      >
        Created by Unidad Informática — CESFAM Marta Ugarte
      </Typography>
    </Box>
  );
}
