import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { CustomMatchAnalysis } from "../types";
import { 
  Plus, 
  Search, 
  ShieldAlert, 
  Flame, 
  TrendingUp, 
  Calendar, 
  UserX, 
  Award, 
  Info,
  CheckCircle,
  HelpCircle,
  Sparkles
} from "lucide-react";

interface CustomAnalyzerProps {
  onAddMatchToJackpot: (match: {
    matchId: string;
    matchName: string;
    competition: string;
    recommendedMarket: string;
    confidenceScore: number;
    riskLevel: string;
    probability: number;
    matchDate?: string;
  }) => void;
  hasApiKey: boolean;
}

const PRESET_TEAMS = [
  "Manchester City", "Real Madrid", "Arsenal", "Barcelona", "Bayern Munich", 
  "Liverpool", "PSG", "Inter Milan", "Chelsea", "Manchester United", 
  "Juventus", "Borussia Dortmund", "Atletico Madrid", "AC Milan", "Bayer Leverkusen",
  "USA", "Argentina", "Brazil", "France", "England", "Germany", "Spain"
];

const PRESET_COMPETITIONS = [
  "UEFA Champions League",
  "English Premier League",
  "La Liga",
  "Bundesliga",
  "Serie A",
  "International National Team (Friendly)",
  "FIFA World Cup Group Stage",
  "MLS",
  "Copa America",
  "UEFA Nations League"
];

const CURATED_MATCHUPS = [
  { teamA: "France", teamB: "Canada", competition: "International Friendly (World Cup Prep)" },
  { teamA: "England", teamB: "Iceland", competition: "International Friendly" },
  { teamA: "Argentina", teamB: "Ecuador", competition: "International Friendly" },
  { teamA: "Belgium", teamB: "Luxembourg", competition: "International Friendly" },
  { teamA: "USA", teamB: "Costa Rica", competition: "International Friendly" },
  { teamA: "Portugal", teamB: "Croatia", competition: "International Friendly" },
  { teamA: "Germany", teamB: "Greece", competition: "International Friendly" },
  { teamA: "Spain", teamB: "Northern Ireland", competition: "International Friendly" },
  { teamA: "Real Madrid", teamB: "Manchester City", competition: "UEFA Champions League" },
  { teamA: "Arsenal", teamB: "Barcelona", competition: "UEFA Champions League" },
  { teamA: "Bayern Munich", teamB: "PSG", competition: "UEFA Champions League" },
  { teamA: "Liverpool", teamB: "Chelsea", competition: "English Premier League" }
];

