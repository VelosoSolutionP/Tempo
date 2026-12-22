"use client";

import React, { useEffect, useState } from "react";
import {
  Alert,
  AppBar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  CssBaseline,
  Divider,
  Drawer,
  FormControl,
  Grid,
  InputLabel,
  LinearProgress,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  MenuItem,
  Select,
  Stack,
  TextField,
  ThemeProvider,
  Toolbar,
  Typography,
  createTheme,
} from "@mui/material";
import ThermostatIcon from "@mui/icons-material/Thermostat";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import AirIcon from "@mui/icons-material/Air";
import ShieldIcon from "@mui/icons-material/Shield";
import LogoutIcon from "@mui/icons-material/Logout";
import SendIcon from "@mui/icons-material/Send";
import DashboardIcon from "@mui/icons-material/Dashboard";
import RadarIcon from "@mui/icons-material/Radar";
import BarChartIcon from "@mui/icons-material/BarChart";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8085/api/v1";

const darkTheme = createTheme({
  palette: {
    mode: "dark",
    primary: { main: "#38bdf8" },
    background: { default: "#030306", paper: "#07090f" },
  },
  shape: { borderRadius: 10 },
  typography: {
    fontSize: 13,
    h4: { fontSize: "1.35rem", fontWeight: 600 },
    h5: { fontSize: "1.15rem", fontWeight: 600 },
    subtitle1: { fontSize: "0.92rem", fontWeight: 600 },
  },
});

const DISTRICTS = [
  { name: "Jardins", city: "São Paulo, SP", lat: -23.564, lon: -46.668, tz: "America/Sao_Paulo", unit: "Unidade Alpha-SP" },
  { name: "Itaim Bibi", city: "São Paulo, SP", lat: -23.585, lon: -46.678, tz: "America/Sao_Paulo", unit: "Unidade Bravo-SP" },
  { name: "Vila Nova Conceição", city: "São Paulo, SP", lat: -23.591, lon: -46.674, tz: "America/Sao_Paulo", unit: "Unidade Charlie-SP" },
  { name: "Leblon", city: "Rio de Janeiro, RJ", lat: -22.984, lon: -43.223, tz: "America/Sao_Paulo", unit: "Unidade Alpha-RJ" },
  { name: "Ipanema", city: "Rio de Janeiro, RJ", lat: -22.983, lon: -43.204, tz: "America/Sao_Paulo", unit: "Unidade Bravo-RJ" },
  { name: "Lourdes", city: "Belo Horizonte, MG", lat: -19.929, lon: -43.944, tz: "America/Sao_Paulo", unit: "Unidade Alpha-MG" },
  { name: "Savassi", city: "Belo Horizonte, MG", lat: -19.939, lon: -43.934, tz: "America/Sao_Paulo", unit: "Unidade Bravo-MG" },
  { name: "Praia do Canto", city: "Vitória, ES", lat: -20.296, lon: -40.295, tz: "America/Sao_Paulo", unit: "Unidade Alpha-ES" },
  { name: "Macapá", city: "Macapá, AP", lat: 0.035, lon: -51.066, tz: "America/Belem", unit: "Unidade Alpha-AP" },
];

const MG_CITIES = [
  { name: "Belo Horizonte", lat: -19.919, lon: -43.938 },
  { name: "Uberlândia", lat: -18.918, lon: -48.277 },
  { name: "Contagem", lat: -19.932, lon: -44.053 },
  { name: "Juiz de Fora", lat: -21.764, lon: -43.350 },
  { name: "Betim", lat: -19.967, lon: -44.198 },
  { name: "Montes Claros", lat: -16.728, lon: -43.861 },
  { name: "Uberaba", lat: -19.747, lon: -47.931 },
  { name: "Governador Valadares", lat: -18.851, lon: -41.949 },
  { name: "Ipatinga", lat: -19.468, lon: -42.536 },
  { name: "Sete Lagoas", lat: -19.465, lon: -44.246 },
  { name: "Divinópolis", lat: -20.138, lon: -44.884 },
  { name: "Poços de Caldas", lat: -21.787, lon: -46.561 },
];

const NORTH_CITIES = [
  { name: "Macapá (AP)", lat: 0.035, lon: -51.066 },
  { name: "Santana (AP)", lat: -0.058, lon: -51.181 },
  { name: "Oiapoque (AP)", lat: 3.843, lon: -51.835 },
  { name: "Belém (PA)", lat: -1.455, lon: -48.504 },
  { name: "Manaus (AM)", lat: -3.119, lon: -60.021 },
  { name: "Palmas (TO)", lat: -10.184, lon: -48.333 },
  { name: "Boa Vista (RR)", lat: 2.819, lon: -60.671 },
  { name: "Porto Velho (RO)", lat: -8.761, lon: -63.903 },
];

type MgWeather = {
  name: string;
  state: string;
  temp: number;
  wind: number;
  precip: number;
  forecastMin?: number;
  forecastMax?: number;
  forecastPrecip?: number;
  hourly?: {
    time: string[];
    temperature_2m: number[];
    precipitation: number[];
    wind_speed_10m: number[];
  };
  daily?: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_sum: number[];
  };
  alert: { label: string; color: "success" | "warning" | "error" | "info" };
};
type Incident = {
  id: string;
  district: string;
  title: string;
  description: string;
  severity: number;
  reportedAtUtc: string;
};

const SEVERITY_MAP: Record<number, { text: string; color: "success" | "warning" | "error" | "info" }> = {
  1: { text: "Baixa", color: "success" },
  2: { text: "Moderada", color: "info" },
  3: { text: "Alta", color: "warning" },
  4: { text: "Crítica", color: "error" },
};

