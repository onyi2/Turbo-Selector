import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { DailyBulletin, RecommendedMatch } from "../types";
import { 
  ChevronDown, 
  ChevronUp, 
  AlertTriangle, 
  TrendingUp, 
  Sparkles, 
  ShieldAlert, 
  RefreshCw,
  Plus,
  Compass,
  Check,
  Sliders,
  Calendar
} from "lucide-react";

interface DailyBulletinProps {
  bulletin: DailyBulletin;
  onRefresh: () => Promise<void>;
  loading: boolean;
  onAddMatchToJackpot: (match: {
    matchId: string;
    matchName: string;
    competition: string;
    recommendedMarket: string;
    confidenceScore: number;
    riskLevel: string;
    probability: number;
  }) => void;
  selectedJackpotIds: string[];
  onToggleJackpotMatch: (match: RecommendedMatch) => void;
}

export default function DailyBulletinWidget({
  bulletin,
  onRefresh,
  loading,
  onAddMatchToJackpot,
  selectedJackpotIds,
  onToggleJackpotMatch
}: DailyBulletinProps) {
  const [expandedSafeId, setExpandedSafeId] = useState<string | null>(null);
  const [loadingStep, setLoadingStep] = useState(0);
  const [minConfidence, setMinConfidence] = useState(60);

  const filteredTop5 = bulletin.top5Picks.filter(pick => pick.confidenceScore >= minConfidence);
  const filteredUpsets = bulletin.upsetOpportunities.filter(upset => upset.confidenceScore >= minConfidence);
  const filteredJackpot = bulletin.top10JackpotPicks.filter(jack => jack.confidenceScore >= minConfidence);
  const totalHiddenCount = (bulletin.top5Picks.length + bulletin.upsetOpportunities.length + bulletin.top10JackpotPicks.length) - (filteredTop5.length + filteredUpsets.length + filteredJackpot.length);

  const loadingPhrases = [
    "Spinning up the analytical crawler (date query context: June 9, 2026)...",
    "Searching Google Index for current live rosters and squad announcements...",
    "Querying international sports databases for team fatigue rates...",
    "Filtering local derbies and matches with high rotational risk...",
    "Generating deep probability metrics and mapping confidence curves...",
    "Constructing official Turbo Selector prediction slate..."
  ];

  // Auto increment loading steps when refreshing
  React.useEffect(() => {
    let interval: any;
    if (loading) {
      setLoadingStep(0);
      interval = setInterval(() => {
        setLoadingStep((prev) => (prev < loadingPhrases.length - 1 ? prev + 1 : prev));
      }, 2000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const toggleSafeExpand = (id: string) => {
    setExpandedSafeId(expandedSafeId === id ? null : id);
  };

  const getConfidenceLevelText = (score: number) => {
    if (score >= 90) return "Elite Pick";
    if (score >= 80) return "Strong Pick";
    if (score >= 70) return "Medium Pick";
    return "Risky Pick";
  };

  const getConfidenceBadgeColor = (score: number) => {
    if (score >= 90) return "bg-elite/10 text-elite border-elite/30";
    if (score >= 80) return "bg-strong/10 text-strong border-strong/30";
    if (score >= 70) return "bg-medium/10 text-medium border-medium/30";
    return "bg-risky/10 text-risky border-risky/30";
  };

  return (
    <div id="turbo-daily-bulletin" className="space-y-8">
      
      {/* Header and refresh controller */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-dark-border pb-5">
        <div>
          <h3 className="text-sm font-bold tracking-[0.15em] text-deep-dim flex items-center gap-2 uppercase font-mono">
            <Compass className="w-4 h-4 text-brand" />
            Intelligence Bulletin
          </h3>
          <p className="text-xs text-dim-text mt-0.5 uppercase tracking-tight">
            Daily probability slate compiled by statistical models and injury arrays.
          </p>
        </div>
        
        <button
          id="btn-refresh-bulletin"
          onClick={onRefresh}
          disabled={loading}
          className="w-full sm:w-auto justify-center bg-brand/10 hover:bg-brand/20 text-brand border border-brand/30 disabled:text-deep-dim px-4 py-2.5 text-xs font-mono uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-all"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          {loading ? "Re-grounding AI..." : "Re-ground via Real-Time AI Search"}
        </button>
      </div>

      {loading ? (
        <div className="bg-dark-gray border border-dark-border p-8 relative overflow-hidden flex flex-col items-center justify-center space-y-6 min-h-[300px]">
          {/* Futuristic corner ornaments */}
          <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-brand/50"></div>
          <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-brand/50"></div>
          <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-brand/50"></div>
          <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-brand/50"></div>
          
          {/* Subtle grid background */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(207,252,2,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(207,252,2,0.015)_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none"></div>
          
          {/* Animated scanner sweep */}
          <div className="absolute inset-x-0 h-0.5 bg-brand/20 shadow-[0_0_10px_2px_rgba(207,252,2,0.2)] scanner-line pointer-events-none"></div>

          <div className="relative flex items-center justify-center">
            {/* Spinning Radar circles */}
            <div className="absolute inset-0 rounded-full border border-dashed border-brand/20 animate-[spin_12s_linear_infinite] w-24 h-24 -m-6"></div>
            <div className="absolute inset-0 rounded-full border border-brand/10 animate-[spin_6s_reverse_linear_infinite] w-20 h-20 -m-4"></div>
            <div className="w-12 h-12 bg-black flex items-center justify-center border border-brand/30 rounded shadow-[0_0_15px_rgba(207,252,2,0.1)]">
              <RefreshCw className="w-5 h-5 text-brand animate-spin" />
            </div>
          </div>

          <div className="space-y-2 text-center max-w-xl relative z-10">
            <span className="text-[10px] text-brand/80 font-mono tracking-[0.25em] font-bold uppercase inline-flex items-center gap-1.5 bg-brand-dim border border-brand/20 px-3 py-1 rounded-sm">
              <span className="w-2 h-2 rounded-full bg-brand animate-ping inline-block"></span>
              TURBO GROUNDING REASONING PIPELINE
            </span>
            
            <h4 className="text-sm font-mono uppercase tracking-widest text-white leading-relaxed min-h-[40px] px-4 font-semibold">
              "{loadingPhrases[loadingStep]}"
            </h4>

            {/* Quick status dots */}
            <div className="flex gap-1 justify-center items-center pt-2">
              {loadingPhrases.map((_, i) => (
                <div 
                  key={i} 
                  className={`h-1.5 transition-all duration-300 rounded-full ${
                    i === loadingStep ? "w-6 bg-brand shadow-[0_0_8px_rgba(207,252,2,0.8)]" : i < loadingStep ? "w-1.5 bg-brand/40" : "w-1.5 bg-brand/10 border border-brand/10"
                  }`} 
                />
              ))}
            </div>
          </div>

          <p className="text-[10px] text-deep-dim max-w-md mx-auto uppercase tracking-wider leading-relaxed text-center font-mono">
            Grounding queries parse active internet channels, sports bulletin indexes, and World Cup roster declarations to exclude stale mockup data.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          
          {/* Confidence Slider Filter Panel */}
          <div id="bulletin-filter-panel" className="bg-dark-card border border-dark-border p-4 flex flex-col md:flex-row items-center justify-between gap-4 font-mono">
            <div className="flex items-center gap-2.5">
              <Sliders className="w-4 h-4 text-brand" />
              <div>
                <span className="text-[10px] uppercase font-bold text-deep-dim block">Confidence Threshold Filter</span>
                <span className="text-xs text-white uppercase tracking-tight">Active Threshold: <span className="text-brand font-bold">≥ {minConfidence}%</span></span>
              </div>
            </div>
            <div className="flex-1 max-w-md w-full flex items-center gap-4">
              <span className="text-[9px] text-deep-dim font-bold uppercase">60%</span>
              <input 
                id="bulletin-confidence-slider"
                type="range" 
                min="60" 
                max="95" 
                value={minConfidence} 
                onChange={(e) => setMinConfidence(parseInt(e.target.value))}
                className="flex-1 h-1 bg-dark-border rounded cursor-pointer accent-brand"
              />
              <span className="text-[9px] text-brand font-bold uppercase">95%</span>
            </div>
            <div className="text-[10px] text-deep-dim uppercase text-center md:text-right w-full md:w-36">
              Hiding <span className="text-brand font-bold">{totalHiddenCount}</span> matches
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Column: Top 5 Safest and Upsets */}
            <div className="lg:col-span-7 space-y-8">
              
              {/* Top 5 Picks */}
              <div className="space-y-4">
                <h4 className="text-[10px] font-mono font-bold tracking-[0.15em] text-deep-dim uppercase flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded bg-brand"></span>
                  Top 5 Safest Selections
                </h4>

                <div id="top5-slate" className="space-y-3">
                  {filteredTop5.map((pick, idx) => {
                    const isExpanded = expandedSafeId === pick.matchId;
                    return (
                      <div 
                        key={pick.matchId || `safe-${idx}`}
                        className="bg-dark-card border border-dark-border hover:border-[#2a2a2a] transition-all overflow-hidden"
                      >
                        {/* Accordion Header */}
                        <div 
                          className="p-4 flex items-center justify-between gap-4 cursor-pointer select-none"
                          onClick={() => toggleSafeExpand(pick.matchId)}
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-[11px] font-mono text-brand font-bold bg-[#111111] border border-dark-border/60 w-6 h-6 flex items-center justify-center">
                              {idx + 1}
                            </span>
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-[9px] font-mono text-deep-dim uppercase tracking-[0.15em]">{pick.competition}</span>
                                {pick.matchDate && (
                                  <span className="text-[9px] font-mono text-brand/80 font-semibold bg-brand-dim/30 border border-brand/20 px-1 py-0.5 rounded-sm flex items-center gap-1 leading-none">
                                    <Calendar className="w-2.5 h-2.5" />
                                    {pick.matchDate}
                                  </span>
                                )}
                              </div>
                              <h5 className="text-sm font-black uppercase tracking-tight text-white leading-tight mt-0.5">{pick.matchName}</h5>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className={`px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider border ${getConfidenceBadgeColor(pick.confidenceScore)}`}>
                              {pick.confidenceScore}% / {getConfidenceLevelText(pick.confidenceScore)}
                            </span>
                            <button className="text-deep-dim hover:text-white transition-colors">
                              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                            </button>
                          </div>
                        </div>

                        {/* Accordion body */}
                        <motion.div 
                          initial={false}
                          animate={{ height: isExpanded ? "auto" : 0, opacity: isExpanded ? 1 : 0 }}
                          transition={{ duration: 0.25, ease: "easeInOut" }}
                          className="overflow-hidden"
                        >
                          <div className="p-4 bg-[#0a0a0a] border-t border-dark-border space-y-3 font-mono text-[11px] uppercase tracking-wider">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div>
                                <span className="text-deep-dim block font-bold">RELIABLE MARKET DECK</span>
                                <span className="text-xs font-bold text-brand mt-0.5 block">{pick.recommendedMarket}</span>
                              </div>
                              <div>
                                <span className="text-deep-dim block font-bold">ESTIMATED RISK SCALE</span>
                                <span className={`text-xs font-bold mt-0.5 block ${
                                  pick.riskLevel === "Low" ? "text-brand" : "text-amber-400"
                                }`}>
                                  {pick.riskLevel} Risk Level
                                </span>
                              </div>
                            </div>

                            <div className="border-t border-dark-border pt-3">
                              <span className="text-deep-dim font-bold block mb-1">DATA SCIENCE JUSTIFICATION</span>
                              <p className="text-dim-text leading-relaxed text-[11px] normal-case">
                                {pick?.reasoningSummary || pick?.verdict}
                              </p>
                            </div>

                            <div className="flex items-center justify-between border-t border-dark-border pt-3">
                              <span className="text-[9px] italic text-deep-dim animate-pulse">Assessed edge covers standard overlays</span>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onAddMatchToJackpot({
                                    ...pick,
                                    probability: parseFloat((pick.confidenceScore / 100).toFixed(2))
                                  });
                                }}
                                className="bg-brand hover:bg-brand-hover text-dark-bg px-2.5 py-1.5 text-[9px] font-black uppercase tracking-widest flex items-center gap-1 cursor-pointer transition-colors"
                              >
                                <Plus className="w-3 h-3" /> Add to Slip
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      </div>
                    );
                  })}

                  {filteredTop5.length === 0 && (
                    <div className="text-center py-8 border border-dashed border-dark-border text-xs text-deep-dim uppercase select-none font-mono">
                      No safest selections above {minConfidence}%
                    </div>
                  )}
                </div>
              </div>

              {/* Upset Opportunities */}
              <div className="space-y-4">
                <h4 className="text-[10px] font-mono font-bold tracking-[0.15em] text-deep-dim uppercase flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-brand animate-pulse" />
                  Value Upset Spotlights
                </h4>

                <div id="upset-slate" className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredUpsets.map((upset, idx) => (
                    <div 
                      key={upset.matchId || `upset-${idx}`}
                      className="bg-dark-card border border-dark-border p-4 relative overflow-hidden flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <span className="text-[9px] font-mono bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 inline-block font-bold uppercase">
                            {upset.competition}
                          </span>
                          {upset.matchDate && (
                            <span className="text-[9px] font-mono text-amber-400 bg-amber-550/10 border border-amber-500/20 px-2 py-0.5 inline-flex items-center gap-1 rounded-sm leading-none">
                              <Calendar className="w-2.5 h-2.5" />
                              {upset.matchDate}
                            </span>
                          )}
                        </div>
                        <h5 className="text-sm font-black uppercase tracking-tight text-white mb-1.5 font-mono">{upset.matchName}</h5>
                        <p className="text-xs text-dim-text leading-relaxed mb-3">
                          {upset.reasoningSummary}
                        </p>
                      </div>

                      <div className="border-t border-dark-border pt-3 mt-2 flex items-center justify-between gap-2">
                        <div>
                          <span className="text-[9px] text-deep-dim uppercase block font-bold">Upset Pick</span>
                          <span className="text-xs font-bold text-amber-400 font-mono tracking-wider">{upset.recommendedMarket}</span>
                        </div>
                        
                        <button
                          onClick={() => onAddMatchToJackpot({
                            ...upset,
                            probability: parseFloat((upset.confidenceScore / 100).toFixed(2))
                          })}
                          className="bg-[#111111] hover:bg-[#1a1a1a] text-brand border border-brand-dim text-[10px] font-bold px-2 py-1 flex items-center gap-1 transition-colors cursor-pointer font-mono uppercase tracking-wider"
                        >
                          <Plus className="w-3 h-3" /> Select Value
                        </button>
                      </div>
                    </div>
                  ))}

                  {filteredUpsets.length === 0 && (
                    <div className="col-span-full text-center py-8 border border-dashed border-dark-border text-xs text-deep-dim uppercase select-none font-mono">
                      No value upset spotlights above {minConfidence}%
                    </div>
                  )}
                </div>
              </div>

            </div>

            {/* Right Column: Top 10 Jackpot and Avoids */}
            <div className="lg:col-span-5 space-y-8">
              
              {/* Top 10 Jackpot Picks */}
              <div className="space-y-4">
                <h4 className="text-[10px] font-mono font-bold tracking-[0.15em] text-deep-dim uppercase flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded bg-brand"></span>
                  Jackpot Builder Selections
                </h4>

                <div id="jackpot-daily-slate" className="bg-dark-card border border-dark-border divide-y divide-dark-border/60 overflow-hidden font-mono">
                  <div className="p-3 bg-brand-dim text-brand text-[10px] font-bold text-center border-b border-dark-border uppercase select-none">
                    Select matches to instantly load into accumulator slip
                  </div>
                  
                  {filteredJackpot.map((jack, idx) => {
                    const isChecked = selectedJackpotIds.includes(jack.matchId);
                    return (
                      <div 
                        key={jack.matchId || `jack-${idx}`}
                        onClick={() => onToggleJackpotMatch(jack)}
                        className={`p-3.5 flex items-center justify-between gap-3 transition-all cursor-pointer select-none active:bg-brand-dim/40 ${
                          isChecked ? "bg-brand-dim/35 shadow-inner border-l-2 border-brand" : "hover:bg-brand-dim/5 border-l-2 border-transparent"
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <div
                            className={`w-5 h-5 border mt-0.5 flex items-center justify-center transition-colors ${
                              isChecked 
                                ? "bg-brand border-brand text-dark-bg" 
                                : "border-dark-border bg-dark-bg"
                            }`}
                          >
                            {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>
                          
                          <div>
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              <span className="text-[9px] text-deep-dim uppercase block leading-none">{jack.competition}</span>
                              {jack.matchDate && (
                                <span className="text-[8px] font-mono text-brand/80 bg-brand-dim/55 border border-brand/10 px-1 py-0.5 rounded-sm flex items-center gap-0.5 leading-none whitespace-nowrap">
                                  <Calendar className="w-2 h-2" />
                                  {jack.matchDate}
                                </span>
                              )}
                            </div>
                            <h5 className="text-xs font-bold text-gray-200 leading-tight uppercase tracking-wider">{jack.matchName}</h5>
                            <span className="text-[10px] text-brand font-bold mt-0.5 inline-block uppercase">
                              Rec: {jack.recommendedMarket}
                            </span>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="text-xs font-bold text-brand font-mono bg-brand-dim border border-brand/20 px-1.5 py-0.5 leading-none">
                            {jack.confidenceScore}%
                          </span>
                          <span className="text-[9px] text-deep-dim block mt-1 uppercase font-semibold">{jack.riskLevel}</span>
                        </div>
                      </div>
                    );
                  })}

                  {filteredJackpot.length === 0 && (
                    <div className="p-6 text-center text-xs text-deep-dim uppercase select-none font-mono bg-dark-card">
                      No jackpot selections above {minConfidence}%
                    </div>
                  )}
                </div>
              </div>

              {/* Matches to Avoid */}
              <div className="space-y-4">
                <h4 className="text-[10px] font-mono font-bold tracking-[0.15em] text-rose-500 uppercase flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-rose-500 animate-pulse" />
                  Trap Detector Alerts (Avoid)
                </h4>

                <div id="avoid-slate" className="space-y-3">
                  {bulletin.matchesToAvoid.map((avoid, idx) => (
                    <div 
                      key={avoid.matchId || `avoid-${idx}`}
                      className="bg-dark-card border border-rose-500/15 p-4 relative overflow-hidden"
                    >
                      <div className="absolute right-3 top-3">
                        <AlertTriangle className="w-4 h-4 text-rose-500/70" />
                      </div>

                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <span className="text-[9px] font-mono bg-rose-500/10 text-rose-400 border border-rose-500/20 px-2 py-0.5 inline-block font-bold uppercase">
                          {avoid.competition}
                        </span>
                        {avoid.matchDate && (
                          <span className="text-[9px] font-mono text-rose-450 bg-rose-950/20 border border-rose-500/15 px-2 py-0.5 inline-flex items-center gap-1 rounded-sm leading-none">
                            <Calendar className="w-2.5 h-2.5" />
                            {avoid.matchDate}
                          </span>
                        )}
                      </div>
                      <h5 className="text-sm font-black text-white uppercase tracking-wider font-mono">{avoid.matchName}</h5>
                      
                      <div className="mt-2 text-xs bg-rose-950/20 text-rose-300 p-2.5 border border-rose-500/5 leading-relaxed font-mono">
                        <span className="font-bold text-rose-450 block uppercase tracking-wider text-[9px] mb-1">FLAGGED RISK POINT:</span>
                        <span className="normal-case text-dim-text">{avoid.avoidReason}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}