export default function CustomAnalyzer({ onAddMatchToJackpot, hasApiKey }: CustomAnalyzerProps) {
  const [teamA, setTeamA] = useState("");
  const [teamB, setTeamB] = useState("");
  const [competition, setCompetition] = useState(PRESET_COMPETITIONS[0]);
  const [additionalContext, setAdditionalContext] = useState("");
  
  // Search and loading states
  const [searchQuery, setSearchQuery] = useState("");
  const [toastMessage, setToastMessage] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [result, setResult] = useState<CustomMatchAnalysis | null>(null);
  const [added, setAdded] = useState(false);

  const loadingPhrases = [
    "Executing Search Grounding across global news networks...",
    "Retrieving recent form parameters (last 5-10 matches)...",
    "Parsing squads for player injuries and team suspensions...",
    "Calculating home advantage weight offsets...",
    "Computing Motivation Index and title/relegation incentives...",
    "Cross-referencing market odds and running Monte Carlo predictive modeling..."
  ];

  const handleSelectMatchup = (m: typeof CURATED_MATCHUPS[0]) => {
    setTeamA(m.teamA);
    setTeamB(m.teamB);
    setCompetition(PRESET_COMPETITIONS.includes(m.competition) ? m.competition : PRESET_COMPETITIONS[0]);
    
    setToastMessage(`Loaded: ${m.teamA} VS ${m.teamB}`);
    setTimeout(() => {
      setToastMessage("");
    }, 2500);
  };

  const filteredMatchups = CURATED_MATCHUPS.filter(m => 
    m.teamA.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.teamB.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.competition.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamA || !teamB) return;
    
    setLoading(true);
    setResult(null);
    setAdded(false);
    setLoadingStep(0);

    // Dynamic loading steps simulation
    const interval = setInterval(() => {
      setLoadingStep((prev) => (prev < loadingPhrases.length - 1 ? prev + 1 : prev));
    }, 1500);

    try {
      const response = await fetch("/api/analyze-custom", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teamA, teamB, competition, additionalContext }),
      });
      const data = await response.json();
      setResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      clearInterval(interval);
      setLoading(false);
    }
  };

  const getConfidenceBadgeColor = (score: number) => {
    if (score >= 90) return "bg-elite/10 text-elite border-elite/30";
    if (score >= 80) return "bg-strong/10 text-strong border-strong/30";
    if (score >= 70) return "bg-medium/10 text-medium border-medium/30";
    return "bg-risky/10 text-risky border-risky/30";
  };

  const getConfidenceLevelText = (score: number) => {
    if (score >= 90) return "Elite Selection";
    if (score >= 80) return "Strong Selection";
    if (score >= 70) return "Medium Selection";
    return "Risky Selection";
  };

  const handleAddToJackpot = () => {
    if (!result) return;
    onAddMatchToJackpot({
      matchId: `custom-${Date.now()}`,
      matchName: result.matchName,
      competition: result.competition,
      recommendedMarket: result.recommendedMarket,
      confidenceScore: result.confidenceScore,
      riskLevel: result.riskLevel,
      probability: result.probability || parseFloat((result.confidenceScore / 100).toFixed(2)),
      matchDate: "Live Analyzed"
    });
    setAdded(true);
  };

  return (
    <div id="turbo-custom-analyzer" className="bg-dark-card border border-dark-border p-6 relative overflow-hidden">
      <div className="absolute top-0 right-0 p-4 pointer-events-none">
        <div className="text-[40px] font-black italic text-white/[0.02] leading-none select-none uppercase font-display">Simulate</div>
      </div>

      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold tracking-[0.15em] text-deep-dim flex items-center gap-2 uppercase font-mono">
          <Sparkles className="w-4 h-4 text-brand" />
          Tactical Match Simulator
        </h3>
        {!hasApiKey && (
          <span className="text-[10px] bg-amber-500/10 border border-amber-500/20 text-amber-400 px-2 py-0.5 rounded font-mono uppercase">
             Sandbox Mode
          </span>
        )}
      </div>
      <p className="text-xs text-dim-text mb-6 uppercase tracking-tight leading-relaxed">
        Pitch any two teams against each other. The core engine conducts a structured tactical review of squad fitness, recent trends, and strategic motivation.
      </p>

      {/* Preset Matchups & Matchup Finder Search UI */}
      <div className="mb-6 bg-dark-gray/60 border border-dark-border p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold font-mono text-brand tracking-wider uppercase flex items-center gap-1.5">
            <Search className="w-3.5 h-3.5" />
            Quick Preset Match Finder
          </span>
          <span className="text-[9px] font-mono text-deep-dim uppercase">
            {filteredMatchups.length} PRESETS FILTERED
          </span>
        </div>
        
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search matchups (e.g. France, England, Champions League...)"
            className="w-full bg-[#111111] border border-dark-border/80 text-white text-xs font-mono px-3 py-2 focus:outline-none focus:border-brand-sec placeholder:text-deep-dim/75 uppercase tracking-wider"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-[10px] text-deep-dim hover:text-white font-mono font-bold"
            >
              CLEAR
            </button>
          )}
        </div>

        {/* Action toast alerts */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="text-[10px] bg-brand-sec/10 border border-brand-sec/20 text-brand-sec px-2 py-1 font-mono uppercase tracking-wide flex items-center gap-1.5"
            >
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-sec opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-brand-sec"></span>
              </span>
              {toastMessage}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Selected matcher results lists cards */}
        <div className="max-h-[140px] overflow-y-auto pr-1 space-y-1.5 scrollbar-thin">
          {filteredMatchups.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {filteredMatchups.map((m, idx) => {
                const isCurrent = teamA === m.teamA && teamB === m.teamB;
                return (
                  <button
                    key={`curated-${idx}`}
                    type="button"
                    onClick={() => handleSelectMatchup(m)}
                    className={`p-2.5 border text-left flex flex-col justify-between transition-all group cursor-pointer text-xs select-none ${
                      isCurrent
                        ? "bg-brand/10 border-brand/50 text-white shadow-[0_0_8px_rgba(21,101,255,0.1)]"
                        : "bg-dark-card/30 border-dark-border/70 hover:border-brand-sec/45 hover:bg-dark-card text-dim-text"
                    }`}
                  >
                    <div className="flex justify-between items-start gap-1 w-full mb-1">
                      <span className="text-[9px] font-mono text-deep-dim uppercase tracking-wider group-hover:text-brand-sec transition-colors truncate">
                        {m.competition}
                      </span>
                      {isCurrent && (
                        <span className="text-[8px] bg-brand/20 border border-brand/40 text-brand px-1 font-mono font-bold leading-none py-0.5 rounded uppercase">
                          ACTIVE
                        </span>
                      )}
                    </div>
                    <div className="font-mono uppercase font-bold tracking-tight text-white group-hover:text-brand-sec transition-colors flex items-center justify-between">
                      <span className="truncate">{m.teamA} VS {m.teamB}</span>
                      <span className="text-[8px] tracking-widest text-deep-dim opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shrink-0 ml-1">
                        LOAD &rarr;
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-4 bg-dark-card/10 border border-dashed border-dark-border/40 text-deep-dim font-mono text-[10px] uppercase">
              No matching preset found for "{searchQuery}"
            </div>
          )}
        </div>
      </div>

      <form onSubmit={handleAnalyze} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Team A input */}
          <div>
            <label className="block text-[10px] font-bold font-mono text-deep-dim mb-1.5 tracking-wider uppercase">
              TEAM A (HOME / NEUTRAL)
            </label>
            <div className="relative">
              <input
                id="analyzer-team-a"
                type="text"
                value={teamA}
                onChange={(e) => setTeamA(e.target.value)}
                placeholder="e.g. Real Madrid"
                className="w-full bg-[#111111] border border-dark-border text-white text-xs px-3 py-2.5 focus:outline-none focus:border-brand font-mono uppercase tracking-wider"
                required
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {PRESET_TEAMS.slice(0, 5).map(t => (
                  <button 
                    key={t}
                    type="button" 
                    onClick={() => setTeamA(t)}
                    className="text-[9px] bg-[#111111] text-deep-dim border border-dark-border/40 hover:text-brand hover:border-brand/40 px-2 py-1 font-mono uppercase"
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Team B input */}
          <div>
            <label className="block text-[10px] font-bold font-mono text-deep-dim mb-1.5 tracking-wider uppercase">
              TEAM B (AWAY / NEUTRAL)
            </label>
            <div className="relative">
              <input
                id="analyzer-team-b"
                type="text"
                value={teamB}
                onChange={(e) => setTeamB(e.target.value)}
                placeholder="e.g. Manchester City"
                className="w-full bg-[#111111] border border-dark-border text-white text-xs px-3 py-2.5 focus:outline-none focus:border-brand font-mono uppercase tracking-wider"
                required
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {PRESET_TEAMS.slice(15, 20).map(t => (
                  <button 
                    key={t}
                    type="button" 
                    onClick={() => setTeamB(t)}
                    className="text-[9px] bg-[#111111] text-deep-dim border border-dark-border/40 hover:text-brand hover:border-brand/40 px-2 py-1 font-mono uppercase"
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-1">
            <label className="block text-[10px] font-bold font-mono text-deep-dim mb-1.5 tracking-wider uppercase">
              LEAGUE / COMPETITION
            </label>
            <select
              id="analyzer-competition"
              value={competition}
              onChange={(e) => setCompetition(e.target.value)}
              className="w-full bg-[#111111] border border-dark-border text-white text-xs px-3 py-2.5 focus:outline-none focus:border-brand font-mono uppercase tracking-wider"
            >
              {PRESET_COMPETITIONS.map((comp) => (
                <option key={comp} value={comp} className="bg-[#111111]">
                  {comp}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-[10px] font-bold font-mono text-deep-dim mb-1.5 tracking-wider uppercase flex items-center gap-1">
              CUSTOM CONTEXT / RECENT DEVELOPMENTS
              <span className="text-[9px] text-deep-dim font-semibold">(Optional)</span>
            </label>
            <input
              id="analyzer-context"
              type="text"
              value={additionalContext}
              onChange={(e) => setAdditionalContext(e.target.value)}
              placeholder="e.g. Star midfielder ruled out; heavily waterlogged pitch expected."
              className="w-full bg-[#111111] border border-dark-border text-white text-xs px-3 py-2.5 focus:outline-none focus:border-brand font-mono"
            />
          </div>
        </div>

        <button
          id="analyzer-submit-btn"
          type="submit"
          disabled={loading || !teamA || !teamB}
          className="w-full bg-brand hover:bg-brand-hover disabled:bg-brand/20 disabled:text-deep-dim text-dark-bg font-black uppercase tracking-widest py-3 px-4 text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          {loading ? (
            <>
              <svg className="animate-spin h-4 w-4 text-dark-bg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span>Executing Pipeline Analytical Calculations...</span>
            </>
          ) : (
            <>
              <Search className="w-4 h-4" />
              <span>Simulate Matchup Analysis</span>
            </>
          )}
        </button>
      </form>

      {/* Loading Steps Overlay */}
      {loading && (
        <div className="mt-6 border-t border-dark-border pt-6 animate-pulse">
          <div className="flex items-center gap-3">
            <div className="flex flex-col gap-1 w-full">
              <span className="text-[9px] text-brand font-mono uppercase tracking-[0.2em] font-semibold flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-brand animate-ping"></span>
                Calculations in progress
              </span>
              <p className="text-xs font-mono text-white mt-1 uppercase tracking-wider">{loadingPhrases[loadingStep]}</p>
              <div className="w-full bg-[#111111] h-1 mt-3">
                <div 
                  className="bg-brand h-full transition-all duration-1000" 
                  style={{ width: `${((loadingStep + 1) / loadingPhrases.length) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Analysis Result */}
      <AnimatePresence>
        {result && !loading && (
          <motion.div 
            id="analyzer-result-sheet" 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="mt-8 border-t border-dark-border pt-6 space-y-6"
          >
            {/* Main summary card */}
            <div className="bg-[#0b0b0b] border border-dark-border p-6 relative">
              <div className="absolute top-0 right-0 p-4 pointer-events-none">
                <div className="text-[50px] font-black italic text-white/[0.03] leading-none select-none uppercase font-display">Result</div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div>
                  <span className="text-[9px] font-mono text-brand font-bold uppercase tracking-widest">{result.competition}</span>
                  <h4 className="text-3xl font-black italic tracking-tighter uppercase text-white font-mono mt-0.5">{result.matchName}</h4>
                </div>
                
                {/* Confidence badge */}
                <div className="text-right">
                  <span className="text-[9px] text-deep-dim uppercase tracking-[0.15em] block font-semibold mb-1">Calculated Confidence</span>
                  <span className={`inline-flex items-center px-3 py-1 text-xs font-mono uppercase tracking-wider border ${getConfidenceBadgeColor(result.confidenceScore)}`}>
                    {result.confidenceScore}% // {getConfidenceLevelText(result.confidenceScore)}
                  </span>
                </div>
              </div>

              {/* Quick Metrics */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-b border-dark-border py-4 my-6">
                <div>
                  <span className="text-[9px] text-deep-dim uppercase tracking-wider block mb-1">RECOMMENDED MARKET</span>
                  <span className="text-sm font-bold text-white uppercase">{result.recommendedMarket}</span>
                </div>
                <div>
                  <span className="text-[9px] text-deep-dim uppercase tracking-wider block mb-1">STATISTICAL PROBABILITY</span>
                  <span className="text-sm font-bold text-brand font-mono">{(result.probability * 100).toFixed(0)}%</span>
                </div>
                <div>
                  <span className="text-[9px] text-deep-dim uppercase tracking-wider block mb-1">RISK POLICY LEVEL</span>
                  <span className={`text-sm font-bold block uppercase tracking-wide ${
                    result.riskLevel === "Low" ? "text-brand" :
                    result.riskLevel === "Medium" ? "text-orange-400" : "text-rose-500"
                  }`}>
                    {result.riskLevel} Risk
                  </span>
                </div>
              </div>

              <div>
                <span className="text-[9px] text-brand font-semibold tracking-[0.2em] font-mono uppercase block mb-1.5">INTELLIGENCE VERDICT</span>
                <p className="text-xs font-mono text-white leading-relaxed italic border-l-2 border-brand pl-3 uppercase">
                  "{result.verdict}"
                </p>
              </div>
            </div>

            {/* Breakdown grids */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Recent Form */}
              <div className="bg-[#0c0c0c] border border-dark-border p-4">
                <h5 className="text-[10px] font-bold font-mono text-deep-dim uppercase tracking-widest flex items-center gap-1.5 mb-2.5">
                  <TrendingUp className="w-3.5 h-3.5 text-brand" />
                  Recent Form (Weighted 5-10 Matches)
                </h5>
                <p className="text-xs text-dim-text leading-relaxed font-mono uppercase">{result.analysis.recentForm}</p>
              </div>

              {/* Home/Away Advantage */}
              <div className="bg-[#0c0c0c] border border-dark-border p-4">
                <h5 className="text-[10px] font-bold font-mono text-deep-dim uppercase tracking-widest flex items-center gap-1.5 mb-2.5">
                  <Award className="w-3.5 h-3.5 text-brand" />
                  Home Advantage & Goal Conversion
                </h5>
                <p className="text-xs text-dim-text leading-relaxed font-mono uppercase">{result.analysis.homeAwayAdvantage}</p>
              </div>

              {/* Squad Intelligence */}
              <div className="bg-[#0c0c0c] border border-dark-border p-4">
                <h5 className="text-[10px] font-bold font-mono text-deep-dim uppercase tracking-widest flex items-center gap-1.5 mb-2.5">
                  <UserX className="w-3.5 h-3.5 text-rose-500" />
                  Squad Intelligence & Absences
                </h5>
                <p className="text-xs text-dim-text leading-relaxed font-mono uppercase">{result.analysis.squadNews}</p>
              </div>

              {/* Motivation Index */}
              <div className="bg-[#0c0c0c] border border-dark-border p-4">
                <h5 className="text-[10px] font-bold font-mono text-deep-dim uppercase tracking-widest flex items-center gap-1.5 mb-2.5">
                  <Flame className="w-3.5 h-3.5 text-brand" />
                  Motivation Index & Incentives
                </h5>
                <p className="text-xs text-dim-text leading-relaxed font-mono uppercase">{result.analysis.motivationIndex}</p>
              </div>

              {/* Statistical Edge */}
              <div className="bg-[#0c0c0c] border border-dark-border p-4">
                <h5 className="text-[10px] font-bold font-mono text-deep-dim uppercase tracking-widest flex items-center gap-1.5 mb-2.5">
                  <Calendar className="w-3.5 h-3.5 text-brand" />
                  Statistical Edge & Odds Discrepancy
                </h5>
                <p className="text-xs text-dim-text leading-relaxed font-mono uppercase">{result.analysis.statisticalEdge}</p>
              </div>

              {/* Trap Detector */}
              <div className="bg-[#0c0c0c] border border-dark-border p-4">
                <h5 className="text-[10px] font-bold font-mono text-deep-dim uppercase tracking-widest flex items-center gap-1.5 mb-2.5 text-rose-500">
                  <ShieldAlert className="w-3.5 h-3.5 text-rose-500" />
                  Trap Detector Hub Rating
                </h5>
                <p className="text-xs text-dim-text leading-relaxed font-mono uppercase">{result.analysis.trapRisk}</p>
              </div>
              
            </div>

            {/* Action buttons */}
            <div className="flex items-center justify-end pt-2">
              <button
                id="btn-add-custom-to-jackpot"
                onClick={handleAddToJackpot}
                disabled={added}
                className={`text-xs px-4 py-3 font-semibold uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer ${
                  added 
                    ? "bg-dark-border text-brand border border-brand-dim" 
                    : "bg-brand hover:bg-brand-hover text-dark-bg"
                }`}
              >
                <Plus className="w-4 h-4" />
                {added ? "Selection Added to Jackpot Slip" : "Add Selection to Jackpot Builder"}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
