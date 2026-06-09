import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Zap, 
  Tv, 
  Activity, 
  TrendingUp, 
  Award, 
  Sliders, 
  Volume2, 
  VolumeX, 
  Flame, 
  Clock,
  ChevronRight,
  Sparkles
} from "lucide-react";

// Types for matches and coordinate points
interface MatchFixture {
  id: string;
  homeTeam: string;
  awayTeam: string;
  competition: string;
  score: [number, number];
  elapsed: number;
  status: "LIVE" | "HALFTIME" | "UPCOMING" | "FINISHED";
  possession: number; // Home %
  shotsHome: number;
  shotsAway: number;
  threatLevel: number; // 0-100 indicating active tempo
}

interface PlayerNode {
  id: string;
  team: "home" | "away" | "gk_home" | "gk_away";
  label: string;
  baseX: number;
  baseY: number;
  currentX: number;
  currentY: number;
}

export default function LivePitchSimulator() {
  const [fixtures, setFixtures] = useState<MatchFixture[]>([
    {
      id: "live-1",
      homeTeam: "France",
      awayTeam: "Canada",
      competition: "International Friendly (June 2026)",
      score: [1, 0],
      elapsed: 64,
      status: "LIVE",
      possession: 58,
      shotsHome: 9,
      shotsAway: 4,
      threatLevel: 65,
    },
    {
      id: "live-2",
      homeTeam: "England",
      awayTeam: "Iceland",
      competition: "UEFA Friendly Elite",
      score: [2, 1],
      elapsed: 41,
      status: "LIVE",
      possession: 62,
      shotsHome: 12,
      shotsAway: 3,
      threatLevel: 80,
    },
    {
      id: "live-3",
      homeTeam: "Italy",
      awayTeam: "Wales",
      competition: "Europe Warm-Up Cup",
      score: [0, 1],
      elapsed: 18,
      status: "LIVE",
      possession: 47,
      shotsHome: 2,
      shotsAway: 5,
      threatLevel: 42,
    },
  ]);

  const [selectedMatchId, setSelectedMatchId] = useState<string>("live-1");
  const selectedMatch = fixtures.find(f => f.id === selectedMatchId) || fixtures[0];

  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [simulationSpeed, setSimulationSpeed] = useState<"normal" | "fast">("normal");
  const [commentary, setCommentary] = useState<Array<{ time: string; text: string; type: "normal" | "danger" | "goal" | "save" }>>([
    { time: "60'", text: "France controls the flow in central midfield, building slow possession.", type: "normal" },
    { time: "62'", text: "Mbappé coordinates with Griezmann. Shot deflected for a corner!", type: "normal" },
    { time: "64'", text: "Live radar tracking initialized. Tactical pitch data running smoothly.", type: "normal" },
  ]);

  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);

  // Ball position state
  const [ballPos, setBallPos] = useState({ x: 200, y: 120 });
  const [ballRotating, setBallRotating] = useState(false);

  // Tactical play sequence state
  const [activePlayState, setActivePlayState] = useState<"idle" | "midfield" | "wing_attack_home" | "wing_attack_away" | "shooting_sequence_home" | "shooting_sequence_away" | "goal_scored" | "saved">("midfield");
  const [lastActionMessage, setLastActionMessage] = useState<string>("France controls the ball in midfield.");

  // Base coordinates container size: SVG size is 400x240
  // Team A (Home, moves left-to-right) | Team B (Away, moves right-to-left)
  const [players, setPlayers] = useState<PlayerNode[]>([
    { id: "h1", team: "gk_home", label: "GK", baseX: 30, baseY: 120, currentX: 30, currentY: 120 },
    { id: "h2", team: "home", label: "CB", baseX: 90, baseY: 80, currentX: 90, currentY: 80 },
    { id: "h3", team: "home", label: "CB", baseX: 90, baseY: 160, currentX: 90, currentY: 160 },
    { id: "h4", team: "home", label: "CM", baseX: 160, baseY: 60, currentX: 160, currentY: 60 },
    { id: "h5", team: "home", label: "CM", baseX: 160, baseY: 180, currentX: 160, currentY: 180 },
    { id: "h6", team: "home", label: "AM", baseX: 210, baseY: 120, currentX: 210, currentY: 120 },
    { id: "h7", team: "home", label: "LW", baseX: 260, baseY: 50, currentX: 260, currentY: 50 },
    { id: "h8", team: "home", label: "RW", baseX: 260, baseY: 190, currentX: 260, currentY: 190 },
    { id: "h9", team: "home", label: "ST", baseX: 310, baseY: 120, currentX: 310, currentY: 120 },

    { id: "a1", team: "gk_away", label: "GK", baseX: 370, baseY: 120, currentX: 370, currentY: 120 },
    { id: "a2", team: "away", label: "CB", baseX: 310, baseY: 80, currentX: 310, currentY: 80 },
    { id: "a3", team: "away", label: "CB", baseX: 310, baseY: 160, currentX: 310, currentY: 160 },
    { id: "a4", team: "away", label: "CM", baseX: 240, baseY: 60, currentX: 240, currentY: 60 },
    { id: "a5", team: "away", label: "CM", baseX: 240, baseY: 180, currentX: 240, currentY: 180 },
    { id: "a6", team: "away", label: "AM", baseX: 190, baseY: 120, currentX: 190, currentY: 120 },
    { id: "a7", team: "away", label: "LW", baseX: 140, baseY: 50, currentX: 140, currentY: 50 },
    { id: "a8", team: "away", label: "RW", baseX: 140, baseY: 190, currentX: 140, currentY: 190 },
    { id: "a9", team: "away", label: "ST", baseX: 90, baseY: 120, currentX: 90, currentY: 120 },
  ]);

  // Audio helper (synthesized computer beeps for accessibility and retro futuristic feedback)
  const triggerAudioSfx = (freq: number, type: "sine" | "square" | "triangle" = "sine", duration = 0.1) => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.00001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (_) {}
  };

  // Log new commentary helper
  const addCommentary = (text: string, type: "normal" | "danger" | "goal" | "save" = "normal") => {
    const timeLabel = `${selectedMatch.elapsed}'`;
    setCommentary(prev => [
      { time: timeLabel, text, type },
      ...prev.slice(0, 19), // retain last 20 comments
    ]);

    // Dispatch custom event for Jackpot Slip subscription engine
    try {
      const liveEvt = new CustomEvent("turbo-live-match-event", {
        detail: {
          matchId: selectedMatchId,
          homeTeam: selectedMatch.homeTeam,
          awayTeam: selectedMatch.awayTeam,
          matchName: `${selectedMatch.homeTeam} - ${selectedMatch.awayTeam}`,
          score: selectedMatch.score,
          elapsed: selectedMatch.elapsed,
          type: type, // 'normal' | 'danger' | 'goal' | 'save'
          message: text,
        }
      });
      window.dispatchEvent(liveEvt);
    } catch (e) {
      console.error("Failed to dispatch live match event CustomEvent", e);
    }
  };

  // Run dynamic simulation loop
  useEffect(() => {
    if (!isPlaying) return;

    const intervalTime = simulationSpeed === "fast" ? 2200 : 4500;
    
    const runSimulationStep = () => {
      // 1. Advance Match Clock
      setFixtures(prevFixtures => 
        prevFixtures.map(fixture => {
          if (fixture.id !== selectedMatchId) return fixture;
          const nextTime = fixture.elapsed >= 90 ? 1 : fixture.elapsed + 1;
          
          // Random score booster on very rare interval (0.8% chance per tick)
          let updatedScore = [...fixture.score] as [number, number];
          return {
            ...fixture,
            elapsed: nextTime,
            score: updatedScore
          };
        })
      );

      // 2. Select a random tactical action to animate
      const states: typeof activePlayState[] = [
        "midfield", 
        "wing_attack_home", 
        "wing_attack_away", 
        "shooting_sequence_home", 
        "shooting_sequence_away"
      ];
      // Weighted index favoring attacks of the homeTeam or awayTeam based on possession ratios
      const randomState = states[Math.floor(Math.random() * states.length)];
      triggerStateSequence(randomState);
    };

    const timer = setInterval(runSimulationStep, intervalTime);
    return () => clearInterval(timer);
  }, [isPlaying, selectedMatchId, fixtures, simulationSpeed, soundEnabled]);

  // Handle the coordinate and ball triggers based on State Sequence
  const triggerStateSequence = (state: typeof activePlayState) => {
    setActivePlayState(state);
    setBallRotating(true);
    setTimeout(() => setBallRotating(false), 800);

    const homeName = selectedMatch.homeTeam;
    const awayName = selectedMatch.awayTeam;

    switch (state) {
      case "midfield": {
        // Reset players near base positions with small variation noise
        setPlayers(prev => prev.map(p => ({
          ...p,
          currentX: p.baseX + (Math.random() * 14 - 7),
          currentY: p.baseY + (Math.random() * 14 - 7),
        })));
        // Place ball in midfield
        const ballX = 180 + Math.floor(Math.random() * 40);
        const ballY = 80 + Math.floor(Math.random() * 80);
        setBallPos({ x: ballX, y: ballY });

        const commentaryPhrases = [
          `Midfield duel: ${homeName} is keeping a tidy shape, distributing lateral passes.`,
          `${awayName} is pressing high, attempting to pinch possession.`,
          `Possession battle tightens in the center circle. Both teams testing team blocks.`,
          `High press from ${homeName} forces a backward header toward the goalkeeper.`
        ];
        const msg = commentaryPhrases[Math.floor(Math.random() * commentaryPhrases.length)];
        setLastActionMessage(msg);
        addCommentary(msg, "normal");
        triggerAudioSfx(260, "sine", 0.08);
        break;
      }

      case "wing_attack_home": {
        // Home Team A pushes down wing
        const side = Math.random() > 0.5 ? "right" : "left";
        const wingY = side === "left" ? 45 : 195;

        setPlayers(prev => prev.map(p => {
          if (p.id === "h7" && side === "left") { // Left Winger
            return { ...p, currentX: 300, currentY: wingY };
          }
          if (p.id === "h8" && side === "right") { // Right Winger
            return { ...p, currentX: 300, currentY: wingY };
          }
          if (p.team === "away") { // defenders rush to block wing
            return { ...p, currentX: p.baseX - 35, currentY: p.baseY + (p.baseY < 120 ? -15 : 15) };
          }
          return { ...p, currentX: p.baseX + 15, currentY: p.baseY };
        }));

        setBallPos({ x: 290, y: wingY });
        const msg = `⚡ Rapid buildup! ${homeName} exploits the ${side} wing with high-pace wing overlays.`;
        setLastActionMessage(msg);
        addCommentary(msg, "normal");
        
        // Update live threat index
        setFixtures(prev => prev.map(f => f.id === selectedMatchId ? { ...f, threatLevel: 78 } : f));
        triggerAudioSfx(380, "triangle", 0.12);
        break;
      }

      case "wing_attack_away": {
        // Away Team B pushes down wing
        const side = Math.random() > 0.5 ? "right" : "left";
        const wingY = side === "left" ? 45 : 195;

        setPlayers(prev => prev.map(p => {
          if (p.id === "a7" && side === "left") { // Winger
            return { ...p, currentX: 110, currentY: wingY };
          }
          if (p.id === "a8" && side === "right") {
            return { ...p, currentX: 110, currentY: wingY };
          }
          if (p.team === "home") { // defenders rush left
            return { ...p, currentX: p.baseX + 35, currentY: p.baseY + (p.baseY < 120 ? -15 : 15) };
          }
          return { ...p, currentX: p.baseX - 20, currentY: p.baseY };
        }));

        setBallPos({ x: 110, y: wingY });
        const msg = `⚠️ Tactical counter! ${awayName} bursts forward down the ${side} flank.`;
        setLastActionMessage(msg);
        addCommentary(msg, "normal");

        setFixtures(prev => prev.map(f => f.id === selectedMatchId ? { ...f, threatLevel: 72 } : f));
        triggerAudioSfx(340, "triangle", 0.1);
        break;
      }

      case "shooting_sequence_home": {
        // France/home team drives key pass into box & shoots
        // Attacking striker and GK position change
        setPlayers(prev => prev.map(p => {
          if (p.id === "h9") return { ...p, currentX: 340, currentY: 120 }; // ST in box
          if (p.id === "a1") return { ...p, currentX: 382, currentY: 105 + Math.random() * 30 }; // GK alert
          if (p.id === "a2" || p.id === "a3") return { ...p, currentX: 350, currentY: p.baseY }; // defense compressed
          return { ...p, currentX: p.baseX + 25, currentY: p.baseY };
        }));

        setBallPos({ x: 345, y: 120 });
        const msg = `🔥 DANGER BOX SCAN! ${homeName}'s midfielder slips a magnificent through ball into the penalty spot!`;
        setLastActionMessage(msg);
        addCommentary(msg, "danger");

        setFixtures(prev => prev.map(f => f.id === selectedMatchId ? { ...f, threatLevel: 95 } : f));
        triggerAudioSfx(480, "square", 0.15);

        // Chain outcome sequence: Shot -> Goal vs Save
        setTimeout(() => {
          if (!isPlaying) return;
          const isGoal = Math.random() > 0.45; // 55% chance of goal on attack trigger
          if (isGoal) {
            setBallPos({ x: 398, y: 112 + Math.floor(Math.random() * 16) }); // into Net!
            setFixtures(prev => prev.map(f => {
              if (f.id !== selectedMatchId) return f;
              const curScore = [...f.score] as [number, number];
              curScore[0] = curScore[0] + 1;
              return { ...f, score: curScore, shotsHome: f.shotsHome + 1, threatLevel: 10 };
            }));
            setActivePlayState("goal_scored");
            addCommentary(`⚽ GOAL!!! Splendid execution inside the box by ${homeName}! The net ripples!`, "goal");
            setLastActionMessage(`Goal scored by ${homeName}!`);
            triggerAudioSfx(880, "square", 0.5);
          } else {
            // Saved or missed
            const isSave = Math.random() > 0.4;
            setBallPos({ x: 385 + Math.random() * 10, y: Math.random() > 0.5 ? 60 : 180 }); // wide deflection
            setFixtures(prev => prev.map(f => f.id === selectedMatchId ? { ...f, shotsHome: f.shotsHome + 1, threatLevel: 30 } : f));
            setActivePlayState("saved");
            if (isSave) {
              addCommentary(`🧤 WHAT A SAVE! The goalkeeper for ${awayName} makes an incredible acrobatic tip-over!`, "save");
              setLastActionMessage(`Stellar save by ${awayName} goalkeeper.`);
              triggerAudioSfx(420, "sine", 0.3);
            } else {
              addCommentary(`🚀 SHOT WIDE! The ball flies narrowly past the top-right crossbar!`, "normal");
              setLastActionMessage(`Shot went wide by ${homeName}.`);
              triggerAudioSfx(200, "triangle", 0.25);
            }
          }
        }, 1100);
        break;
      }

      case "shooting_sequence_away": {
        // Canada/away team drives key pass into home goal & shoots
        setPlayers(prev => prev.map(p => {
          if (p.id === "a9") return { ...p, currentX: 60, currentY: 120 }; // ST in box
          if (p.id === "h1") return { ...p, currentX: 18, currentY: 110 + Math.random() * 20 }; // GK active
          if (p.id === "h2" || p.id === "h3") return { ...p, currentX: 50, currentY: p.baseY }; // defense compressed
          return { ...p, currentX: p.baseX - 25, currentY: p.baseY };
        }));

        setBallPos({ x: 55, y: 120 });
        const msg = `🔥 CRITICAL DEFENSIVE GAP! ${awayName} bypasses the central line with an overhead cross!`;
        setLastActionMessage(msg);
        addCommentary(msg, "danger");

        setFixtures(prev => prev.map(f => f.id === selectedMatchId ? { ...f, threatLevel: 92 } : f));
        triggerAudioSfx(480, "square", 0.15);

        // Chain outcome sequence: Shot -> Goal vs Save
        setTimeout(() => {
          if (!isPlaying) return;
          const isGoal = Math.random() > 0.65; // lower goal probability overlay for away team to preserve accuracy
          if (isGoal) {
            setBallPos({ x: 2, y: 115 + Math.floor(Math.random() * 12) }); // into net!
            setFixtures(prev => prev.map(f => {
              if (f.id !== selectedMatchId) return f;
              const curScore = [...f.score] as [number, number];
              curScore[1] = curScore[1] + 1;
              return { ...f, score: curScore, shotsAway: f.shotsAway + 1, threatLevel: 10 };
            }));
            setActivePlayState("goal_scored");
            addCommentary(`⚽ GOAL!!! ${awayName} silences the stadium! Absolute clinical counter finishing!`, "goal");
            setLastActionMessage(`Goal scored by ${awayName}!`);
            triggerAudioSfx(880, "square", 0.5);
          } else {
            const isSave = Math.random() > 0.3;
            setBallPos({ x: 15 + Math.random() * 10, y: Math.random() > 0.5 ? 50 : 190 }); // deflected
            setFixtures(prev => prev.map(f => f.id === selectedMatchId ? { ...f, shotsAway: f.shotsAway + 1, threatLevel: 25 } : f));
            setActivePlayState("saved");
            if (isSave) {
              addCommentary(`🧤 UNBELIEVABLE BLOCK! The goalkeeper for ${homeName} parries it down onto the turf!`, "save");
              setLastActionMessage(`Ball saved by ${homeName} goalkeeper.`);
              triggerAudioSfx(420, "sine", 0.3);
            } else {
              addCommentary(`🚀 INACCURATE ATTEMPT! Striker's effort gets blasted into the rowdy stands view.`, "normal");
              setLastActionMessage(`Inaccurate shot by ${awayName}.`);
              triggerAudioSfx(220, "triangle", 0.2);
            }
          }
        }, 1100);
        break;
      }
    }
  };

  const handleManualAction = (type: "home_wing" | "away_wing" | "home_attack" | "away_attack" | "reset") => {
    if (type === "home_wing") triggerStateSequence("wing_attack_home");
    else if (type === "away_wing") triggerStateSequence("wing_attack_away");
    else if (type === "home_attack") triggerStateSequence("shooting_sequence_home");
    else if (type === "away_attack") triggerStateSequence("shooting_sequence_away");
    else if (type === "reset") {
      setFixtures(prev => prev.map(f => f.id === selectedMatchId ? { ...f, score: [0, 0], elapsed: 5, shotsHome: 1, shotsAway: 1, threatLevel: 40 } : f));
      triggerStateSequence("midfield");
      addCommentary(`🔄 Simulation logs flushed. Reseeding live fixture countdown.`, "normal");
    }
  };

  return (
    <div id="radar-live-tracker" className="bg-dark-card border border-dark-border p-5 relative overflow-hidden flex flex-col space-y-6">
      {/* Absolute Corner styling hooks */}
      <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-brand/40"></div>
      <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-brand/40"></div>
      
      {/* Visual Widget Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-dark-border/60">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1 rounded bg-brand/10 text-brand">
              <Tv className="w-4 h-4 animate-pulse" />
            </span>
            <h3 className="text-sm font-black uppercase tracking-wider font-mono text-white">
              Tactical Pitch Radar & Match Simulator
            </h3>
            <span className="text-[8px] bg-red-600 text-white font-mono uppercase font-bold px-1.5 py-0.5 rounded animate-pulse">
              LIVE Feed
            </span>
          </div>
          <p className="text-[10px] text-deep-dim uppercase tracking-widest font-mono mt-1">
            Simulated 2D position tracks • Ball trajectories & Attack sequences
          </p>
        </div>

        {/* Action Toggle controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Sound Synthesizer toggle */}
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`px-2.5 py-1 text-[9px] font-mono uppercase tracking-wider border rounded-sm flex items-center gap-1.5 cursor-pointer transition-all ${
              soundEnabled ? "bg-brand/20 border-brand/40 text-brand font-bold" : "bg-transparent border-dark-border text-deep-dim hover:text-white"
            }`}
            title="Toggle audio synth sound effects"
          >
            {soundEnabled ? <Volume2 className="w-3 h-3" /> : <VolumeX className="w-3 h-3" />}
            {soundEnabled ? "Audio ON" : "Audio OFF"}
          </button>

          {/* Speed settings */}
          <button
            onClick={() => setSimulationSpeed(simulationSpeed === "normal" ? "fast" : "normal")}
            className={`px-2.5 py-1 text-[9px] font-mono uppercase border rounded-sm flex items-center gap-1 cursor-pointer transition-all ${
              simulationSpeed === "fast" ? "bg-amber-500/10 border-amber-500/20 text-amber-400" : "bg-transparent border-dark-border text-deep-dim"
            }`}
          >
            <Activity className="w-3 h-3" />
            Speed: {simulationSpeed === "normal" ? "1x" : "2x"}
          </button>

          {/* Play state */}
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`px-3 py-1 text-[10px] font-mono font-bold uppercase rounded-sm flex items-center gap-1.5 cursor-pointer transition-all ${
              isPlaying ? "bg-amber-500 hover:bg-amber-600 text-dark-bg" : "bg-brand hover:bg-brand-hover text-dark-bg"
            }`}
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5 fill-dark-bg" />
                Pause
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-dark-bg" />
                Resume
              </>
            )}
          </button>
        </div>
      </div>

      {/* Mini Selector for current matches */}
      <div className="flex sm:grid sm:grid-cols-3 gap-3 overflow-x-auto sm:overflow-visible pb-2 sm:pb-0 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-dark-border snap-x select-none">
        {fixtures.map((fix) => {
          const isSelected = fix.id === selectedMatchId;
          return (
            <button
              key={fix.id}
              onClick={() => {
                setSelectedMatchId(fix.id);
                triggerStateSequence("midfield");
                triggerAudioSfx(220, "sine", 0.05);
              }}
              className={`p-3 border text-left flex flex-col justify-between font-mono uppercase transition-all rounded-sm cursor-pointer shrink-0 w-64 sm:w-auto snap-start ${
                isSelected 
                  ? "bg-dark-gray border-brand/65 shadow-[0_0_12px_rgba(207,252,2,0.06)]"
                  : "bg-[#080808] border-dark-border/50 hover:bg-dark-gray hover:border-[#333]"
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-[9px] mb-1.5 text-deep-dim">
                <span className="truncate max-w-[130px] font-bold">{fix.competition}</span>
                <span className="flex items-center gap-1 shrink-0 bg-black/40 px-1 py-0.5 rounded border border-white/5">
                  <Clock className="w-2.5 h-2.5 text-brand" />
                  {fix.elapsed}'
                </span>
              </div>
              
              <div className="flex items-center justify-between gap-1 mt-1">
                <div className="space-y-0.5">
                  <h4 className="text-xs font-black text-white leading-none tracking-tight">{fix.homeTeam}</h4>
                  <h4 className="text-xs font-black text-dim-text leading-none tracking-tight mt-1">{fix.awayTeam}</h4>
                </div>
                <div className="text-right py-1 px-2.5 bg-black/60 border border-dark-border text-xs font-black font-mono tracking-widest text-brand">
                  {fix.score[0]} - {fix.score[1]}
                </div>
              </div>

              {/* Progress active glow line */}
              {isSelected && (
                <div className="h-0.5 bg-brand mt-2.5 w-full relative overflow-hidden">
                  <div className="absolute inset-0 bg-white/50 animate-pulse"></div>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Main Pitch Simulator Deck */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        
        {/* Left Column: 2D Tactical Field Stage */}
        <div id="tactical-field-wrapper" className="lg:col-span-2 bg-black border border-dark-border p-4 flex flex-col justify-between relative overflow-hidden">
          {/* Subtle tactical ambient styling rules */}
          <div className="absolute top-2 right-2 text-[10px] font-mono text-deep-dim select-none uppercase tracking-wider">
            GRID SCALE 1:1.7
          </div>
          
          {/* Active play status ticker banner */}
          <div className="mb-3 flex items-center justify-between text-[11px] font-mono px-3 py-1.5 bg-[#0a0a0a] border border-dark-border rounded-sm uppercase tracking-wider">
            <span className="text-deep-dim flex items-center gap-1.5 text-[10px]">
              <span className={`w-2 h-2 rounded-full ${activePlayState === "goal_scored" ? "bg-red-600 animate-ping" : "bg-brand animate-pulse"}`}></span>
              Status: <strong className="text-white">{activePlayState.replace(/_/g, " ")}</strong>
            </span>
            <span className="text-brand text-[10px]" id="ticker-threat-level">
              Threat Index: <strong>{selectedMatch.threatLevel}%</strong>
            </span>
          </div>

          {/* SVG Pitch Canvas Box */}
          <div className="relative w-full aspect-[400/240] bg-[#071307] border border-[#113111] overflow-hidden rounded">
            {/* Pitch Grass Grid Lines */}
            <div className="absolute inset-x-0 h-full flex justify-between opacity-[0.03] pointer-events-none">
              <div className="w-1/12 border-r border-[#CFFC02]"></div>
              <div className="w-1/12 border-r border-[#CFFC02]"></div>
              <div className="w-1/12 border-r border-[#CFFC02]"></div>
              <div className="w-1/12 border-r border-[#CFFC02]"></div>
              <div className="w-1/12 border-r border-[#CFFC02]"></div>
              <div className="w-1/12 border-r border-[#CFFC02]"></div>
              <div className="w-1/12 border-r border-[#CFFC02]"></div>
              <div className="w-1/12 border-r border-[#CFFC02]"></div>
              <div className="w-1/12 border-r border-[#CFFC02]"></div>
              <div className="w-1/12 border-r border-[#CFFC02]"></div>
              <div className="w-1/12 border-r border-[#CFFC02]"></div>
            </div>

            <svg viewBox="0 0 400 240" className="w-full h-full text-brand/10 select-none">
              {/* Outer boundary margins */}
              <rect x="5" y="5" width="390" height="230" fill="none" stroke="currentColor" strokeWidth="1" />
              
              {/* Halftime perpendicular divider */}
              <line x1="200" y1="5" x2="200" y2="235" stroke="currentColor" strokeWidth="1" />
              
              {/* Center Kickoff spot */}
              <circle cx="200" cy="120" r="30" fill="none" stroke="currentColor" strokeWidth="1" />
              <circle cx="200" cy="120" r="2" fill="currentColor" />

              {/* Goal Boxes */}
              {/* Left Penalty Area */}
              <rect x="5" y="50" width="55" height="140" fill="none" stroke="currentColor" strokeWidth="1" />
              <rect x="5" y="80" width="20" height="80" fill="none" stroke="currentColor" strokeWidth="1" />
              {/* Left penalty spot */}
              <circle cx="45" cy="120" r="1.5" fill="currentColor" />
              <path d="M 60,95 A 30,30 0 0,1 60,145" fill="none" stroke="currentColor" strokeWidth="1" />

              {/* Right Penalty Area */}
              <rect x="340" y="50" width="55" height="140" fill="none" stroke="currentColor" strokeWidth="1" />
              <rect x="375" y="80" width="20" height="80" fill="none" stroke="currentColor" strokeWidth="1" />
              {/* Right penalty spot */}
              <circle cx="355" cy="120" r="1.5" fill="currentColor" />
              <path d="M 340,95 A 30,30 0 0,0 340,145" fill="none" stroke="currentColor" strokeWidth="1" />

              {/* Corners */}
              <path d="M 5,15 A 10,10 0 0,0 15,5" fill="none" stroke="currentColor" strokeWidth="0.8" />
              <path d="M 395,15 A 10,10 0 0,0 385,5" fill="none" stroke="currentColor" strokeWidth="0.8" />
              <path d="M 5,225 A 10,10 0 0,1 15,235" fill="none" stroke="currentColor" strokeWidth="0.8" />
              <path d="M 395,225 A 10,10 0 0,1 385,235" fill="none" stroke="currentColor" strokeWidth="0.8" />

              {/* Real net mesh rectangles */}
              <rect x="1" y="105" width="4" height="30" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="1,1" />
              <rect x="395" y="105" width="4" height="30" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="1,1" />

              {/* Dynamic Goal Flash Overlay */}
              <AnimatePresence>
                {activePlayState === "goal_scored" && (
                  <motion.rect
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0, 0.4, 0.1, 0.4, 0] }}
                    transition={{ duration: 1.5, repeat: 2 }}
                    x="5" y="5" width="390" height="230"
                    fill="#CFFC02"
                    className="pointer-events-none"
                  />
                )}
              </AnimatePresence>
            </svg>

            {/* Simulated Animated Player Points */}
            {players.map((plyr) => {
              const isHome = plyr.team === "home" || plyr.team === "gk_home";
              const labelColor = isHome ? "text-[#CFFC02]" : "text-rose-400";
              const bgDot = isHome 
                ? "bg-[#CFFC02] shadow-[0_0_8px_rgba(207,252,2,0.8)] border-white/20" 
                : "bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.8)] border-white/20";

              return (
                <motion.div
                  key={plyr.id}
                  id={`field-player-${plyr.id}`}
                  animate={{ 
                    left: `${(plyr.currentX / 400) * 100}%`,
                    top: `${(plyr.currentY / 240) * 100}%`
                  }}
                  transition={{ 
                    type: "spring", 
                    stiffness: activePlayState.includes("shooting") ? 220 : 75, 
                    damping: activePlayState.includes("shooting") ? 18 : 12 
                  }}
                  className="absolute w-4 h-4 -ml-2 -mt-2 flex flex-col items-center justify-center pointer-events-none select-none z-20"
                >
                  {/* Outer circle dot */}
                  <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center text-[7px] font-mono leading-none tracking-tighter text-black font-black uppercase ${bgDot}`}>
                    {plyr.label === "GK" ? "G" : plyr.label[1] || plyr.label}
                  </div>
                  {/* Small mini visual title tag */}
                  <span className="text-[6px] text-white/50 font-mono scale-[0.8] leading-none text-center block tracking-tight truncate max-w-[24px]">
                    {plyr.id.toUpperCase()}
                  </span>
                </motion.div>
              );
            })}

            {/* BALL DOT */}
            <motion.div
              id="field-radar-ball"
              animate={{ 
                left: `${(ballPos.x / 400) * 100}%`,
                top: `${(ballPos.y / 240) * 100}%`
              }}
              transition={{ 
                type: "spring", 
                stiffness: activePlayState.includes("shooting") || activePlayState.includes("saved") ? 420 : 130, 
                damping: activePlayState.includes("shooting") ? 32 : 18 
              }}
              className="absolute w-3 h-3 -ml-1.5 -mt-1.5 bg-white border border-black rounded-full shadow-[0_0_10px_2px_rgba(255,255,255,0.7)] z-30"
            >
              {/* Inner details to suggest soccer pentagons rotation */}
              <div className={`w-full h-full rounded-full border border-black flex items-center justify-center opacity-80 ${ballRotating ? "animate-spin" : ""}`}>
                <div className="w-1.5 h-1.5 bg-black rounded-sm transform rotate-45" />
              </div>
            </motion.div>
          </div>

          {/* Interactive Manual Play Override Controls */}
          <div className="mt-4 pt-3.5 border-t border-dark-border/60">
            <span className="text-[9px] font-mono text-deep-dim uppercase tracking-[0.2em] block mb-2 font-bold">
              ⚡ Action Scenarios Manual Trigger (Override Active Simulation)
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                id="btn-trigger-home-wing"
                onClick={() => handleManualAction("home_wing")}
                className="px-2.5 py-1.5 text-[9px] font-mono bg-dark-gray border border-dark-border hover:border-brand/50 text-dim-text hover:text-white uppercase font-bold rounded-sm cursor-pointer transition-all flex items-center gap-1"
              >
                <ChevronRight className="w-3 h-3 text-brand" />
                {selectedMatch.homeTeam} Flank attack
              </button>
              <button
                id="btn-trigger-away-wing"
                onClick={() => handleManualAction("away_wing")}
                className="px-2.5 py-1.5 text-[9px] font-mono bg-dark-gray border border-dark-border hover:border-brand/50 text-dim-text hover:text-white uppercase font-bold rounded-sm cursor-pointer transition-all flex items-center gap-1"
              >
                <ChevronRight className="w-3 h-3 text-rose-500" />
                {selectedMatch.awayTeam} Counter-wing
              </button>
              <button
                id="btn-trigger-home-box"
                onClick={() => handleManualAction("home_attack")}
                className="px-2.5 py-1.5 text-[9px] font-mono bg-brand-dim/30 border border-brand/20 hover:bg-brand/10 hover:border-brand text-brand uppercase font-bold rounded-sm cursor-pointer transition-all flex items-center gap-1"
              >
                <Sparkles className="w-3 h-3" />
                {selectedMatch.homeTeam} Box Strike
              </button>
              <button
                id="btn-trigger-away-box"
                onClick={() => handleManualAction("away_attack")}
                className="px-2.5 py-1.5 text-[9px] font-mono bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 hover:border-rose-500 text-rose-400 uppercase font-semibold rounded-sm cursor-pointer transition-all flex items-center gap-1"
              >
                <Flame className="w-3 h-3" />
                {selectedMatch.awayTeam} Threat Shot
              </button>
              <button
                id="btn-trigger-reset"
                onClick={() => handleManualAction("reset")}
                className="px-2 py-1 text-[9px] font-mono bg-transparent border border-red-500/20 hover:border-red-500/50 text-red-400 rounded-sm ml-auto cursor-pointer flex items-center gap-1 uppercase transition-all"
                title="Reset simulation scores & stats"
              >
                <RotateCcw className="w-2.5 h-2.5" />
                Reset Fix
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Statistics & Real-time Kommentar Console */}
        <div className="bg-[#080808] border border-dark-border p-4 flex flex-col justify-between font-mono uppercase text-xs space-y-4">
          
          {/* Section: Live Stats Gauge Deck */}
          <div className="space-y-4">
            <h4 className="text-[10px] font-bold text-deep-dim tracking-widest pb-1 border-b border-dark-border/40 uppercase">
              Match Telemetry Statistics
            </h4>
            
            <div className="space-y-3.5 text-[11px]">
              {/* Possession bar */}
              <div>
                <div className="flex justify-between text-[10px] mb-1 font-bold">
                  <span>{selectedMatch.homeTeam} {selectedMatch.possession}%</span>
                  <span className="text-deep-dim">Possession</span>
                  <span>{selectedMatch.awayTeam} {100 - selectedMatch.possession}%</span>
                </div>
                <div className="h-1.5 bg-dark-border overflow-hidden rounded-sm flex">
                  <div 
                    style={{ width: `${selectedMatch.possession}%` }} 
                    className="bg-brand transition-all duration-700"
                  />
                  <div 
                    style={{ width: `${100 - selectedMatch.possession}%` }} 
                    className="bg-rose-500 transition-all duration-700"
                  />
                </div>
              </div>

              {/* Shots Home/Away */}
              <div className="grid grid-cols-3 items-center text-center gap-1 border-y border-dark-border/50 py-2">
                <div>
                  <span className="text-[10px] text-deep-dim block leading-none mb-1">Assiduous Shots</span>
                  <strong className="text-sm font-black text-white">{selectedMatch.shotsHome}</strong>
                </div>
                <div className="border-x border-dark-border text-[9px]">
                  <span>Total Attempts</span>
                </div>
                <div>
                  <span className="text-[10px] text-deep-dim block leading-none mb-1">Assiduous Shots</span>
                  <strong className="text-sm font-black text-rose-400">{selectedMatch.shotsAway}</strong>
                </div>
              </div>

              {/* Dynamic Probability Bar */}
              <div>
                <div className="flex justify-between text-[9px] mb-1 font-bold text-deep-dim">
                  <span>Dynamic Model Weight</span>
                  <span className="text-white">{(selectedMatch.shotsHome / (selectedMatch.shotsHome + selectedMatch.shotsAway + 1) * 100).toFixed(0)}% home bias</span>
                </div>
                <div className="h-1 bg-dark-border rounded-sm overflow-hidden">
                  <div 
                    style={{ width: `${(selectedMatch.shotsHome / (selectedMatch.shotsHome + selectedMatch.shotsAway + 1)) * 100}%` }}
                    className="h-full bg-brand"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section: Live Scroller commentary */}
          <div className="flex-1 flex flex-col justify-between min-h-[170px] space-y-2">
            <h4 className="text-[10px] font-bold text-deep-dim tracking-widest pb-1 border-b border-dark-border/40 uppercase">
              Micro Commentary Stream
            </h4>
            
            <div className="flex-1 overflow-y-auto max-h-[180px] space-y-2.5 pr-1 text-[10px] lowercase normal-case">
              <AnimatePresence initial={false}>
                {commentary.map((comm, idx) => {
                  let textCol = "text-dim-text";
                  let itemPrefix = "";
                  if (comm.type === "danger") {
                    textCol = "text-amber-400 font-bold bg-amber-500/5 px-1.5 py-1 border border-amber-500/10";
                    itemPrefix = "⚠️ ";
                  } else if (comm.type === "goal") {
                    textCol = "text-brand font-black bg-brand-dim/30 px-1.5 py-1 border border-brand/20";
                    itemPrefix = "⚽ MATCH EVENT: ";
                  } else if (comm.type === "save") {
                    textCol = "text-cyan-400 font-bold bg-cyan-950/20 px-1.5 py-1 border border-cyan-500/10";
                    itemPrefix = "🧤 GOALKEEPER OVERRIDE: ";
                  }

                  return (
                    <motion.div
                      key={idx + comm.text.slice(0,6)}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={`flex items-start gap-1.5 leading-relaxed ${textCol}`}
                    >
                      <span className="font-mono bg-dark-border/60 text-[9px] text-[#777] px-1 rounded uppercase shrink-0 mt-0.5">
                        {comm.time}
                      </span>
                      <p className="font-mono uppercase text-[9px] tracking-wide">
                        {itemPrefix}{comm.text}
                      </p>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
            
            {/* Live indicator ticker */}
            <div className="bg-[#050505] p-2 border border-dark-border font-mono text-[9px] text-deep-dim flex items-center justify-between">
              <span>Streaming: ACTIVE FEED</span>
              <span className="flex items-center gap-1 font-bold text-brand anim-pulse">
                <span className="w-1.5 h-1.5 rounded-full bg-brand animate-ping"></span>
                STATION_043
              </span>
            </div>
          </div>

        </div>
      </div>
      
    </div>
  );
}
