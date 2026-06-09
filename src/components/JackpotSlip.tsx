import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Trash2, 
  Copy, 
  Check, 
  Ticket, 
  Sliders, 
  Info, 
  Calendar, 
  Bell, 
  BellOff, 
  Sparkles, 
  Volume2, 
  AlertTriangle 
} from "lucide-react";

export interface JackpotMatchSelection {
  matchId: string;
  matchName: string;
  competition: string;
  recommendedMarket: string;
  confidenceScore: number;
  riskLevel: string;
  probability: number;
  matchDate?: string;
}

interface JackpotSlipProps {
  selectedMatches: JackpotMatchSelection[];
  onRemoveMatch: (matchId: string) => void;
  onClearSlip: () => void;
}

type NotificationSetting = NotificationPermission | "unsupported";

export default function JackpotSlip({ selectedMatches, onRemoveMatch, onClearSlip }: JackpotSlipProps) {
  const [minConfidenceFilter, setMinConfidenceFilter] = useState(75);
  const [copied, setCopied] = useState(false);
  const [showSummaryPreview, setShowSummaryPreview] = useState(false);
  const [copiedPreview, setCopiedPreview] = useState(false);

  // Notification states
  const [notiPermission, setNotiPermission] = useState<NotificationSetting>(() => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      return "unsupported";
    }
    return Notification.permission as NotificationSetting;
  });

  const [subscribedIds, setSubscribedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("turbo_subscribed_matches");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [toasts, setToasts] = useState<Array<{ id: string; title: string; message: string; type: string }>>([]);

  // Save subscription state
  useEffect(() => {
    localStorage.setItem("turbo_subscribed_matches", JSON.stringify(subscribedIds));
  }, [subscribedIds]);

  // Request browser push permission
  const requestPermission = () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setNotiPermission("unsupported");
      return;
    }
    try {
      Notification.requestPermission()
        .then((permission) => {
          setNotiPermission(permission);
        })
        .catch(() => {
          setNotiPermission("default");
        });
    } catch {
      setNotiPermission("unsupported");
    }
  };

  // Toast dispatcher helper
  const addToast = (title: string, message: string, type: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [{ id, title, message, type }, ...prev].slice(0, 4));
    
    // Auto-clear toast in 5 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  };

  // Handle active broadcast events from simulation radar
  useEffect(() => {
    const handleLiveEvent = (e: Event) => {
      const customEvent = e as CustomEvent<{
        matchId: string;
        homeTeam: string;
        awayTeam: string;
        matchName: string;
        score: [number, number];
        elapsed: number;
        type: "normal" | "danger" | "goal" | "save";
        message: string;
      }>;

      if (!customEvent.detail) return;
      const { matchId, homeTeam, awayTeam, matchName, score, elapsed, type, message } = customEvent.detail;

      // Find if we have a match in selected list that is subscribed
      const match = selectedMatches.find((m) => {
        if (!subscribedIds.includes(m.matchId)) return false;

        const mName = m.matchName.toLowerCase();
        const hName = homeTeam.toLowerCase();
        const aName = awayTeam.toLowerCase();
        const matchNameLower = matchName.toLowerCase();

        return (
          m.matchId === matchId ||
          mName.includes(hName) ||
          mName.includes(aName) ||
          matchNameLower.includes(mName) ||
          mName.includes(matchNameLower)
        );
      });

      if (!match) return;

      // Prepare Notification Payload
      let title = `[LIVE] ${match.matchName} - ${elapsed}'`;
      if (type === "goal") {
        title = `⚽ GOAL!!! ${homeTeam} ${score[0]} - ${score[1]} ${awayTeam}`;
      } else if (type === "danger") {
        title = `⚠️ DANGER ATTACK: ${match.matchName}`;
      } else if (type === "save") {
        title = `🧤 SAVED! ${match.matchName}`;
      }

      const bodyText = `${message} (Current Score: ${score[0]} - ${score[1]})`;

      // 1. Native Desktop Push
      if (notiPermission === "granted") {
        try {
          new Notification(title, {
            body: bodyText,
            icon: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='0.9em' font-size='90'>⚡</text></svg>"
          });
        } catch (err) {
          console.error("Desktop notification dispatch crashed: ", err);
        }
      }

      // 2. In-App HUD Toast Overlay
      addToast(title, bodyText, type);
    };

    window.addEventListener("turbo-live-match-event", handleLiveEvent);
    return () => {
      window.removeEventListener("turbo-live-match-event", handleLiveEvent);
    };
  }, [subscribedIds, selectedMatches, notiPermission]);

  // Test simulation helper
  const simulateTestPush = () => {
    let targetMatch = filteredMatches[0];
    if (!targetMatch && selectedMatches.length > 0) {
      targetMatch = selectedMatches[0];
    }

    if (!targetMatch) {
      targetMatch = {
        matchId: "mock-test",
        matchName: "France v Canada",
        competition: "International Friendly",
        recommendedMarket: "France Win (Draw No Bet)",
        confidenceScore: 89,
        riskLevel: "Low",
        probability: 0.89,
      };
    }

    // Auto-subscribe the match for testing visibility
    if (!subscribedIds.includes(targetMatch.matchId)) {
      setSubscribedIds((prev) => [...prev, targetMatch.matchId]);
    }

    const testMessages = [
      { title: `⚽ GOAL!!! ${targetMatch.matchName}`, body: "Superb curving volley into the upper-right crossbar netting! Score: 1-0", type: "goal" },
      { title: `⚠️ DANGER ATTACK: ${targetMatch.matchName}`, body: "Wide midfielder overrides local blocking backer, delivering high-tempo cross!", type: "danger" },
      { title: `🧤 ACROBATIC PARRIES: ${targetMatch.matchName}`, body: "Goalkeeper dives left to intercept direct set-piece curling projectile!", type: "save" },
    ];

    const pick = testMessages[Math.floor(Math.random() * testMessages.length)];

    if (notiPermission === "granted") {
      try {
        new Notification(pick.title, {
          body: pick.body,
          icon: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='0.9em' font-size='90'>⚡</text></svg>"
        });
      } catch (err) {
        console.error("Browser desktop push errored out: ", err);
      }
    }

    addToast(pick.title, pick.body, pick.type);
  };

  // Toggle match alert state
  const handleToggleSubscription = (matchId: string) => {
    setSubscribedIds((prev) => {
      const isSubscribed = prev.includes(matchId);
      if (isSubscribed) {
        return prev.filter((id) => id !== matchId);
      } else {
        // request permission on first subscribe if default
        if (notiPermission === "default") {
          requestPermission();
        }
        return [...prev, matchId];
      }
    });
  };

  // Filter selected matches dynamically based on confidence slider
  const filteredMatches = selectedMatches.filter(m => m.confidenceScore >= minConfidenceFilter);

  // Mathematical composite probability calculation: product of all independent probabilities
  const calculateCompositeProbability = () => {
    if (filteredMatches.length === 0) return 0;
    const probabilityProduct = filteredMatches.reduce((acc, match) => {
      const prob = match.probability || (match.confidenceScore / 100);
      return acc * prob;
    }, 1);
    return parseFloat((probabilityProduct * 100).toFixed(1));
  };

  const compositeProbability = calculateCompositeProbability();

  const getFormattedSummary = () => {
    if (filteredMatches.length === 0) return "No matches selected meeting the active confidence filter.";

    let ticketText = `⚡️ TURBO SELECTOR - AI INTEL TICKET ⚡️\n`;
    ticketText += `Date: ${new Date().toLocaleDateString()}\n`;
    ticketText += `Count: ${filteredMatches.length} Matches Selected\n`;
    ticketText += `Composite Ticket Probability: ${compositeProbability}%\n`;
    ticketText += `===================================\n\n`;

    filteredMatches.forEach((match, index) => {
      ticketText += `${index + 1}. ${match.matchName}\n`;
      ticketText += `   🏆 Competition: ${match.competition}\n`;
      ticketText += `   🎯 Recommended Market: ${match.recommendedMarket}\n`;
      ticketText += `   📈 Confidence Score: ${match.confidenceScore}% (${match.riskLevel} Risk)\n`;
      ticketText += `-----------------------------------\n`;
    });

    ticketText += `\nAlways manage risk. Disclaim: Analytical predictions based on objective metrics — no 100% guarantees present.`;
    return ticketText;
  };

  const handleExport = () => {
    if (filteredMatches.length === 0) return;
    const ticketText = getFormattedSummary();

    navigator.clipboard.writeText(ticketText)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(err => console.error("Could not copy ticket: ", err));
  };

  return (
    <div id="turbo-jackpot-builder" className="bg-dark-card border border-dark-border p-6 space-y-6">
      
      {/* HUD Notification toasts overlay */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-3rem)] pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 50, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, y: -20, transition: { duration: 0.15 } }}
              className="pointer-events-auto bg-black/95 border-l-4 border-brand p-4 shadow-2xl flex flex-col border border-dark-border rounded shadow-[0_8px_30px_rgb(0,0,0,0.8)] backdrop-blur-md"
            >
              <div className="flex items-center justify-between gap-3 font-mono">
                <span className="text-[10px] text-brand font-black tracking-widest uppercase flex items-center gap-1.5 break-all">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-brand animate-ping" />
                  Live Event Signal
                </span>
                <button
                  onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
                  className="text-deep-dim hover:text-white text-[10px] cursor-pointer"
                >
                  ✕
                </button>
              </div>
              <h5 className="text-[11px] font-bold text-white uppercase mt-1.5 tracking-tight font-mono">
                {toast.title}
              </h5>
              <p className="text-[10px] uppercase mt-1 text-deep-dim leading-relaxed font-mono">
                {toast.message}
              </p>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between border-b border-dark-border pb-4">
        <h3 className="text-sm font-bold tracking-[0.15em] text-deep-dim flex items-center gap-2 uppercase font-mono">
          <Ticket className="w-4 h-4 text-brand" />
          Jackpot Ticket Builder
        </h3>
        {filteredMatches.length > 0 && (
          <button 
            id="clear-slip-btn"
            onClick={onClearSlip}
            className="text-[10px] font-bold font-mono uppercase tracking-wider text-rose-400 hover:text-rose-300 transition-colors cursor-pointer"
          >
            Clear Slip ({filteredMatches.length})
          </button>
        )}
      </div>

      {/* No selection warning */}
      {selectedMatches.length === 0 ? (
        <div className="text-center py-10 space-y-2">
          <div className="inline-flex items-center justify-center p-3 bg-brand-dim text-brand mb-2 rounded">
            <Ticket className="w-5 h-5" />
          </div>
          <p className="text-xs font-bold text-white uppercase tracking-wider font-mono">Jackpot Slip is Empty</p>
          <p className="text-[11px] text-deep-dim max-w-xs mx-auto uppercase tracking-wide leading-relaxed">
            Review the Daily Bulletin and tick matches on the left, or run custom matchup simulations to load selections into the ticket.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          
          {/* Slider filters */}
          <div className="bg-[#111111] border border-dark-border p-4 space-y-3 font-mono">
            <div className="flex justify-between items-center text-[10px]">
              <span className="text-deep-dim font-bold flex items-center gap-1.5 uppercase">
                <Sliders className="w-3.5 h-3.5 text-brand" /> Filter Threshold
              </span>
              <span className="text-white font-bold uppercase">Exclude below {minConfidenceFilter}%</span>
            </div>
            
            <input 
              id="confidence-slider"
              type="range" 
              min="75" 
              max="95" 
              value={minConfidenceFilter} 
              onChange={(e) => setMinConfidenceFilter(parseInt(e.target.value))}
              className="w-full h-1 bg-dark-border rounded cursor-pointer accent-brand"
            />
            
            <div className="flex justify-between text-[9px] text-deep-dim font-bold uppercase">
              <span>75% (Mod)</span>
              <span>85% (Strong)</span>
              <span>95% (Elite)</span>
            </div>
          </div>

          {/* New subscription toggling settings panel */}
          {filteredMatches.length > 0 && (
            <div className="bg-[#111111]/80 border border-dark-border/80 p-3.5 space-y-2.5 font-mono">
              <div className="flex justify-between items-center text-[10px]">
                <span className="text-deep-dim font-bold flex items-center gap-1.5 uppercase">
                  <Bell className="w-3.5 h-3.5 text-brand" /> Radar Dispatchers
                </span>
                <span className={`text-[9px] px-1.5 py-0.5 rounded font-black border uppercase ${
                  notiPermission === "granted" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30" :
                  notiPermission === "denied" ? "bg-rose-500/10 text-rose-400 border-rose-500/20" :
                  "bg-amber-500/10 text-amber-400 border-amber-500/30"
                }`}>
                  {notiPermission === "granted" ? "Push Enacted" :
                   notiPermission === "denied" ? "Push Blocked" :
                   notiPermission === "unsupported" ? "HUD Fallback" : "Press to active"}
                </span>
              </div>

              <p className="text-[10px] text-[#777] uppercase leading-relaxed leading-[1.3] tracking-wide">
                {notiPermission === "granted" 
                  ? "System has registered browser notifications. Click the bell on any match to subscribe."
                  : notiPermission === "denied"
                  ? "Browser alerts blocked. Floating HUD toasts will render alerts natively in-app."
                  : "Enable desktop audio/visual push alerts for matched scores & live updates."}
              </p>

              <div className="flex gap-2 pt-1">
                {(notiPermission === "default" || notiPermission === "denied") && (
                  <button
                    id="request-push-perm-btn"
                    onClick={requestPermission}
                    className="flex-1 bg-brand-dim/30 hover:bg-brand-dim/55 border border-brand/20 text-brand py-1.5 px-2 text-[9px] font-black uppercase cursor-pointer transition-all"
                  >
                    Authorize Browser Push
                  </button>
                )}

                <button
                  id="send-test-push-btn"
                  onClick={simulateTestPush}
                  className="flex-1 bg-dark-border hover:bg-[#222] border border-dark-border/80 text-white py-1.5 px-2 text-[9px] font-black uppercase cursor-pointer transition-all flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-brand" /> Test Alert HUD
                </button>
              </div>
            </div>
          )}

          {/* Ticket matches list */}
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1 font-mono uppercase">
            <AnimatePresence initial={false} mode="popLayout">
              {filteredMatches.map((match) => {
                const isSubscribed = subscribedIds.includes(match.matchId);
                return (
                  <motion.div 
                    layout
                    key={match.matchId}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.9, x: -15, height: 0, margin: 0, padding: 0 }}
                    transition={{ duration: 0.25, ease: "easeInOut" }}
                    className="bg-[#111111] border border-dark-border p-3 flex items-center justify-between gap-3 group hover:border-[#222] overflow-hidden"
                  >
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[9px] text-deep-dim block leading-none font-bold">{match.competition}</span>
                        {match.matchDate && (
                          <span className="text-[8px] font-mono text-brand/80 bg-brand-dim/30 border border-brand/10 px-1 py-0.5 rounded-sm flex items-center gap-0.5 leading-none">
                            <Calendar className="w-2.5 h-2.5" />
                            {match.matchDate}
                          </span>
                        )}
                      </div>
                      <h4 className="text-xs font-bold text-gray-200">{match.matchName}</h4>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-brand">{match.recommendedMarket}</span>
                        <span className="text-[9px] text-deep-dim">• CONF: {match.confidenceScore}%</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {/* Subscription Notification Bell Toggle */}
                      <button
                        id={`toggle-notification-${match.matchId}`}
                        onClick={() => handleToggleSubscription(match.matchId)}
                        className={`p-1.5 rounded cursor-pointer transition-all border ${
                          isSubscribed 
                            ? "bg-brand/10 text-brand border-brand/30 hover:bg-brand/20 shadow-sm shadow-brand/10" 
                            : "text-deep-dim/80 border-transparent hover:text-brand hover:bg-brand/10"
                        }`}
                        title={isSubscribed ? "Alerts Active (Click to unsubscribe)" : "Activate Live Score Alerts"}
                      >
                        {isSubscribed ? (
                          <Bell className="w-3.5 h-3.5 fill-brand animate-pulse" />
                        ) : (
                          <BellOff className="w-3.5 h-3.5" />
                        )}
                      </button>

                      <button 
                        id={`remove-slip-item-${match.matchId}`}
                        onClick={() => onRemoveMatch(match.matchId)}
                        className="text-deep-dim hover:text-rose-500 p-1.5 rounded hover:bg-rose-500/10 cursor-pointer transition-all shrink-0"
                        title="Remove selection"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {filteredMatches.length === 0 && selectedMatches.length > 0 && (
              <p className="text-center text-[10px] text-rose-400 font-bold tracking-wider py-4">
                ALL SELECTIONS LOWER THAN Minimum THRESHOLD Cutoff limit ({minConfidenceFilter}%)
              </p>
            )}
          </div>

          {/* Math Board (Mathematical probability panel) */}
          {filteredMatches.length > 0 && (
            <div className="bg-brand-dim border border-brand/20 p-4 text-center relative overflow-hidden font-mono">
              <span className="text-[9px] bg-brand-dim border border-brand/30 text-brand px-2 py-0.5 rounded inline-block font-bold uppercase tracking-wider mb-2">
                Mathematical Modeling Engine
              </span>
              
              <div className="space-y-0.5">
                <span className="text-[9px] text-brand block font-bold uppercase tracking-widest">AGGREGATE PROBABILISTIC SUCCESS</span>
                <span className="text-4xl font-extrabold text-white tracking-tight italic font-display">{compositeProbability}%</span>
              </div>
              
              <div className="mt-3 flex justify-center items-center gap-1.5 bg-[#050505] p-2.5 text-[9px] text-deep-dim text-center border border-dark-border uppercase tracking-tight">
                <Info className="w-3 h-3 text-brand shrink-0" />
                <span>Computed joint: P(T) = {filteredMatches.map(m => (m.probability || m.confidenceScore/100).toFixed(2)).join(" × ")}</span>
              </div>
            </div>
          )}

          {/* Formatted Clipboard Summary Generator */}
          {filteredMatches.length > 0 && (
            <div className="bg-[#111111] border border-dark-border p-4.5 space-y-3.5 font-mono rounded-lg shadow-inner">
              <div className="flex justify-between items-center">
                <span className="text-[10px] text-deep-dim font-bold uppercase flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-brand" /> Summary Clipboard Desk
                </span>
                <button
                  id="toggle-summary-preview-btn"
                  onClick={() => setShowSummaryPreview(!showSummaryPreview)}
                  className="text-[9px] text-brand hover:text-brand-hover tracking-wider font-bold uppercase transition duration-150 ease-in-out cursor-pointer bg-brand-dim/30 hover:bg-brand-dim/50 border border-brand/20 px-2.5 py-1 rounded"
                >
                  {showSummaryPreview ? "Hide Preview" : "Preview Feed"}
                </button>
              </div>

              <div className="flex gap-2">
                <button
                  id="generate-copy-text"
                  onClick={() => {
                    const txt = getFormattedSummary();
                    navigator.clipboard.writeText(txt)
                      .then(() => {
                        setCopiedPreview(true);
                        setTimeout(() => setCopiedPreview(false), 2000);
                      })
                      .catch(e => console.error("Clipboard write error:", e));
                  }}
                  className="w-full bg-[#162235] hover:bg-brand/10 text-white hover:text-brand border border-[#2d4d75] hover:border-brand/40 py-2.5 px-3 text-[10px] font-bold uppercase tracking-widest cursor-pointer transition-all flex items-center justify-center gap-2 rounded-sm"
                >
                  {copiedPreview ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-brand" />
                      <span className="text-brand">Summary Copied Successfully!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-brand/85" />
                      <span>Copy Match Summary (Clipboard)</span>
                    </>
                  )}
                </button>
              </div>

              <AnimatePresence>
                {showSummaryPreview && (
                  <motion.div
                    key="summary-preview-area"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="relative space-y-1.5 pt-1 overflow-hidden"
                  >
                    <label htmlFor="clipboard-summary-textarea" className="block text-[9px] text-[#777] font-bold uppercase tracking-wider">
                      Clipboard Feed Output Preview
                    </label>
                    <textarea
                      id="clipboard-summary-textarea"
                      readOnly
                      value={getFormattedSummary()}
                      rows={6}
                      className="w-full bg-black/60 border border-dark-border text-[10px] p-2.5 rounded text-dim-text font-mono leading-relaxed focus:outline-none focus:border-brand/50 resize-none whitespace-pre select-all shadow-inner"
                      onClick={(e) => {
                        (e.target as HTMLTextAreaElement).select();
                      }}
                    />
                    <div className="text-[8px] text-[#555] text-right font-medium uppercase font-mono tracking-widest">
                      * Click inside text area to select and copy custom extracts
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* Actions */}
          <button
            id="export-ticket-btn"
            disabled={filteredMatches.length === 0}
            onClick={handleExport}
            className="w-full bg-brand hover:bg-brand-hover disabled:bg-dark-border disabled:text-deep-dim text-dark-bg font-black uppercase tracking-widest py-3 px-4 text-xs flex items-center justify-center gap-2 cursor-pointer transition-all transition-colors font-mono"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-dark-bg" />
                <span>Ticket Copied to Clipboard!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copy & Export Intelligence Ticket</span>
              </>
            )}
          </button>

        </div>
      )}

    </div>
  );
}
