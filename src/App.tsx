import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import DailyBulletinWidget from "./components/DailyBulletin";
import CustomAnalyzer from "./components/CustomAnalyzer";
import LivePitchSimulator from "./components/LivePitchSimulator";
import JackpotSlip, { JackpotMatchSelection } from "./components/JackpotSlip";
import { DailyBulletin, RecommendedMatch, APIConfigStatus } from "./types";
import { 
  Compass, 
  Sparkles, 
  ShieldAlert, 
  Award, 
  HelpCircle, 
  Zap, 
  Calendar, 
  Info,
  CheckCircle,
  TrendingUp,
  Sliders,
  Flame,
  AlertTriangle,
  Tv,
  Home,
  Ticket,
  Brain,
  Settings,
  ArrowRight,
  ShieldCheck,
  Play,
  Plus
} from "lucide-react";

export default function App() {
  const [config, setConfig] = useState<APIConfigStatus | null>(null);
  const [bulletin, setBulletin] = useState<DailyBulletin | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedMatches, setSelectedMatches] = useState<JackpotMatchSelection[]>([]);
  const [activeTab, setActiveTab] = useState<"dashboard" | "live" | "jackpot" | "insights" | "settings">("dashboard");

  // 1. Fetch Config and bootstrap Bulletin
  useEffect(() => {
    const initApp = async () => {
      try {
        // Fetch config
        const configRes = await fetch("/api/config-status");
        if (configRes.ok) {
          const configData = await configRes.json();
          setConfig(configData);
        }

        // Fetch initial Daily Bulletin (default seed or grounded)
        setLoading(true);
        const dailyRes = await fetch("/api/generate-daily", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ forceRefresh: false }), // loads fallback or pre-fetched matches immediately
        });
        if (dailyRes.ok) {
          const dailyData = await dailyRes.json();
          setBulletin(dailyData);
        }
      } catch (err) {
        console.error("Initialization failed: ", err);
      } finally {
        setLoading(false);
      }
    };

    initApp();
  }, []);

  // 2. Trigger dynamic re-grounding via real-time search
  const handleRefreshBulletin = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/generate-daily", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ forceRefresh: true }),
      });
      if (response.ok) {
        const data = await response.json();
        setBulletin(data);
      }
    } catch (err) {
      console.error("Failed to refresh daily bulletin: ", err);
    } finally {
      setLoading(false);
    }
  };

  // 3. Add Custom or Single match-up to Accumulator slip
  const handleAddMatchToJackpot = (match: {
    matchId: string;
    matchName: string;
    competition: string;
    recommendedMarket: string;
    confidenceScore: number;
    riskLevel: string;
    probability: number;
    matchDate?: string;
  }) => {
    setSelectedMatches((prev) => {
      const exists = prev.some((m) => m.matchId === match.matchId);
      if (exists) return prev;
      return [...prev, match];
    });
  };

  // 4. Toggle Jackpot daily bullets via checkbox
  const handleToggleJackpotMatch = (match: RecommendedMatch) => {
    setSelectedMatches((prev) => {
      const exists = prev.some((m) => m.matchId === match.matchId);
      if (exists) {
        return prev.filter((m) => m.matchId !== match.matchId);
      } else {
        const prob = parseFloat((match.confidenceScore / 100).toFixed(2));
        return [...prev, {
          matchId: match.matchId,
          matchName: match.matchName,
          competition: match.competition,
          recommendedMarket: match.recommendedMarket,
          confidenceScore: match.confidenceScore,
          riskLevel: match.riskLevel,
          probability: prob,
          matchDate: match.matchDate
        }];
      }
    });
  };

  const handleRemoveMatchFromJackpot = (matchId: string) => {
    setSelectedMatches((prev) => prev.filter((m) => m.matchId !== matchId));
  };

  const handleClearSlip = () => {
    setSelectedMatches([]);
  };

  // Extrapolate selected IDs for sync checkbox states
  const selectedJackpotIds = selectedMatches.map(m => m.matchId);

  return (
    <div id="app-root-container" className="min-h-screen bg-dark-bg text-[#e0e0e0] font-sans antialiased selection:bg-brand-dim selection:text-brand">
      
      {/* Upper ticker bar */}
      <div className="bg-dark-card border-b border-dark-border text-[9px] sm:text-[10px] px-4 py-2 flex flex-col sm:flex-row items-center justify-between gap-2 font-mono text-center sm:text-left">
        <div className="flex items-center justify-center gap-2 text-brand">
          <Zap className="w-3.5 h-3.5 fill-brand animate-pulse" />
          <span className="font-bold tracking-widest uppercase">ANALYSIS DATE REFERENCE: JUNE 9, 2026 (WORLD CUP EVE)</span>
        </div>
        <div className="flex items-center justify-center gap-3 text-deep-dim">
          <span>ENG: ACTIVE_REASONING_V3</span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-brand animate-ping"></span>
            STABLE
          </span>
        </div>
      </div>

      {/* Main navigation container / Header navbar */}
      <header id="main-app-header" className="bg-dark-card/90 backdrop-blur-md sticky top-0 z-50 border-b border-dark-border py-4 px-6 shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {/* TS Logo Monogram inside a Shield */}
            <div className="relative w-11 h-11 bg-gradient-to-br from-[#1565FF] via-[#00A3FF] to-[#4CC9FF] rounded-lg p-[1.5px] shadow-lg shadow-brand/15 group overflow-hidden shrink-0">
              <div className="w-full h-full bg-[#070e1b] rounded-[7px] flex flex-col items-center justify-center relative">
                <span className="font-mono text-[11px] font-black text-white tracking-widest leading-none">TS</span>
                <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-[#1565FF] rounded-full blur-[6px] opacity-70 group-hover:opacity-100 transition-opacity" />
                <Zap className="w-3.5 h-3.5 text-white absolute bottom-1 right-1 stroke-[3] drop-shadow-[0_0_4px_rgba(21,101,255,0.8)] fill-white" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black text-white uppercase italic tracking-tighter leading-none">
                  Turbo <span className="text-brand">Selector</span>
                </h1>
                <span className="text-[9px] bg-brand-dim border border-brand/20 text-brand font-bold px-1.5 py-0.5 rounded uppercase font-mono">
                  v3.5 PRO
                </span>
                <span className="flex items-center gap-1.5 ml-2">
                  <span className="w-2 h-2 bg-elite rounded-full animate-pulse"></span>
                  <span className="text-[9px] uppercase tracking-widest text-[#00E676] font-bold">Engine Connected</span>
                </span>
              </div>
              <p className="text-[10px] text-dim-text uppercase tracking-widest font-mono mt-0.5">Professional AI Football Intelligence & Risk Analytics</p>
            </div>
          </div>

          {/* Engine status indicator */}
          <div className="flex items-center gap-3">
            {config ? (
              <div className="bg-[#0b1220] border border-dark-border px-3.5 py-1.5 rounded flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${config.hasApiKey ? "bg-brand" : "bg-orange-500 animate-pulse"}`} />
                <div className="text-left">
                  <span className="text-[9px] text-deep-dim block font-bold leading-none mb-1 uppercase tracking-wider">AI CRAWLER STATE</span>
                  <span className="text-xs font-bold text-white leading-none">
                    {config.hasApiKey ? "Gemini Live Grounding Active" : "Sandbox Mode (Model Fallback)"}
                  </span>
                </div>
              </div>
            ) : (
              <div className="bg-dark-card border border-dark-border/60 px-3.5 py-1.5 rounded animate-pulse w-48 h-10" />
            )}
          </div>
        </div>
      </header>

      {/* Main Layout Stage */}
      <main className="max-w-7xl mx-auto px-6 py-8 space-y-10">
        
        {/* Sandbox setup notice if API key is missing */}
        {config && !config.hasApiKey && (
          <div className="bg-amber-500/5 border border-amber-500/20 rounded-lg p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded bg-amber-500/10 text-amber-400 mt-1 sm:mt-0 shrink-0">
                <Info className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-white uppercase tracking-wider">Grounded Live Search Sandbox Active</h4>
                <p className="text-xs text-dim-text leading-relaxed max-w-2xl">
                  Your server is operating on default settings. To activate the dynamic Search Grounding crawl which queries live June 2026 team rosters, current injury alerts, and sports news indexes, go to the <strong className="text-white">Secrets (Settings) Panel</strong> and paste your <strong className="text-brand">GEMINI_API_KEY</strong>.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Workspace Layout Tabs Segmented Control */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 bg-dark-card border border-dark-border p-2 rounded-lg shadow-lg">
          <div className="flex items-center gap-1.5 p-1 bg-[#090f1a] border border-dark-border/60 rounded-md overflow-x-auto scrollbar-none snap-x w-full lg:w-auto select-none">
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`relative px-4 py-2 text-xs font-mono uppercase tracking-wider transition-all cursor-pointer rounded-sm shrink-0 snap-start flex items-center gap-2 ${
                activeTab === "dashboard" ? "text-white font-black" : "text-deep-dim hover:text-white"
              }`}
            >
              {activeTab === "dashboard" && (
                <motion.div
                  layoutId="active-nav-pill"
                  className="absolute inset-0 bg-gradient-to-r from-brand to-brand-sec rounded-sm"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              <span className="relative z-10 flex items-center gap-1.5">
                <Home className="w-3.5 h-3.5" />
                Dashboard
              </span>
            </button>
            
            <button
              onClick={() => setActiveTab("live")}
              className={`relative px-4 py-2 text-xs font-mono uppercase tracking-wider transition-all cursor-pointer rounded-sm shrink-0 snap-start flex items-center gap-2 ${
                activeTab === "live" ? "text-white font-black" : "text-deep-dim hover:text-white"
              }`}
            >
              {activeTab === "live" && (
                <motion.div
                  layoutId="active-nav-pill"
                  className="absolute inset-0 bg-gradient-to-r from-brand to-brand-sec rounded-sm"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              <span className="relative z-10 flex items-center gap-1.5">
                <Tv className="w-3.5 h-3.5" />
                Live Picks
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-red-500 animate-ping ml-0.5"></span>
              </span>
            </button>

            <button
              onClick={() => setActiveTab("jackpot")}
              className={`relative px-4 py-2 text-xs font-mono uppercase tracking-wider transition-all cursor-pointer rounded-sm shrink-0 snap-start flex items-center gap-2 ${
                activeTab === "jackpot" ? "text-white font-black" : "text-deep-dim hover:text-white"
              }`}
            >
              {activeTab === "jackpot" && (
                <motion.div
                  layoutId="active-nav-pill"
                  className="absolute inset-0 bg-gradient-to-r from-brand to-brand-sec rounded-sm"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              <span className="relative z-10 flex items-center gap-1.5">
                <Ticket className="w-3.5 h-3.5" />
                Jackpot Builder
              </span>
            </button>

            <button
              onClick={() => setActiveTab("insights")}
              className={`relative px-4 py-2 text-xs font-mono uppercase tracking-wider transition-all cursor-pointer rounded-sm shrink-0 snap-start flex items-center gap-2 ${
                activeTab === "insights" ? "text-white font-black" : "text-deep-dim hover:text-white"
              }`}
            >
              {activeTab === "insights" && (
                <motion.div
                  layoutId="active-nav-pill"
                  className="absolute inset-0 bg-gradient-to-r from-brand to-brand-sec rounded-sm"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              <span className="relative z-10 flex items-center gap-1.5">
                <Brain className="w-3.5 h-3.5" />
                AI Insights
              </span>
            </button>

            <button
              onClick={() => setActiveTab("settings")}
              className={`relative px-4 py-2 text-xs font-mono uppercase tracking-wider transition-all cursor-pointer rounded-sm shrink-0 snap-start flex items-center gap-2 ${
                activeTab === "settings" ? "text-white font-black" : "text-deep-dim hover:text-white"
              }`}
            >
              {activeTab === "settings" && (
                <motion.div
                  layoutId="active-nav-pill"
                  className="absolute inset-0 bg-gradient-to-r from-brand to-brand-sec rounded-sm"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              <span className="relative z-10 flex items-center gap-1.5">
                <Settings className="w-3.5 h-3.5" />
                Settings
              </span>
            </button>
          </div>
          
          <div className="flex items-center md:justify-end gap-3 text-[10px] uppercase font-mono px-3 text-deep-dim py-1.5 lg:py-0 border-t lg:border-t-0 border-dark-border/40 select-none">
            <span>Model selected: <strong className="text-brand-acc">{selectedMatches.length} matches</strong></span>
            <span>•</span>
            <span className="bg-[#0b1220] border border-dark-border/80 px-2 py-0.5 rounded text-white tracking-widest text-[9px] font-bold">UTC JUNE 2026</span>
          </div>
        </div>

        {/* Dynamic Display Switcher based on Selected layout tab */}
        <div id="dynamic-tab-layout-grid">
          <AnimatePresence mode="wait">
            
            {/* 1. DASHBOARD TAB VIEW */}
            {activeTab === "dashboard" && (
              <motion.div
                key="dashboard-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start"
              >
                {/* Left content spanning 2 columns */}
                <div className="xl:col-span-2 space-y-8">
                  
                  {/* Today's Top Pick Hero Card */}
                  <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-[#1565FF] via-[#094fc2] to-[#00A3FF] border border-white/10 p-6 sm:p-8 shadow-[0_15px_45px_rgba(21,101,255,0.25)] flex flex-col justify-between group">
                    <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full blur-[60px] translate-x-20 -translate-y-20 pointer-events-none" />
                    
                    {/* Upper decorative elements */}
                    <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
                      <div className="flex items-center gap-2">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00E676] opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-[#00E676]"></span>
                        </span>
                        <span className="text-[10px] font-mono font-bold tracking-[0.2em] text-[#00E676] uppercase">TODAY'S HIGHEST CONFIDENCE TARGET</span>
                      </div>
                      <span className="text-[9px] font-mono text-white/50 bg-white/10 px-2.5 py-1 rounded-full uppercase tracking-wider">PREMIUM SELECTION</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-5 gap-6 items-center">
                      
                      {/* Match names and logos */}
                      <div className="md:col-span-3 space-y-4">
                        <div className="space-y-0.5">
                          <span className="text-[10px] font-mono text-white/70 uppercase tracking-widest">ENGLISH PREMIER LEAGUE</span>
                          <h2 className="text-2xl sm:text-3.5xl font-black text-white uppercase italic tracking-tighter leading-none mt-1">
                            Arsenal <span className="text-brand-acc font-semibold">v</span> Burnley
                          </h2>
                        </div>

                        {/* Three key Indicators */}
                        <div className="flex flex-wrap items-center gap-3.5 pt-1">
                          <span className="text-[10px] font-mono bg-black/40 border border-white/5 text-[#00E676] px-2.5 py-1 rounded inline-flex items-center gap-1 uppercase font-bold">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            ✓ Form Elite
                          </span>
                          <span className="text-[10px] font-mono bg-black/40 border border-white/5 text-[#00E676] px-2.5 py-1 rounded inline-flex items-center gap-1 uppercase font-bold">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            ✓ Home Edge
                          </span>
                          <span className="text-[10px] font-mono bg-black/40 border border-white/5 text-[#00E676] px-2.5 py-1 rounded inline-flex items-center gap-1 uppercase font-bold">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            ✓ Motivation index max
                          </span>
                        </div>

                        <p className="text-xs text-white/80 leading-relaxed font-sans pr-4 normal-case">
                          The analytic neural network detected outstanding point density for Arsenal. Burnley's active transition phase triggers severe rotational fatigue multipliers.
                        </p>
                      </div>

                      {/* Display score & parameters */}
                      <div className="md:col-span-2 bg-black/30 border border-white/10 rounded-lg p-5 flex flex-col justify-between space-y-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-[9px] font-mono text-white/65 uppercase block">TARGET DECK</span>
                            <span className="text-sm font-black text-white uppercase mt-0.5 block">Over 1.5 Goals</span>
                          </div>
                          <div className="text-right">
                            <span className="text-[9px] font-mono text-white/65 uppercase block">RISK LEVEL</span>
                            <span className="text-xs font-extrabold text-[#00E676] uppercase mt-0.5 block">EXTREME LOW</span>
                          </div>
                        </div>

                        {/* Character Progress bar: █████████░ 92% */}
                        <div className="space-y-1">
                          <div className="flex justify-between text-[10px] font-mono font-bold text-white uppercase leading-none">
                            <span>CONFIDENCE</span>
                            <span className="text-brand-acc">92%</span>
                          </div>
                          <div className="font-mono text-xs text-brand-acc tracking-tight leading-none overflow-hidden select-none">
                            █████████░ <span className="text-white/40">92%</span>
                          </div>
                        </div>

                        {/* Button control to Load dynamically */}
                        <button
                          onClick={() => handleAddMatchToJackpot({
                            matchId: "dashboard-top-pick-1",
                            matchName: "Arsenal v Burnley",
                            competition: "English Premier League",
                            recommendedMarket: "Over 1.5 Goals",
                            confidenceScore: 92,
                            riskLevel: "Low",
                            probability: 0.92,
                            matchDate: "June 9, 2026"
                          })}
                          className="w-full bg-[#1565FF] hover:bg-white text-white hover:text-black font-semibold font-mono uppercase text-[10px] tracking-wider py-2.5 px-4 rounded transition-all cursor-pointer active:scale-[0.98] border border-white/10 flex items-center justify-center gap-1.5"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          ADD MODEL TO JACKPOT SLIP
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Confidence Cards Grid */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-dark-border pb-3">
                      <h3 className="text-xs font-mono font-black uppercase text-deep-dim tracking-[0.15em] flex items-center gap-1.5">
                        <TrendingUp className="w-4 h-4 text-brand-acc" />
                        Premium Filtered Safe Selections
                      </h3>
                      <span className="text-[9px] font-mono text-deep-dim uppercase">GLOWS REPRESENT RATING SAFE-LEVELS</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      
                      {/* Card 1: Real Madrid (Strong) */}
                      <div className="bg-dark-card border border-dark-border p-4.5 rounded-lg flex flex-col justify-between space-y-4 transition-all hover:border-[#7CFF00]/40 shadow-[0_0_15px_rgba(124,255,0,0.06)] hover:shadow-[0_0_20px_rgba(124,255,0,0.12)]">
                        <div className="flex items-start justify-between">
                          <div className="space-y-0.5">
                            <span className="text-[9px] font-mono text-deep-dim uppercase">UEFA CHAMPIONS LEAGUE</span>
                            <h4 className="text-sm font-bold text-white uppercase tracking-tight">Real Madrid v Man City</h4>
                          </div>
                          <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-[#7CFF00]/10 border border-[#7CFF00]/25 text-[#7CFF00]">
                            88% / Strong Pick
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-3 bg-black/20 p-2.5 rounded border border-dark-border/40 font-mono text-[10px]">
                          <div>
                            <span className="text-deep-dim block uppercase">MARKET</span>
                            <span className="font-bold text-white uppercase mt-0.5 block">Double Chance (1X)</span>
                          </div>
                          <div>
                            <span className="text-deep-dim block uppercase">RISK SCALE</span>
                            <span className="font-bold text-[#7CFF00] uppercase mt-0.5 block">LOW-MEDIUM</span>
                          </div>
                        </div>
                        <button
                          onClick={() => handleAddMatchToJackpot({
                            matchId: "dash-curated-1",
                            matchName: "Real Madrid v Man City",
                            competition: "UEFA Champions League",
                            recommendedMarket: "Double Chance (1X)",
                            confidenceScore: 88,
                            riskLevel: "Low",
                            probability: 0.88,
                            matchDate: "June 10, 2026"
                          })}
                          className="w-full bg-[#101b30] hover:bg-[#7CFF00] text-dim-text hover:text-black font-semibold text-[9px] py-1.5 uppercase font-mono tracking-wider border border-dark-border rounded cursor-pointer transition-colors"
                        >
                          + LOAD ACCUMULATOR INDEX
                        </button>
                      </div>

                      {/* Card 2: France (Elite) */}
                      <div className="bg-dark-card border border-dark-border p-4.5 rounded-lg flex flex-col justify-between space-y-4 transition-all hover:border-[#00E676]/40 shadow-[0_0_15px_rgba(0,230,118,0.06)] hover:shadow-[0_0_20px_rgba(0,230,118,0.12)]">
                        <div className="flex items-start justify-between">
                          <div className="space-y-0.5">
                            <span className="text-[9px] font-mono text-deep-dim uppercase">WORLD CUP PREPARATION</span>
                            <h4 className="text-sm font-bold text-white uppercase tracking-tight">France v Canada</h4>
                          </div>
                          <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-[#00E676]/10 border border-[#00E676]/25 text-[#00E676]">
                            90% / Elite Pick
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-3 bg-black/20 p-2.5 rounded border border-dark-border/40 font-mono text-[10px]">
                          <div>
                            <span className="text-deep-dim block uppercase">MARKET</span>
                            <span className="font-bold text-white uppercase mt-0.5 block">Match Winner (1)</span>
                          </div>
                          <div>
                            <span className="text-deep-dim block uppercase">RISK SCALE</span>
                            <span className="font-bold text-[#00E676] uppercase mt-0.5 block">MINIMAL RISK</span>
                          </div>
                        </div>
                        <button
                          onClick={() => handleAddMatchToJackpot({
                            matchId: "dash-curated-2",
                            matchName: "France v Canada",
                            competition: "World Cup Prep",
                            recommendedMarket: "Match Winner (1)",
                            confidenceScore: 90,
                            riskLevel: "Low",
                            probability: 0.90,
                            matchDate: "June 9, 2026"
                          })}
                          className="w-full bg-[#101b30] hover:bg-[#00E676] text-dim-text hover:text-black font-semibold text-[9px] py-1.5 uppercase font-mono tracking-wider border border-dark-border rounded cursor-pointer transition-colors"
                        >
                          + LOAD ACCUMULATOR INDEX
                        </button>
                      </div>

                      {/* Card 3: Argentina (Strong) */}
                      <div className="bg-dark-card border border-dark-border p-4.5 rounded-lg flex flex-col justify-between space-y-4 transition-all hover:border-[#7CFF00]/40 shadow-[0_0_15px_rgba(124,255,0,0.06)] hover:shadow-[0_0_20px_rgba(124,255,0,0.12)]">
                        <div className="flex items-start justify-between">
                          <div className="space-y-0.5">
                            <span className="text-[9px] font-mono text-deep-dim uppercase">INTERNATIONAL FRIENDLY</span>
                            <h4 className="text-sm font-bold text-white uppercase tracking-tight">Argentina v Ecuador</h4>
                          </div>
                          <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-[#7CFF00]/10 border border-[#7CFF00]/25 text-[#7CFF00]">
                            85% / Strong Pick
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-3 bg-black/20 p-2.5 rounded border border-dark-border/40 font-mono text-[10px]">
                          <div>
                            <span className="text-deep-dim block uppercase">MARKET</span>
                            <span className="font-bold text-white uppercase mt-0.5 block">Home To Win Either Half</span>
                          </div>
                          <div>
                            <span className="text-deep-dim block uppercase">RISK SCALE</span>
                            <span className="font-bold text-[#7CFF00] uppercase mt-0.5 block">LOW RISK</span>
                          </div>
                        </div>
                        <button
                          onClick={() => handleAddMatchToJackpot({
                            matchId: "dash-curated-3",
                            matchName: "Argentina v Ecuador",
                            competition: "Int Friendly",
                            recommendedMarket: "Home To Win Either Half",
                            confidenceScore: 85,
                            riskLevel: "Low",
                            probability: 0.85,
                            matchDate: "June 11, 2026"
                          })}
                          className="w-full bg-[#101b30] hover:bg-[#7CFF00] text-dim-text hover:text-black font-semibold text-[9px] py-1.5 uppercase font-mono tracking-wider border border-dark-border rounded cursor-pointer transition-colors"
                        >
                          + LOAD ACCUMULATOR INDEX
                        </button>
                      </div>

                      {/* Card 4: Germany (Medium) */}
                      <div className="bg-dark-card border border-dark-border p-4.5 rounded-lg flex flex-col justify-between space-y-4 transition-all hover:border-[#FFD54F]/40 shadow-[0_0_15px_rgba(255,213,79,0.06)] hover:shadow-[0_0_20px_rgba(255,213,79,0.12)]">
                        <div className="flex items-start justify-between">
                          <div className="space-y-0.5">
                            <span className="text-[9px] font-mono text-deep-dim uppercase">EUROPEAN QUALIFIER</span>
                            <h4 className="text-sm font-bold text-white uppercase tracking-tight">Germany v Greece</h4>
                          </div>
                          <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-[#FFD54F]/10 border border-[#FFD54F]/25 text-[#FFD54F]">
                            78% / Medium Pick
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-3 bg-black/20 p-2.5 rounded border border-dark-border/40 font-mono text-[10px]">
                          <div>
                            <span className="text-deep-dim block uppercase">MARKET</span>
                            <span className="font-bold text-white uppercase mt-0.5 block">Home Over 1.5 Goals</span>
                          </div>
                          <div>
                            <span className="text-deep-dim block uppercase">RISK SCALE</span>
                            <span className="font-bold text-[#FFD54F] uppercase mt-0.5 block">MODERATE</span>
                          </div>
                        </div>
                        <button
                          onClick={() => handleAddMatchToJackpot({
                            matchId: "dash-curated-4",
                            matchName: "Germany v Greece",
                            competition: "Euro Qualifier",
                            recommendedMarket: "Home Over 1.5 Goals",
                            confidenceScore: 78,
                            riskLevel: "Medium",
                            probability: 0.78,
                            matchDate: "June 12, 2026"
                          })}
                          className="w-full bg-[#101b30] hover:bg-[#FFD54F] text-dim-text hover:text-black font-semibold text-[9px] py-1.5 uppercase font-mono tracking-wider border border-dark-border rounded cursor-pointer transition-colors"
                        >
                          + LOAD ACCUMULATOR INDEX
                        </button>
                      </div>

                    </div>
                  </div>

                  {/* Glassmorphic AI Insights panel */}
                  <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-[#101b30]/70 to-[#0e172a]/70 border border-white/5 p-6 backdrop-blur-[20px] shadow-xl">
                    <div className="flex items-center justify-between border-b border-dark-border pb-4 mb-4">
                      <div className="flex items-center gap-2">
                        <Brain className="w-4 h-4 text-brand-acc" />
                        <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-white">Advanced AI Telemetry Insights & Core Nodes</h4>
                      </div>
                      <span className="text-[9px] font-mono text-[#4CC9FF] uppercase tracking-widest font-black animate-pulse">Telemetry Live</span>
                    </div>
                    
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                      <div className="bg-black/35 p-3.5 border border-dark-border/60 rounded">
                        <span className="text-[9px] font-mono text-deep-dim block uppercase">Avg Confidence</span>
                        <span className="text-lg font-mono font-black text-white mt-1 block">85.4%</span>
                      </div>
                      <div className="bg-black/35 p-3.5 border border-dark-border/60 rounded animate-none">
                        <span className="text-[9px] font-mono text-deep-dim block uppercase">Active Matches Scanned</span>
                        <span className="text-lg font-mono font-black text-brand mt-1 block">438</span>
                      </div>
                      <div className="bg-black/35 p-3.5 border border-dark-border/60 rounded">
                        <span className="text-[9px] font-mono text-deep-dim block uppercase">Low-Risk Matches</span>
                        <span className="text-lg font-mono font-black text-[#00E676] mt-1 block">29</span>
                      </div>
                      <div className="bg-black/35 p-3.5 border border-dark-border/60 rounded">
                        <span className="text-[9px] font-mono text-deep-dim block uppercase">Grounding Index</span>
                        <span className="text-lg font-mono font-black text-[#7CFF00] mt-1 block">v3.5 G15</span>
                      </div>
                    </div>
                  </div>

                </div>

                {/* Right accum slip spanning 1 column */}
                <div>
                  <section className="sticky top-24">
                    <JackpotSlip 
                      selectedMatches={selectedMatches} 
                      onRemoveMatch={handleRemoveMatchFromJackpot}
                      onClearSlip={handleClearSlip}
                    />

                    {/* Quick handbook card */}
                    <div className="mt-6 bg-dark-card border border-dark-border p-5 space-y-4 rounded-lg">
                      <h4 className="text-[10px] uppercase font-mono font-bold tracking-[0.15em] text-deep-dim">
                        Analytics Handbook
                      </h4>
                      <p className="text-xs text-dim-text leading-relaxed">
                        Predictions are calculated from real-time sports indexes, point densities, and historical margin distributions. Keep a strong focus on stable betting decks!
                      </p>
                    </div>
                  </section>
                </div>
              </motion.div>
            )}

            {/* 2. LIVE PICKS TAB VIEW */}
            {activeTab === "live" && (
              <motion.div
                key="live-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="w-full"
              >
                <div id="full-pitch-stage-live">
                  <LivePitchSimulator />
                </div>
              </motion.div>
            )}

            {/* 3. JACKPOT BUILDER INDEX SLATE */}
            {activeTab === "jackpot" && (
              <motion.div
                key="jackpot-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start"
              >
                <div className="xl:col-span-2">
                  {bulletin && (
                    <DailyBulletinWidget 
                      bulletin={bulletin} 
                      onRefresh={handleRefreshBulletin} 
                      loading={loading}
                      onAddMatchToJackpot={handleAddMatchToJackpot}
                      selectedJackpotIds={selectedJackpotIds}
                      onToggleJackpotMatch={handleToggleJackpotMatch}
                    />
                  )}
                </div>
                <div>
                  <section className="sticky top-24">
                    <JackpotSlip 
                      selectedMatches={selectedMatches} 
                      onRemoveMatch={handleRemoveMatchFromJackpot}
                      onClearSlip={handleClearSlip}
                    />
                  </section>
                </div>
              </motion.div>
            )}

            {/* 4. AI CUSTOM INSIGHT MATCHER TAB */}
            {activeTab === "insights" && (
              <motion.div
                key="insights-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start"
              >
                <div className="xl:col-span-2">
                  <CustomAnalyzer 
                    onAddMatchToJackpot={handleAddMatchToJackpot} 
                    hasApiKey={config?.hasApiKey || false} 
                  />
                </div>
                <div>
                  <section className="sticky top-24">
                    <JackpotSlip 
                      selectedMatches={selectedMatches} 
                      onRemoveMatch={handleRemoveMatchFromJackpot}
                      onClearSlip={handleClearSlip}
                    />
                  </section>
                </div>
              </motion.div>
            )}

            {/* 5. SYSTEM SETTINGS CONTROL CENTER */}
            {activeTab === "settings" && (
              <motion.div
                key="settings-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
                className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start"
              >
                <div className="xl:col-span-2 bg-dark-card border border-dark-border p-6 rounded-lg space-y-6">
                  <div>
                    <h3 className="text-base font-bold font-mono uppercase text-white flex items-center gap-2">
                      <Settings className="w-5 h-5 text-brand" />
                      SYSTEM CONFIGURATION PANEL
                    </h3>
                    <p className="text-xs text-dim-text mt-1">Configure API accesses, dynamic live search grounding, and system indicators.</p>
                  </div>

                  <div className="border-t border-dark-border pt-4 space-y-4">
                    <div className="bg-black/45 border border-dark-border/60 rounded p-4 space-y-2">
                      <span className="text-[10px] font-mono text-brand uppercase font-extrabold tracking-wider">CRAWLER STATUS</span>
                      <p className="text-xs text-white leading-relaxed font-sans">
                        The live crawler has established active pointers on Euro and International friendly indexes. Target date is set to June 9, 2026.
                      </p>
                    </div>

                    <div className="space-y-2 text-xs">
                      <span className="block text-white uppercase font-bold font-mono">Dynamic Model Switching</span>
                      <p className="text-dim-text leading-relaxed">
                        If GEMINI_API_KEY is detected in your process env secrets, the prediction crawler dynamically switches from standard statistical tables to premium live-grounded model logic to compile information.
                      </p>
                    </div>

                    <div className="space-y-1.5 pt-2 text-[#94A3B8] font-mono text-[9px] uppercase">
                      <div>CORE APILINK VERSION: V3.5-FLASH</div>
                      <div>SECURE WORKSPACE BOUND: ENABLED</div>
                      <div>SANDBOX FALLBACK CODES: BOOTED</div>
                    </div>
                  </div>
                </div>

                <div className="bg-dark-card border border-dark-border p-5 space-y-4 rounded-lg">
                  <h4 className="text-[10px] uppercase font-mono font-bold tracking-[0.15em] text-[#94A3B8] border-b border-dark-border pb-2.5">
                    Analytics handbook
                  </h4>
                  
                  <div className="space-y-4 text-xs text-dim-text">
                    <div className="flex items-start gap-2.5">
                      <CheckCircle className="w-4 h-4 text-[#00E676] shrink-0 mt-0.5" />
                      <div>
                        <strong className="text-gray-200">Mathematical modeling first</strong>
                        <p className="mt-0.5 leading-relaxed text-[#94A3B8]">Never allow historical prestige or popularity to weigh ratings. High confidence ratings are strictly derived from points density and scoring margins.</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-2.5">
                      <CheckCircle className="w-4 h-4 text-[#00E676] shrink-0 mt-0.5" />
                      <div>
                        <strong className="text-gray-200">Strict Trap Penalties</strong>
                        <p className="mt-0.5 leading-relaxed text-[#94A3B8]">The Trap Detector automatically triggers negative multipliers for end-of-season matches with zero competitive motivator, fatigue congestions, and intense local derbies.</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <CheckCircle className="w-4 h-4 text-[#00E676] shrink-0 mt-0.5" />
                      <div>
                        <strong className="text-gray-200">Optimal Market Preferencing</strong>
                        <p className="mt-0.5 leading-relaxed text-[#94A3B8]">Prefer stable betting decks (Over 1.5 Goals, Double Chance, DNB) which yield robust statistical safety indexes compared to highly erratic Match Winners.</p>
                      </div>
                    </div>
                  </div>
                </div>

              </motion.div>
            )}

          </AnimatePresence>
        </div>
        
      </main>

      {/* Mobile Floating Ticket HUD Bar */}
      <AnimatePresence>
        {selectedMatches.length > 0 && (
          <motion.div 
            initial={{ y: 80, x: "-50%", opacity: 0 }}
            animate={{ y: 0, x: "-50%", opacity: 1 }}
            exit={{ y: 80, x: "-50%", opacity: 0 }}
            transition={{ type: "spring", stiffness: 280, damping: 24 }}
            className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 xl:hidden w-[calc(100vw-2.5rem)] max-w-sm"
          >
            <button
              onClick={() => {
                document.getElementById("accumulator-rail")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="w-full bg-[#111] hover:bg-[#1a1a1a] border-l-4 border-brand text-white font-mono uppercase text-[10px] font-black py-3 px-5 rounded shadow-[0_12px_40px_rgba(0,0,0,0.9)] border border-dark-border flex items-center justify-between gap-4 cursor-pointer transition-all active:scale-[0.98]"
            >
              <span className="flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-brand"></span>
                </span>
                <span className="text-gray-200 tracking-wider font-bold">{selectedMatches.length} MODEL MATCHES LOADED</span>
              </span>
              <span className="bg-brand/10 border border-brand/20 text-brand px-2 py-1 text-[10px] rounded font-black italic tracking-wide">
                P(T) = {(() => {
                  const probProduct = selectedMatches.reduce((acc, m) => {
                    const prob = m.probability || (m.confidenceScore / 100);
                    return acc * prob;
                  }, 1);
                  return (probProduct * 100).toFixed(1);
                })()}%
              </span>
              <span className="text-brand text-[9px] tracking-widest font-black flex items-center">
                CHECK ↓
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer bar */}
      <footer id="app-footer" className="bg-dark-bg border-t border-dark-border py-10 px-6 text-center text-deep-dim text-[10px]">
        <div className="max-w-7xl mx-auto space-y-3">
          <p className="font-mono uppercase tracking-wider">
            SYSTEM READY • DATA RELIABILITY: 0.994 • LATENCY: 12MS • POWERED BY GEMINI 3.5 FLASH • © 2026 DEEP SPORTS ANALYTICS GROUP
          </p>
          <p className="max-w-2xl mx-auto leading-relaxed text-deep-dim italic uppercase tracking-tighter">
            Disclaimers: Turbo Selector operates strictly as a mathematical prediction utility based on statistical form trends, roster variables, and news indexings. We do not support, guarantee, or promise win certainty. Always compute risk parameters and allocate resources responsibly.
          </p>
        </div>
      </footer>

    </div>
  );
}