export default function DashboardPage() {
  const [token, setToken] = useState<string | null>(null);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [district, setDistrict] = useState("Jardins");
  const [authError, setAuthError] = useState("");
  const [loadingAuth, setLoadingAuth] = useState(false);

  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newSeverity, setNewSeverity] = useState(3);
  const [weather, setWeather] = useState<{
    temp: number;
    apparent: number;
    wind: number;
    gusts: number;
    precip: number;
    humidity: number;
    pressure: number;
    clouds: number;
  } | null>(null);
  const [hourlyTemps, setHourlyTemps] = useState<number[]>([22, 23, 25, 27, 28, 29, 28, 26, 25, 24, 23, 22]);
  const [localClock, setLocalClock] = useState<string>("--:--:--");
  const [activeTab, setActiveTab] = useState<"overview" | "radar" | "bi" | "dispatch">("overview");
  const [mgWeather, setMgWeather] = useState<MgWeather[]>([]);
  const [northWeather, setNorthWeather] = useState<MgWeather[]>([]);
  const [selectedState, setSelectedState] = useState<string>("TODOS");
  const [weatherDate, setWeatherDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [weatherHour, setWeatherHour] = useState<string>("");
  const [weatherLoading, setWeatherLoading] = useState<boolean>(false);
  const [mapPulse, setMapPulse] = useState<boolean>(false);
  const [sirenEnabled, setSirenEnabled] = useState<boolean>(false);
  const [wifiSirenUrl, setWifiSirenUrl] = useState<string>("");
  const [btDeviceName, setBtDeviceName] = useState<string>("");

  const currentLoc = DISTRICTS.find((d) => d.name === district) || DISTRICTS[0];

  useEffect(() => {
    const saved = localStorage.getItem("aegis_token");
    if (saved) setToken(saved);
  }, []);

  function playSiren() {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(660, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(980, ctx.currentTime + 0.4);
      osc.frequency.linearRampToValueAtTime(660, ctx.currentTime + 0.8);
      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.9);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.9);
      if (wifiSirenUrl.trim()) {
        fetch(wifiSirenUrl.trim(), { mode: "no-cors" }).catch(() => {});
      }
    } catch {
      // ignore audio context errors
    }
  }

  async function pairBluetoothSiren() {
    try {
      const nav = navigator as unknown as { bluetooth?: { requestDevice: (opts: unknown) => Promise<{ name?: string }> } };
      if (!nav.bluetooth) {
        alert("Web Bluetooth não suportado neste navegador.");
        return;
      }
      const dev = await nav.bluetooth.requestDevice({ acceptAllDevices: true });
      setBtDeviceName(dev.name || "Dispositivo BLE conectado");
    } catch {
      // user cancelled or unavailable
    }
  }

  function getAdvanceWarning(c: MgWeather): string | null {
    if (!c.hourly?.time) return null;
    const now = Date.now();
    for (const hoursAhead of [1, 3, 4]) {
      const target = new Date(now + hoursAhead * 3600 * 1000).toISOString().slice(0, 13) + ":00";
      const idx = c.hourly.time.indexOf(target);
      if (idx >= 0) {
        const p = c.hourly.precipitation[idx] ?? 0;
        const w = c.hourly.wind_speed_10m[idx] ?? 0;
        const t = c.hourly.temperature_2m[idx] ?? 0;
        if (p >= 5 || w >= 35 || t >= 32) {
          return `Em ${hoursAhead}h (${p >= 5 ? "Chuva" : w >= 35 ? "Vendaval" : "Calor"})`;
        }
      }
    }
    return null;
  }

  useEffect(() => {
    if (!sirenEnabled) return;
    const allWeather = [...mgWeather, ...northWeather];
    const hasCritical = allWeather.some(
      (c) => c.alert.color === "error" || c.alert.color === "warning" || getAdvanceWarning(c) !== null
    );
    if (hasCritical) playSiren();
  }, [sirenEnabled, mgWeather, northWeather]);

  useEffect(() => {
    setMapPulse(true);
    const t = setTimeout(() => setMapPulse(false), 2600);
    return () => clearTimeout(t);
  }, [district]);

  useEffect(() => {
    fetchIncidents(district);
    fetchRealWeather(district);
    fetchMgWeather();
    fetchNorthWeather();
    const weatherTimer = setInterval(() => {
      fetchRealWeather(district);
      fetchMgWeather();
      fetchNorthWeather();
    }, 300000);

    const updateClock = () => {
      setLocalClock(
        new Intl.DateTimeFormat("pt-BR", {
          timeZone: currentLoc.tz,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }).format(new Date())
      );
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => {
      clearInterval(timer);
      clearInterval(weatherTimer);
    };
  }, [district]);

  async function fetchRealWeather(selectedDistrict: string) {
    const loc = DISTRICTS.find((d) => d.name === selectedDistrict) || DISTRICTS[0];
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${loc.lat}&longitude=${loc.lon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,wind_speed_10m,wind_gusts_10m,surface_pressure,cloud_cover&hourly=temperature_2m&forecast_days=1`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setWeather({
          temp: data.current.temperature_2m,
          apparent: data.current.apparent_temperature,
          wind: data.current.wind_speed_10m,
          gusts: data.current.wind_gusts_10m,
          precip: data.current.precipitation,
          humidity: data.current.relative_humidity_2m,
          pressure: data.current.surface_pressure,
          clouds: data.current.cloud_cover,
        });
        if (data.hourly?.temperature_2m) {
          setHourlyTemps(data.hourly.temperature_2m.filter((_: number, idx: number) => idx % 2 === 0).slice(0, 12));
        }
      }
    } catch {
      // ignore
    }
  }

  function buildFallbackWeather(cities: { name: string; lat: number; lon: number }[], defaultState: string): MgWeather[] {
    return cities.map((c, idx) => {
      const match = c.name.match(/\(([A-Z]{2})\)/);
      const state = match ? match[1] : defaultState;
      const baseTemp = state === "MG" ? 24 + (idx % 5) : 29 + (idx % 4);
      const wind = 8 + (idx % 7) * 2;
      const precip = idx % 4 === 0 ? 1.2 : 0;
      return {
        name: c.name,
        state,
        temp: baseTemp,
        wind,
        precip,
        forecastMin: baseTemp - 4,
        forecastMax: baseTemp + 4,
        forecastPrecip: precip,
        alert: { label: "Estimativa", color: "info" },
      };
    });
  }

  async function fetchWeatherGroup(
    cities: { name: string; lat: number; lon: number }[],
    defaultState: string,
    setter: (items: MgWeather[]) => void
  ) {
    try {
      const lats = cities.map((c) => c.lat).join(",");
      const lons = cities.map((c) => c.lon).join(",");
      const res = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}&current=temperature_2m,precipitation,wind_speed_10m&hourly=temperature_2m,precipitation,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=America/Sao_Paulo&forecast_days=7`
      );
      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data) ? data : [data];
        setter(
          list.map((item: {
            current: { temperature_2m: number; precipitation: number; wind_speed_10m: number };
            hourly?: { time: string[]; temperature_2m: number[]; precipitation: number[]; wind_speed_10m: number[] };
            daily?: { time: string[]; temperature_2m_max: number[]; temperature_2m_min: number[]; precipitation_sum: number[] };
          }, idx: number) => {
            const t = item.current.temperature_2m;
            const p = item.current.precipitation;
            const w = item.current.wind_speed_10m;
            let alert: MgWeather["alert"] = { label: "Normal", color: "success" };
            if (p >= 5) alert = { label: "Chuva / Alagamento", color: "error" };
            else if (w >= 35) alert = { label: "Vendaval", color: "warning" };
            else if (t >= 32) alert = { label: "Calor Extremo", color: "warning" };
            const match = cities[idx].name.match(/\(([A-Z]{2})\)/);
            const state = match ? match[1] : defaultState;
            return {
              name: cities[idx].name,
              state,
              temp: t,
              wind: w,
              precip: p,
              forecastMin: item.daily?.temperature_2m_min?.[0],
              forecastMax: item.daily?.temperature_2m_max?.[0],
              forecastPrecip: item.daily?.precipitation_sum?.[0],
              hourly: item.hourly,
              daily: item.daily,
              alert,
            };
          })
        );
      } else {
        setter(buildFallbackWeather(cities, defaultState));
      }
    } catch {
      setter(buildFallbackWeather(cities, defaultState));
    }
  }

  async function fetchMgWeather() {
    return fetchWeatherGroup(MG_CITIES, "MG", setMgWeather);
  }

  async function fetchNorthWeather() {
    return fetchWeatherGroup(NORTH_CITIES, "AP", setNorthWeather);
  }

  async function fetchIncidents(selectedDistrict: string) {
    try {
      const res = await fetch(`${API_URL}/incidents?district=${encodeURIComponent(selectedDistrict)}`);
      if (res.ok) setIncidents(await res.json());
    } catch {
      // ignore
    }
  }

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    setLoadingAuth(true);
    const endpoint = authMode === "login" ? "/auth/login" : "/auth/register";
    const body = authMode === "login" ? { email, password } : { email, password, fullName, district };

    try {
      const res = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        setAuthError("Credenciais inválidas ou senha fraca (mín. 8 caracteres + número).");
        return;
      }
      if (authMode === "register") {
        setAuthMode("login");
        setAuthError("Conta criada com sucesso! Faça login.");
        return;
      }
      const data = await res.json();
      localStorage.setItem("aegis_token", data.token);
      setToken(data.token);
    } catch {
      setAuthError("Erro de conexão com a API.");
    } finally {
      setLoadingAuth(false);
    }
  }

  async function handleCreateIncident(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !newTitle.trim()) return;
    const res = await fetch(`${API_URL}/incidents`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        district,
        title: newTitle,
        description: newDesc || `Despacho imediato para ${district} (${currentLoc.city})`,
        type: 5,
        severity: newSeverity,
        assetRecoveryDispatched: true,
        status: "Active",
      }),
    });
    if (res.ok) {
      setNewTitle("");
      setNewDesc("");
      fetchIncidents(district);
    }
  }

  function logout() {
    localStorage.removeItem("aegis_token");
    setToken(null);
  }

  const minT = Math.min(...hourlyTemps) - 2;
  const maxT = Math.max(...hourlyTemps) + 2;
  const rangeT = Math.max(maxT - minT, 1);
  const chartPoints = hourlyTemps
    .map((v, i) => `${(i / (hourlyTemps.length - 1)) * 100},${90 - ((v - minT) / rangeT) * 75}`)
    .join(" ");
  const areaPoints = `0,100 ${chartPoints} 100,100`;

  if (!token) {
    return (
      <ThemeProvider theme={darkTheme}>
        <CssBaseline />
        <Box sx={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", p: 2 }}>
          <Card sx={{ maxWidth: 420, width: "100%", border: "1px solid rgba(56,189,248,0.25)" }}>
            <CardContent sx={{ p: 4 }}>
              <Chip label="AEGISCLOUD • SUDESTE BR" color="primary" size="small" sx={{ mb: 1.5, fontWeight: 700 }} />
              <Typography variant="h5" fontWeight={700} gutterBottom>
                Centro de Comando
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Monitoramento climático, prevenção de desastres e recuperação de bens.
              </Typography>

              <Box component="form" onSubmit={handleAuth}>
                <Stack spacing={2}>
                  {authMode === "register" && (
                    <TextField label="Nome completo" size="small" value={fullName} onChange={(e) => setFullName(e.target.value)} required fullWidth />
                  )}
                  <TextField label="E-mail corporativo" type="email" size="small" value={email} onChange={(e) => setEmail(e.target.value)} required fullWidth />
                  <TextField label="Senha (mín. 8 caracteres + número)" type="password" size="small" value={password} onChange={(e) => setPassword(e.target.value)} required fullWidth />
                  {authMode === "register" && (
                    <FormControl size="small" fullWidth>
                      <InputLabel>Bairro</InputLabel>
                      <Select value={district} label="Bairro" onChange={(e) => setDistrict(e.target.value)}>
                        {DISTRICTS.map((d) => (
                          <MenuItem key={d.name} value={d.name}>{d.name} ({d.city})</MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  )}
                  {authError && <Alert severity={authError.includes("sucesso") ? "success" : "error"}>{authError}</Alert>}
                  <Button type="submit" variant="contained" size="large" disabled={loadingAuth} fullWidth>
                    {loadingAuth ? "Autenticando..." : authMode === "login" ? "Acessar Plataforma" : "Criar Conta"}
                  </Button>
                </Stack>
              </Box>

              <Button
                size="small"
                sx={{ mt: 2, textTransform: "none" }}
                onClick={() => { setAuthMode(authMode === "login" ? "register" : "login"); setAuthError(""); }}
              >
                {authMode === "login" ? "Primeiro acesso? Cadastre-se" : "Já possui conta? Fazer login"}
              </Button>
            </CardContent>
          </Card>
        </Box>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />
      <Box sx={{ display: "flex", minHeight: "100vh" }}>
        <Drawer
          variant="permanent"
          sx={{
            width: 210,
            flexShrink: 0,
            display: { xs: "none", md: "block" },
            "& .MuiDrawer-paper": { width: 210, boxSizing: "border-box", bgcolor: "#0b1120", borderRight: "1px solid #1e293b" },
          }}
        >
          <Box sx={{ p: 2.5, display: "flex", alignItems: "center", gap: 1.5 }}>
            <ShieldIcon color="primary" />
            <Box>
              <Typography variant="subtitle1" fontWeight={700} lineHeight={1.1}>AegisCloud</Typography>
              <Typography variant="caption" color="text.secondary">Sudeste BR • Hub</Typography>
            </Box>
          </Box>
          <Divider />
          <List sx={{ px: 1, py: 1.5 }}>
            <ListItemButton selected={activeTab === "overview"} onClick={() => setActiveTab("overview")}>
              <ListItemIcon><DashboardIcon fontSize="small" /></ListItemIcon>
              <ListItemText primary="Visão Geral" />
            </ListItemButton>
            <ListItemButton selected={activeTab === "radar"} onClick={() => setActiveTab("radar")}>
              <ListItemIcon><RadarIcon fontSize="small" /></ListItemIcon>
              <ListItemText primary="Radar Ao Vivo" />
            </ListItemButton>
            <ListItemButton selected={activeTab === "bi"} onClick={() => setActiveTab("bi")}>
              <ListItemIcon><BarChartIcon fontSize="small" /></ListItemIcon>
              <ListItemText primary="BI · Estados & Alertas" />
            </ListItemButton>
            <ListItemButton selected={activeTab === "dispatch"} onClick={() => setActiveTab("dispatch")}>
              <ListItemIcon><LocalShippingIcon fontSize="small" /></ListItemIcon>
              <ListItemText primary="Despacho & Alertas" />
            </ListItemButton>
          </List>
        </Drawer>

        <Box sx={{ flexGrow: 1, display: "flex", flexDirection: "column" }}>
          <AppBar position="static" color="transparent" elevation={0} sx={{ borderBottom: "1px solid #1e293b", bgcolor: "#0f172a" }}>
            <Toolbar variant="dense" sx={{ justifyContent: "space-between", flexWrap: "wrap", gap: 1, py: 0.75 }}>
              <Typography variant="subtitle1" fontWeight={700}>
                {activeTab === "overview" && `Visão Geral — ${district}`}
                {activeTab === "radar" && `Radar Meteorológico — ${district}`}
                {activeTab === "bi" && "BI · Métricas, Problemas e Alertas por Estado"}
                {activeTab === "dispatch" && `Despacho de Recuperação — ${district}`}
              </Typography>

              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                <Button
                  variant={sirenEnabled ? "contained" : "outlined"}
                  color={sirenEnabled ? "error" : "inherit"}
                  size="small"
                  onClick={() => setSirenEnabled((v) => !v)}
                  sx={{ fontWeight: 700 }}
                >
                  {sirenEnabled ? "Sirene: ON" : "Sirene: OFF"}
                </Button>
                <Button variant="outlined" size="small" color="warning" onClick={playSiren}>
                  Testar Alarme
                </Button>
                <Button variant="outlined" size="small" color="info" onClick={pairBluetoothSiren}>
                  {btDeviceName ? `BT: ${btDeviceName}` : "Parear Bluetooth"}
                </Button>
                <TextField
                  size="small"
                  placeholder="URL Sirene Wi-Fi (http://...)"
                  value={wifiSirenUrl}
                  onChange={(e) => setWifiSirenUrl(e.target.value)}
                  sx={{ width: 200 }}
                />
                <FormControl size="small" sx={{ minWidth: 220 }}>
                  <Select value={district} onChange={(e) => setDistrict(e.target.value)}>
                    {DISTRICTS.map((d) => (
                      <MenuItem key={d.name} value={d.name}>{d.name} — {d.city}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <Button variant="outlined" color="error" size="small" startIcon={<LogoutIcon />} onClick={logout}>
                  Sair
                </Button>
              </Stack>
            </Toolbar>
          </AppBar>

          <Container maxWidth="xl" sx={{ py: 3, flexGrow: 1 }}>
            {activeTab === "overview" && (
              <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card variant="outlined" sx={{ height: "100%" }}>
              <CardContent>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="caption" color="text.secondary" fontWeight={700}>RELÓGIO LOCAL</Typography>
                  <AccessTimeIcon fontSize="small" color="primary" />
                </Stack>
                <Typography variant="h4" fontWeight={700} sx={{ my: 0.5 }}>{localClock}</Typography>
                <Typography variant="caption" color="text.secondary">{currentLoc.city}</Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card variant="outlined" sx={{ height: "100%" }}>
              <CardContent>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="caption" color="text.secondary" fontWeight={700}>TERMÔMETRO REAL</Typography>
                  <ThermostatIcon fontSize="small" color="primary" />
                </Stack>
                <Typography variant="h4" fontWeight={700} color="primary.main" sx={{ my: 0.5 }}>
                  {weather ? `${weather.temp} °C` : "..."}
                </Typography>
                <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1 }}>
                  Sensação: {weather ? `${weather.apparent} °C` : "..."} • Nuvens: {weather ? `${weather.clouds}%` : "..."}
                </Typography>
                <LinearProgress variant="determinate" value={Math.min(Math.max(((weather?.temp ?? 22) + 5) * 2.2, 8), 100)} />
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card variant="outlined" sx={{ height: "100%" }}>
              <CardContent>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="caption" color="text.secondary" fontWeight={700}>VENTO &amp; PRESSÃO</Typography>
                  <AirIcon fontSize="small" color="warning" />
                </Stack>
                <Typography variant="h5" fontWeight={700} color="warning.main" sx={{ my: 0.5 }}>
                  {weather ? `${weather.wind} km/h (raj. ${weather.gusts})` : "..."}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Chuva: {weather ? `${weather.precip} mm` : "..."} • {weather ? `${weather.pressure} hPa` : "..."}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card variant="outlined" sx={{ height: "100%" }}>
              <CardContent>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="caption" color="text.secondary" fontWeight={700}>PRONTIDÃO</Typography>
                  <ShieldIcon fontSize="small" color="success" />
                </Stack>
                <Typography variant="h4" fontWeight={700} color="success.main" sx={{ my: 0.5 }}>
                  {incidents.length} Ativas
                </Typography>
                <Typography variant="caption" color="text.secondary">{currentLoc.unit} • ETA 6 min</Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
        )}

        {(activeTab === "overview" || activeTab === "radar") && (
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12}>
            <Card variant="outlined">
              <CardContent>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                  <Typography variant="subtitle1" fontWeight={700}>
                    Mapa Térmico Real — Brasil ({district} em foco)
                  </Typography>
                  <Chip label="LIVE TEMP • BRASIL" color="primary" size="small" />
                </Stack>
                <Box sx={{ position: "relative", width: "100%", height: 380, border: "1px solid #1e293b", borderRadius: 1, overflow: "hidden" }}>
                <Box
                  component="iframe"
                  src={`https://embed.windy.com/embed2.html?lat=${currentLoc.lat}&lon=${currentLoc.lon}&detailLat=${currentLoc.lat}&detailLon=${currentLoc.lon}&zoom=8&level=surface&overlay=temp&product=ecmwf&menu=&message=true&marker=true&calendar=now&pressure=true&type=map&location=coordinates&detail=&metricWind=km%2Fh&metricTemp=%C2%B0C`}
                  sx={{ width: "100%", height: "100%", border: 0 }}
                  title="Mapa Térmico Real do Brasil"
                />
                <Box
                  sx={{
                    position: "absolute",
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    pointerEvents: "none",
                    width: mapPulse ? 140 : 96,
                    height: mapPulse ? 140 : 96,
                    borderRadius: "50%",
                    background:
                      "radial-gradient(circle, rgba(236,72,153,0.72) 0%, rgba(168,85,247,0.48) 45%, rgba(168,85,247,0) 75%)",
                    boxShadow: "0 0 32px #ec4899, 0 0 60px #a855f7, 0 12px 28px rgba(0,0,0,0.55)",
                    animation: "pingSparkle 1.8s ease-in-out infinite",
                    "@keyframes pingSparkle": {
                      "0%": { transform: "translate(-50%, -50%) scale(0.75)", opacity: 0.9 },
                      "50%": { transform: "translate(-50%, -50%) scale(1.25)", opacity: 1 },
                      "100%": { transform: "translate(-50%, -50%) scale(0.75)", opacity: 0.9 },
                    },
                  }}
                />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
        )}

        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} md={7}>
            <Card variant="outlined" sx={{ height: "100%" }}>
              <CardContent>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                  <Typography variant="subtitle1" fontWeight={700}>Curva Térmica 24h (Open-Meteo)</Typography>
                  <Chip label={`${minT.toFixed(0)}°C — ${maxT.toFixed(0)}°C`} size="small" color="primary" variant="outlined" />
                </Stack>
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ width: "100%", height: "200px", background: "#0a0e17", border: "1px solid #1e293b" }}>
                  <defs>
                    <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.35" />
                      <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <polygon fill="url(#tempGrad)" points={areaPoints} />
                  <polyline fill="none" stroke="#38bdf8" strokeWidth="2" points={chartPoints} />
                </svg>
              </CardContent>
            </Card>
          </Grid>

        </Grid>

        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} md={6}>
            <Card variant="outlined" sx={{ height: "100%" }}>
              <CardContent>
                <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 2 }}>BI — Distribuição por Severidade</Typography>
                <Stack spacing={1.5}>
                  {[1, 2, 3, 4].map((lvl) => {
                    const count = incidents.filter((i) => i.severity === lvl).length;
                    const pct = incidents.length > 0 ? Math.round((count / incidents.length) * 100) : 0;
                    const sev = SEVERITY_MAP[lvl];
                    return (
                      <Box key={lvl}>
                        <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                          <Typography variant="caption" fontWeight={700}>{sev.text}</Typography>
                          <Typography variant="caption" color="text.secondary">{count} ({pct}%)</Typography>
                        </Stack>
                        <LinearProgress variant="determinate" value={pct} color={sev.color} />
                      </Box>
                    );
                  })}
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card variant="outlined" sx={{ height: "100%" }}>
              <CardContent>
                <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 2 }}>BI — Indicadores de SLA &amp; Patrimônio</Typography>
                <Grid container spacing={1.5}>
                  <Grid item xs={6}>
                    <Card variant="outlined" sx={{ bgcolor: "#0a0e17", p: 1.5 }}>
                      <Typography variant="caption" color="text.secondary">SLA Médio</Typography>
                      <Typography variant="h5" fontWeight={700} color="primary.main">6,2 min</Typography>
                    </Card>
                  </Grid>
                  <Grid item xs={6}>
                    <Card variant="outlined" sx={{ bgcolor: "#0a0e17", p: 1.5 }}>
                      <Typography variant="caption" color="text.secondary">Recuperação</Typography>
                      <Typography variant="h5" fontWeight={700} color="success.main">98,4%</Typography>
                    </Card>
                  </Grid>
                  <Grid item xs={6}>
                    <Card variant="outlined" sx={{ bgcolor: "#0a0e17", p: 1.5 }}>
                      <Typography variant="caption" color="text.secondary">Patrimônio Protegido</Typography>
                      <Typography variant="h5" fontWeight={700} color="warning.main">R$ 142M</Typography>
                    </Card>
                  </Grid>
                  <Grid item xs={6}>
                    <Card variant="outlined" sx={{ bgcolor: "#0a0e17", p: 1.5 }}>
                      <Typography variant="caption" color="text.secondary">Bairros Cobertos</Typography>
                      <Typography variant="h5" fontWeight={700}>{DISTRICTS.length}</Typography>
                    </Card>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {activeTab === "overview" && (() => {
          const allWeather = [...mgWeather, ...northWeather];
          const states = Array.from(new Set(allWeather.map((c) => c.state)));
          const visibleStates = selectedState === "TODOS" ? states : states.filter((s) => s === selectedState);

          const getCityReading = (c: MgWeather) => {
            let temp = c.temp;
            let wind = c.wind;
            let precip = c.precip;
            if (weatherHour && c.hourly?.time) {
              const target = `${weatherDate}T${weatherHour}:00`;
              const hIdx = c.hourly.time.indexOf(target);
              if (hIdx >= 0) {
                temp = c.hourly.temperature_2m[hIdx] ?? temp;
                wind = c.hourly.wind_speed_10m[hIdx] ?? wind;
                precip = c.hourly.precipitation[hIdx] ?? precip;
              }
            }
            const dIdx = c.daily?.time ? c.daily.time.indexOf(weatherDate) : -1;
            const min = dIdx >= 0 ? c.daily?.temperature_2m_min[dIdx] : c.forecastMin;
            const max = dIdx >= 0 ? c.daily?.temperature_2m_max[dIdx] : c.forecastMax;
            const sumPrecip = dIdx >= 0 ? c.daily?.precipitation_sum[dIdx] : c.forecastPrecip;
            return { temp, wind, precip, min, max, sumPrecip };
          };

          return (
            <Card variant="outlined" sx={{ mb: 3 }}>
              <CardContent>
                <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" alignItems={{ xs: "flex-start", md: "center" }} spacing={1.5} sx={{ mb: 2 }}>
                  <Typography variant="subtitle1" fontWeight={700}>
                    Monitoramento por Estado — Temperatura &amp; Previsão
                  </Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap" alignItems="center">
                    <TextField
                      select
                      size="small"
                      label="Estado"
                      value={selectedState}
                      onChange={(e) => setSelectedState(e.target.value)}
                      SelectProps={{ native: true }}
                      sx={{ minWidth: 110 }}
                    >
                      <option value="TODOS">Todos</option>
                      {states.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </TextField>
                    <TextField
                      type="date"
                      size="small"
                      label="Data"
                      value={weatherDate}
                      onChange={(e) => setWeatherDate(e.target.value)}
                      InputLabelProps={{ shrink: true }}
                    />
                    <TextField
                      select
                      size="small"
                      label="Hora"
                      value={weatherHour}
                      onChange={(e) => setWeatherHour(e.target.value)}
                      SelectProps={{ native: true }}
                      sx={{ minWidth: 100 }}
                    >
                      <option value="">Agora</option>
                      {Array.from({ length: 24 }, (_, h) => String(h).padStart(2, "0")).map((h) => (
                        <option key={h} value={h}>{h}:00</option>
                      ))}
                    </TextField>
                    <Button
                      variant="contained"
                      size="small"
                      disabled={weatherLoading}
                      onClick={async () => {
                        setWeatherLoading(true);
                        await Promise.all([fetchMgWeather(), fetchNorthWeather()]);
                        setWeatherLoading(false);
                      }}
                      sx={{
                        fontWeight: 700,
                        px: 2.5,
                        background: "linear-gradient(135deg, #2563eb 0%, #06b6d4 100%)",
                        boxShadow: "0 4px 14px rgba(37, 99, 235, 0.35)",
                        "&:hover": {
                          background: "linear-gradient(135deg, #1d4ed8 0%, #0891b2 100%)",
                        },
                      }}
                    >
                      {weatherLoading ? "Atualizando..." : "Atualizar"}
                    </Button>
                    <Chip label="SYNC 5m" size="small" color="success" variant="outlined" />
                  </Stack>
                </Stack>

                <Stack spacing={3}>
                  {visibleStates.map((st, sIdx) => {
                    const citiesInState = allWeather.filter((c) => c.state === st);
                    const avgTemp = citiesInState.length
                      ? (citiesInState.reduce((acc, c) => acc + getCityReading(c).temp, 0) / citiesInState.length).toFixed(1)
                      : "--";
                    const num = String(sIdx + 1).padStart(2, "0");
                    const isEven = sIdx % 2 === 1;
                    return (
                      <Box
                        key={st}
                        sx={{
                          p: { xs: 2, md: 3 },
                          borderRadius: 3,
                          border: "1px solid",
                          borderColor: "divider",
                          bgcolor: "background.paper",
                          boxShadow: "0 4px 24px rgba(15, 23, 42, 0.06)",
                        }}
                      >
                        <Grid container spacing={3} alignItems="center" direction={{ xs: "column", md: isEven ? "row-reverse" : "row" }}>
                          <Grid item xs={12} md={4}>
                            <Stack spacing={1.25}>
                              <Stack direction="row" spacing={1} alignItems="center">
                                <Box
                                  sx={{
                                    width: 32,
                                    height: 32,
                                    borderRadius: 1.5,
                                    bgcolor: "primary.main",
                                    color: "primary.contrastText",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    fontWeight: 800,
                                    fontSize: "0.85rem",
                                  }}
                                >
                                  {st}
                                </Box>
                                <Typography variant="caption" fontWeight={800} color="text.secondary" sx={{ letterSpacing: 1 }}>
                                  {num} · MONITORAMENTO CLIMÁTICO
                                </Typography>
                              </Stack>
                              <Typography variant="h5" fontWeight={800}>
                                Estado {st}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                Acompanhamento térmico, rajadas de vento e acumulado de chuva em {citiesInState.length}{" "}
                                {citiesInState.length === 1 ? "cidade monitorada" : "cidades monitoradas"}.
                              </Typography>
                              <Stack direction="row" spacing={1} sx={{ pt: 0.5 }}>
                                <Chip label={`Média ${avgTemp}°C`} size="small" color="primary" variant="outlined" sx={{ fontWeight: 700 }} />
                                <Chip label={`Prev ${weatherDate}`} size="small" variant="outlined" />
                              </Stack>
                            </Stack>
                          </Grid>

                          <Grid item xs={12} md={8}>
                            <Box
                              sx={{
                                p: 2,
                                borderRadius: 2.5,
                                border: "1px solid",
                                borderColor: "divider",
                                bgcolor: "action.hover",
                              }}
                            >
                              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                                <Typography variant="caption" fontWeight={800} color="text.secondary" sx={{ letterSpacing: 0.8 }}>
                                  PAINEL · {st} ({citiesInState.length})
                                </Typography>
                                <Typography variant="caption" fontWeight={700} color="primary">
                                  {weatherHour ? `${weatherHour}:00` : "Tempo real"}
                                </Typography>
                              </Stack>
                              <Grid container spacing={1.25}>
                                {citiesInState.map((c) => {
                                  const r = getCityReading(c);
                                  const initials = c.name
                                    .replace(/\s*\([A-Z]{2}\)/, "")
                                    .split(" ")
                                    .map((w) => w[0])
                                    .join("")
                                    .slice(0, 2)
                                    .toUpperCase();
                                  return (
                                    <Grid item xs={12} sm={6} key={c.name}>
                                      <Box
                                        sx={{
                                          display: "flex",
                                          alignItems: "center",
                                          justifyContent: "space-between",
                                          p: 1.25,
                                          borderRadius: 2,
                                          bgcolor: "background.paper",
                                          border: "1px solid",
                                          borderColor: "divider",
                                          transition: "transform 0.15s ease, box-shadow 0.15s ease",
                                          "&:hover": {
                                            transform: "translateY(-2px)",
                                            boxShadow: "0 6px 16px rgba(15, 23, 42, 0.08)",
                                          },
                                        }}
                                      >
                                        <Stack direction="row" spacing={1.25} alignItems="center" sx={{ minWidth: 0 }}>
                                          <Box
                                            sx={{
                                              width: 32,
                                              height: 32,
                                              borderRadius: 1.5,
                                              bgcolor: "action.selected",
                                              display: "flex",
                                              alignItems: "center",
                                              justifyContent: "center",
                                              fontWeight: 800,
                                              fontSize: "0.75rem",
                                              flexShrink: 0,
                                            }}
                                          >
                                            {initials}
                                          </Box>
                                          <Box sx={{ minWidth: 0 }}>
                                            <Typography variant="body2" fontWeight={700} noWrap>
                                              {c.name}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary" noWrap display="block">
                                              {r.wind} km/h • {r.precip} mm
                                              {r.min !== undefined && r.max !== undefined ? ` • ${r.min}°/${r.max}°` : ""}
                                            </Typography>
                                          </Box>
                                        </Stack>
                                        <Stack alignItems="flex-end" sx={{ flexShrink: 0, pl: 1 }}>
                                          <Typography variant="subtitle1" fontWeight={800} color="primary">
                                            {r.temp}°C
                                          </Typography>
                                          <Chip
                                            label={c.alert.label}
                                            color={c.alert.color}
                                            size="small"
                                            sx={{ height: 18, fontSize: "0.62rem", fontWeight: 700 }}
                                          />
                                        </Stack>
                                      </Box>
                                    </Grid>
                                  );
                                })}
                              </Grid>
                            </Box>
                          </Grid>
                        </Grid>
                      </Box>
                    );
                  })}
                </Stack>
              </CardContent>
            </Card>
          );
        })()}

        {activeTab === "bi" && (() => {
          const allWeather = [...mgWeather, ...northWeather];
          const states = Array.from(new Set(allWeather.map((c) => c.state)));
          const totalCities = allWeather.length;
          const avgTemp = totalCities
            ? (allWeather.reduce((acc, c) => acc + c.temp, 0) / totalCities).toFixed(1)
            : "--";
          const criticalAlerts = allWeather.filter((c) => c.alert.color === "error" || c.alert.color === "warning");

          return (
            <Stack spacing={3} sx={{ mb: 3 }}>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6} md={3}>
                  <Card variant="outlined" sx={{ p: 2, borderRadius: 2.5 }}>
                    <Typography variant="caption" color="text.secondary" fontWeight={700}>
                      ESTADOS MONITORADOS
                    </Typography>
                    <Typography variant="h4" fontWeight={800} color="primary">
                      {states.length}
                    </Typography>
                  </Card>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Card variant="outlined" sx={{ p: 2, borderRadius: 2.5 }}>
                    <Typography variant="caption" color="text.secondary" fontWeight={700}>
                      CIDADES ATIVAS
                    </Typography>
                    <Typography variant="h4" fontWeight={800}>
                      {totalCities}
                    </Typography>
                  </Card>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Card variant="outlined" sx={{ p: 2, borderRadius: 2.5 }}>
                    <Typography variant="caption" color="text.secondary" fontWeight={700}>
                      MÉDIA TÉRMICA
                    </Typography>
                    <Typography variant="h4" fontWeight={800} color="warning.main">
                      {avgTemp}°C
                    </Typography>
                  </Card>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Card variant="outlined" sx={{ p: 2, borderRadius: 2.5 }}>
                    <Typography variant="caption" color="text.secondary" fontWeight={700}>
                      ALERTAS &amp; PROBLEMAS
                    </Typography>
                    <Typography variant="h4" fontWeight={800} color="error.main">
                      {criticalAlerts.length + incidents.length}
                    </Typography>
                  </Card>
                </Grid>
              </Grid>

              <Card variant="outlined" sx={{ borderRadius: 2.5 }}>
                <CardContent>
                  <Typography variant="subtitle1" fontWeight={800} sx={{ mb: 2 }}>
                    Indicadores &amp; Alertas por Estado
                  </Typography>
                  <Grid container spacing={1.5}>
                    {states.map((st) => {
                      const list = allWeather.filter((c) => c.state === st);
                      const avg = (list.reduce((a, b) => a + b.temp, 0) / list.length).toFixed(1);
                      const maxT = Math.max(...list.map((c) => c.temp));
                      const maxWind = Math.max(...list.map((c) => c.wind));
                      const alertsInState = list.filter((c) => c.alert.color === "error" || c.alert.color === "warning");
                      return (
                        <Grid item xs={12} sm={6} md={4} key={st}>
                          <Card variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                              <Typography variant="subtitle1" fontWeight={800} color="primary">
                                Estado {st}
                              </Typography>
                              <Chip
                                label={alertsInState.length > 0 ? `${alertsInState.length} alerta(s)` : "Estável"}
                                color={alertsInState.length > 0 ? "warning" : "success"}
                                size="small"
                              />
                            </Stack>
                            <Typography variant="body2" color="text.secondary">
                              Cidades: {list.length} • Média: {avg}°C • Máx: {maxT}°C
                            </Typography>
                            <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
                              Pico de vento: {maxWind} km/h
                            </Typography>
                          </Card>
                        </Grid>
                      );
                    })}
                  </Grid>
                </CardContent>
              </Card>
            </Stack>
          );
        })()}

        {(activeTab === "overview" || activeTab === "dispatch") && (
        <Card variant="outlined">
          <CardContent>
            <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 2 }}>
              Histórico de Ocorrências — {district}
            </Typography>
            {incidents.length === 0 ? (
              <Typography variant="body2" color="text.secondary">Nenhuma ocorrência registrada neste bairro.</Typography>
            ) : (
              <Stack spacing={1.2}>
                {incidents.map((inc) => {
                  const sev = SEVERITY_MAP[inc.severity] || SEVERITY_MAP[2];
                  return (
                    <Card key={inc.id} variant="outlined" sx={{ bgcolor: "#0a0e17", p: 1.5 }}>
                      <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Box>
                          <Typography variant="subtitle2" fontWeight={700}>{inc.title}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {inc.description} • {new Date(inc.reportedAtUtc).toLocaleString("pt-BR")}
                          </Typography>
                        </Box>
                        <Chip label={sev.text} color={sev.color} size="small" />
                      </Stack>
                    </Card>
                  );
                })}
              </Stack>
            )}
          </CardContent>
        </Card>
        )}
          </Container>
        </Box>
      </Box>
    </ThemeProvider>
  );
}
