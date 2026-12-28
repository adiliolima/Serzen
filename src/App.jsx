import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
Wind,
  Activity,
  Shield,
  Anchor,
  Heart,
  Zap,
  Award,
  Sparkles,
  CloudLightning,
  ArrowLeft,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Moon,
  Clock,
  SlidersHorizontal,
  User,
  Mic,
  Check,
  Trash2,
  Plus,
  BookOpen,
  Headphones,
  X,
  ChevronRight,
  RotateCcw,
  Layers,
  Bookmark,
  Brain,
  Stethoscope,
} from 'lucide-react';

// ============================================================================
// LOGO SVG DO SERZEN (Cérebro relaxado, flor de lótus e ondas suaves)
// ============================================================================
function SerZenLogo({ className = 'w-10 h-10' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="serzenGrad" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="55%" stopColor="#60a5fa" />
          <stop offset="100%" stopColor="#1d4ed8" />
        </linearGradient>
        <linearGradient id="serzenLotus" x1="32" y1="20" x2="48" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#38bdf8" />
        </linearGradient>
      </defs>

      {/* Halo suave */}
      <circle cx="32" cy="32" r="29" fill="#0b1220" stroke="#1e2f4f" strokeWidth="1.5" />

      {/* Hemisfério esquerdo do cérebro */}
      <path
        d="M30 14C22 14 16 19.5 16 26.5C16 29.2 17 31.6 18.6 33.5C17.6 35 17 36.8 17 38.8C17 44.2 21.5 48.5 27.2 48.5H30V14Z"
        stroke="url(#serzenGrad)"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M25.5 20.5C23 21.5 21.5 23.8 22 26.2C22.4 28.2 24.4 29.2 26.4 28.6M21.5 34C23.5 33 25.8 33.5 27.2 35.2"
        stroke="#bae6fd"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* Hemisfério direito do cérebro */}
      <path
        d="M34 14C42 14 48 19.5 48 26.5C48 28.2 47.6 29.8 47 31.2"
        stroke="url(#serzenGrad)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M34 48.5H36.8C42.5 48.5 47 44.2 47 38.8C47 37.8 46.8 36.9 46.5 36"
        stroke="url(#serzenGrad)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      {/* Flor de lótus minimalista */}
      <path
        d="M39.5 22C41.8 25.2 42 29.2 39.5 32.5C37 29.2 37.2 25.2 39.5 22Z"
        fill="url(#serzenLotus)"
      />
      <path
        d="M39.5 32.5C35.8 32 33.2 29.6 32.6 26.2C35.6 26.8 38.2 29 39.5 32.5Z"
        fill="#7dd3fc"
        fillOpacity="0.9"
      />
      <path
        d="M39.5 32.5C43.2 32 45.8 29.6 46.4 26.2C43.4 26.8 40.8 29 39.5 32.5Z"
        fill="#7dd3fc"
        fillOpacity="0.9"
      />

      {/* Ondas suaves de relaxamento */}
      <path
        d="M15 38.5C21 34.5 26 42.5 32.5 38.5C39 34.5 43.5 40.5 49 37.5"
        stroke="#38bdf8"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M18 43.2C23.5 40 28 46.2 34 43C39.2 40.2 43 44.2 46.5 42.2"
        stroke="#ffffff"
        strokeOpacity="0.75"
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {/* Brilho sutil */}
      <circle cx="44" cy="19.5" r="1.2" fill="#ffffff" />
    </svg>
  );
}

// ============================================================================
// FUNÇÃO DE FORMATAÇÃO DE TEMPO
// ============================================================================
function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}


// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================
export default function App() {
  // Navegação principal por Pastas
  const [selectedFolderId, setSelectedFolderId] = useState(null);
  const [activeTrack, setActiveTrack] = useState(null);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);

  // Player e Cronômetro
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [pauseRemainingSec, setPauseRemainingSec] = useState(0);

  // Favoritos e Anotações opcionais (ex: Dia do Milagre)
  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem('serzen_favorites');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [miracleNotes, setMiracleNotes] = useState(() => {
    try {
      const saved = localStorage.getItem('serzen_miracle_notes');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [worryHistory, setWorryHistory] = useState(() => {
    try {
      const saved = localStorage.getItem('serzen_worry_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2600);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('serzen_voice_gender', voiceGender);
    } catch {}
  }, [voiceGender]);

  useEffect(() => {
    try {
      localStorage.setItem('serzen_worry_draft', JSON.stringify(worryDraft));
    } catch {}
  }, [worryDraft]);

  useEffect(() => {
    try {
      localStorage.setItem('serzen_worry_history', JSON.stringify(worryHistory));
    } catch {}
  }, [worryHistory]);

  useEffect(() => {
    try {
      localStorage.setItem('serzen_favorites', JSON.stringify(favorites));
    } catch {}
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem('serzen_miracle_notes', JSON.stringify(miracleNotes));
    } catch {}
  }, [miracleNotes]);

  const toggleFavorite = useCallback((trackId) => {
    setFavorites((prev) =>
      prev.includes(trackId) ? prev.filter((id) => id !== trackId) : [...prev, trackId]
    );
  }, []);

  // Som ambiente via Web Audio API
  const stopAmbient = useCallback(() => {
    try {
      if (sourceNodeRef.current) {
        sourceNodeRef.current.stop();
        sourceNodeRef.current.disconnect();
        sourceNodeRef.current = null;
      }
    } catch {}
  }, []);

  const startAmbient = useCallback(
    (soundId) => {
      stopAmbient();
      if (!soundId) {
        setActiveAmbient(null);
        return;
      }
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') ctx.resume();

        const buffer = createNoiseBuffer(ctx, soundId === 'white' ? 'white' : 'brown');
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;

        const filter = ctx.createBiquadFilter();
        if (soundId === 'rain' || soundId === 'river') {
          filter.type = 'bandpass';
          filter.frequency.value = soundId === 'rain' ? 950 : 600;
        } else if (soundId === 'beach' || soundId === 'fireplace') {
          filter.type = 'lowpass';
          filter.frequency.value = soundId === 'beach' ? 420 : 280;
        } else if (soundId === 'forest') {
          filter.type = 'bandpass';
          filter.frequency.value = 1200;
        } else {
          filter.type = 'lowpass';
          filter.frequency.value = soundId === 'white' ? 4000 : 500;
        }

        const gain = ctx.createGain();
        gain.gain.value = isMuted ? 0 : ambientVolume;

        source.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        source.start();

        sourceNodeRef.current = source;
        gainNodeRef.current = gain;
        setActiveAmbient(soundId);
      } catch {
        showToast('Áudio indisponível neste navegador.');
      }
    },
    [ambientVolume, isMuted, showToast, stopAmbient]
  );

  useEffect(() => {
    if (gainNodeRef.current && audioCtxRef.current) {
      const target = isMuted ? 0 : ambientVolume;
      gainNodeRef.current.gain.setTargetAtTime(target, audioCtxRef.current.currentTime, 0.15);
    }
  }, [ambientVolume, isMuted]);

  // Temporizador da trilha ativa
  useEffect(() => {
    if (!isPlaying || !activeTrack || activeTrack.type !== 'practice') return;
    const id = setInterval(() => {
      setElapsedSec((prev) => {
        if (prev + 1 >= activeTrack.durationSec) {
          setIsPlaying(false);
          setPauseRemainingSec(0);
          stopSpeech();
          showToast('Prática concluída com sucesso.');
          return activeTrack.durationSec;
        }
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [isPlaying, activeTrack, showToast, stopSpeech]);

  // Pausa reflexiva automática entre perguntas (Preocupação, Gratidão e Dia do Milagre)
  useEffect(() => {
    if (!isPlaying || !activeTrack?.hasPauseTimer || !activeTrack.steps) return;
    if (pauseRemainingSec <= 0) return;

    const id = setInterval(() => {
      setPauseRemainingSec((prev) => {
        if (prev <= 1) {
          const nextIdx = currentStepIdx + 1;
          if (nextIdx < activeTrack.steps.length) {
            setCurrentStepIdx(nextIdx);
            speakText(activeTrack.steps[nextIdx]);
            return activeTrack.pauseSec || 12;
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [isPlaying, activeTrack, pauseRemainingSec, currentStepIdx, speakText]);
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [sleepTimerMin, sleepRemainingSec, ambientVolume, isMuted, stopAmbient, stopSpeech, showToast]);

  const currentFolder = useMemo(
    () => FOLDERS_DATA.find((f) => f.id === selectedFolderId) || null,
    [selectedFolderId]
  );

  const handleOpenTrack = (track) => {
    setActiveTrack(track);
    setCurrentStepIdx(0);
    setElapsedSec(0);
    setPauseRemainingSec(0);
    setIsPlaying(false);
    stopSpeech();
  };

  const handleTogglePlay = () => {
    if (!activeTrack || activeTrack.type !== 'practice') return;
    if (isPlaying) {
      setIsPlaying(false);
      stopSpeech();
    } else {
      setIsPlaying(true);
      if (activeTrack.hasPauseTimer && pauseRemainingSec === 0) {
        setPauseRemainingSec(activeTrack.pauseSec || 12);
      }
      const stepText = activeTrack.steps?.[currentStepIdx];
      if (stepText) speakText(stepText);
    }
  };

  const handleChangeStep = (delta) => {
    if (!activeTrack?.steps) return;
    const next = Math.max(0, Math.min(activeTrack.steps.length - 1, currentStepIdx + delta));
    setCurrentStepIdx(next);
    if (activeTrack.hasPauseTimer && isPlaying) {
      setPauseRemainingSec(activeTrack.pauseSec || 12);
    }
    if (isPlaying) speakText(activeTrack.steps[next]);
  };

  const handleSaveWorryRecord = () => {
    const hasAny = Object.values(worryDraft).some((v) => v && v.trim().length > 0);
    if (!hasAny) {
      showToast('Preencha ao menos uma etapa para salvar.');
      return;
    }
    const newItem = {
      id: Date.now(),
      createdAt: new Date().toLocaleString('pt-BR'),
      answers: { ...worryDraft },
    };
    setWorryHistory((prev) => [newItem, ...prev]);
    setWorryDraft({});
    showToast('Registro de preocupação salvo!');
  };

  const handleClearWorryDraft = () => {
    setWorryDraft({});
    stopSpeech();
    showToast('Rascunho limpo.');
  };

  const progressPct =
    activeTrack && activeTrack.type === 'practice'
      ? Math.min(100, (elapsedSec / activeTrack.durationSec) * 100)
      : 0;

  return (
    <div className="min-h-screen w-full bg-[#0b1220] text-slate-100 font-sans flex flex-col selection:bg-sky-500/30">
      {/* CABEÇALHO LIMPO E FIXO */}
      <header className="sticky top-0 z-30 bg-[#0b1220]/90 backdrop-blur-md border-b border-[#1e2f4f]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <button
            onClick={() => {
              setSelectedFolderId(null);
              setActiveTrack(null);
              setIsPlaying(false);
              stopSpeech();
            }}
            className="flex items-center gap-2.5 text-left group"
          >
            <div className="shrink-0 rounded-xl shadow-lg shadow-sky-500/20">
              <SerZenLogo className="w-10 h-10" />
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight leading-none">
                <span className="text-white">Ser</span>
                <span className="text-[#38bdf8]">Zen</span>
              </h1>
              <p className="text-[11px] text-sky-300/80 mt-0.5">Meditação, Mindfulness &amp; Sono</p>
            </div>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowMixer(true)}
          className={
  'px-3 py-2 rounded-xl border text-xs font-medium flex items-center gap-2 transition ' +
  (activeAmbient
    ? 'bg-sky-500/15 border-[#38bdf8]/50 text-[#38bdf8]'
    : 'bg-[#111c33] border-[#1e2f4f] text-slate-200 hover:border-[#38bdf8]/40')
}
            activeAmbient
                  ? 'bg-sky-500/15 border-[#38bdf8]/50 text-[#38bdf8]'
                  : 'bg-[#111c33] border-[#1e2f4f] text-slate-200 hover:border-[#38bdf8]/40'
              }
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span className="hidden sm:inline">Sons &amp; Sono</span>
              {sleepRemainingSec > 0 && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300">
                  {formatTime(sleepRemainingSec)}
                              <button
                onClick={() => setShowMixer(true)}
                className={
                  'px-3 py-2 rounded-xl border text-xs font-medium flex items-center gap-2 transition ' +
                  (activeAmbient
                    ? 'bg-sky-500/15 border-[#38bdf8]/50 text-[#38bdf8]'
                    : 'bg-[#111c33] border-[#1e2f4f] text-slate-200 hover:border-[#38bdf8]/40')
                }
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span className="hidden sm:inline">Sons &amp; Sono</span>
                {sleepRemainingSec > 0 && (
                   <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300">
                    {formatTime(sleepRemainingSec)}
                  </span>
                )}
              </button>

              <button
                onClick={() => setShowProfile(true)}
                className="px-3 py-2 rounded-xl bg-[#111c33] border border-[#1e2f4f] hover:border-[#38bdf8]/40 text-xs font-medium text-slate-200 flex items-center gap-2 transition"
              >
                <User className="w-4 h-4 text-[#60a5fa]" />
                <span className="hidden sm:inline">Perfil &amp; Voz</span>
              </button>
            </div>
          </div>
        </header>

      {/* CONTEÚDO PRINCIPAL */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 pb-28">
        {/* TELA INICIAL: 12 PASTAS PRINCIPAIS */}
        {!currentFolder && (
          <div className="space-y-6">
            <div className="max-w-2xl">
              <span className="text-xs font-medium uppercase tracking-widest text-[#38bdf8]">
                Sua biblioteca de calma
              </span>
              <h2 className="text-2xl sm:text-3xl font-semibold text-white mt-1.5">
                Pastas Principais
              </h2>
              <p className="text-sm text-slate-400 mt-2">
                Escolha uma pasta para acessar as trilhas educativas e práticas guiadas com áudio ambiente e narração.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {FOLDERS_DATA.map((folder) => {
                const Icon = folder.icon;
                const trackCount = `${folder.tracks.length} trilhas`;
                return (
                  <button
                    key={folder.id}
                    onClick={() => {
                      setSelectedFolderId(folder.id);
                      setActiveTrack(null);
                      stopSpeech();
                    }}
                    className="group text-left p-5 rounded-2xl bg-[#111c33] border border-[#1e2f4f] hover:border-[#38bdf8]/60 hover:bg-[#15223e] transition-all duration-200 flex flex-col justify-between gap-4 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div
                        className="w-11 h-11 rounded-xl flex items-center justify-center border border-white/10"
                        style={{ backgroundColor: `${folder.accent}18`, color: folder.accent }}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-[#0b1220] border border-[#1e2f4f] text-sky-300/90">
                        {trackCount}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-semibold text-white group-hover:text-[#38bdf8] transition-colors flex items-center justify-between gap-2">
                        <span>{folder.title}</span>
                        <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-[#38bdf8] group-hover:translate-x-0.5 transition-all shrink-0" />
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-400 mt-1.5 leading-relaxed">
                        {folder.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* TELA INTERNA DA PASTA SELECIONADA */}
        {currentFolder && (
          <div className="space-y-6">
            <button
              onClick={() => {
                setSelectedFolderId(null);
                setActiveTrack(null);
                setIsPlaying(false);
                stopSpeech();
              }}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#38bdf8] hover:text-sky-300 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              Voltar para Pastas
            </button>

            <div className="p-6 rounded-2xl bg-[#111c33] border border-[#1e2f4f] flex flex-col sm:flex-row sm:items-center gap-4">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: `${currentFolder.accent}20`, color: currentFolder.accent }}
              >
                <currentFolder.icon className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h2 className="text-2xl font-semibold text-white">{currentFolder.title}</h2>
                <p className="text-sm text-slate-300/90 leading-relaxed">
                  {currentFolder.highlightDescription || currentFolder.description}
                </p>
              </div>
            </div>

            {/* PASTA ESPECIAL: PREOCUPAÇÃO (11 ETAPAS INTERATIVAS) */}
            {currentFolder.id === 'worry' ? (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-slate-400">
                    Suas respostas são salvas automaticamente neste dispositivo.
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleClearWorryDraft}
                      className="px-3.5 py-2 rounded-xl bg-[#111c33] border border-[#1e2f4f] hover:border-slate-500 text-xs font-medium text-slate-300 flex items-center gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Limpar rascunho
                    </button>
                    <button
                      onClick={handleSaveWorryRecord}
                      className="px-3.5 py-2 rounded-xl bg-[#38bdf8] hover:bg-sky-300 text-[#0b1220] text-xs font-semibold flex items-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Salvar novo registro
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  {WORRY_STEPS.map((step) => (
                    <div
                      key={step.key}
                      className="p-5 rounded-2xl bg-[#111c33] border border-[#1e2f4f] space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <label className="text-sm font-semibold text-white">{step.label}</label>
            {/* DEMAIS 9 PASTAS: LISTA LIMPA DE TRILHAS */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-5 space-y-3">
                {currentFolder.tracks.map((track) => {
                  const isSelected = activeTrack?.id === track.id;
                  const isEdu = track.type === 'edu';
                  const isFav = favorites.includes(track.id);
                  return (
                    <button
                      key={track.id}
                      onClick={() => handleOpenTrack(track)}
                      className={`w-full text-left p-4 rounded-2xl border transition-all flex items-start gap-3.5 ${
                        isSelected
                          ? 'bg-[#15223e] border-[#38bdf8] shadow-md shadow-sky-500/10'
                          : 'bg-[#111c33] border-[#1e2f4f] hover:border-[#38bdf8]/40'
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                          isEdu
                            ? 'bg-sky-500/15 text-[#38bdf8]'
                            : 'bg-blue-500/15 text-[#60a5fa]'
                        }`}
                      >
                        {isEdu ? <BookOpen className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-sky-300/80">
                            {isEdu ? 'Educativa' : 'Prática Guiada'}
                          </span>
                          <span className="flex items-center gap-1.5 text-[11px] text-slate-400">
                            {isFav && <Bookmark className="w-3 h-3 text-[#38bdf8] fill-[#38bdf8]" />}
                            {formatTime(track.durationSec)}
                          </span>
                        </div>
                        <h3 className="text-sm font-semibold text-white mt-0.5">{track.title}</h3>
                        <p className="text-xs text-slate-400 mt-1 line-clamp-2">{track.subtitle}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* PAINEL DA TRILHA SELECIONADA */}
              <div className="lg:col-span-7">
                {!activeTrack ? (
                  <div className="p-8 rounded-2xl bg-[#111c33]/60 border border-dashed border-[#1e2f4f] text-center space-y-2">
                    <Headphones className="w-8 h-8 text-slate-500 mx-auto" />
                    <p className="text-sm font-medium text-slate-300">
                      Selecione uma trilha ao lado para começar
                    </p>
                    <p className="text-xs text-slate-500">
                      Você pode ler o conteúdo educativo ou iniciar a prática guiada com som ambiente.
                    </p>
                  </div>
                ) : activeTrack.type === 'edu' ? (
                  <div className="p-6 rounded-2xl bg-[#111c33] border border-[#1e2f4f] space-y-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-[11px] uppercase tracking-wider text-[#38bdf8] font-semibold">
                          Conteúdo Educativo
                        </span>
                        <h3 className="text-xl font-semibold text-white mt-1">
                          {activeTrack.title}
                        </h3>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => toggleFavorite(activeTrack.id)}
                          className={`p-2 rounded-xl border transition ${
                            favorites.includes(activeTrack.id)
                              ? 'bg-sky-500/15 border-[#38bdf8] text-[#38bdf8]'
                              : 'bg-[#0b1220] border-[#1e2f4f] text-slate-400 hover:text-white'
                          }`}
                          title="Favoritar trilha"
                        >
                          <Bookmark className={`w-4 h-4 ${favorites.includes(activeTrack.id) ? 'fill-[#38bdf8]' : ''}`} />
                        </button>
                        <button
                          onClick={() => {
                            const fullText = activeTrack.content
                              .map((c) => `${c.heading}. ${c.text}`)
                              .join(' ');
                            speakText(fullText);
                            showToast('Narrando conteúdo educativo...');
                          }}
                          className="px-3 py-1.5 rounded-xl bg-[#0b1220] border border-[#1e2f4f] hover:border-[#38bdf8]/50 text-xs text-[#38bdf8] flex items-center gap-1.5 shrink-0"
                        >
                          <Headphones className="w-3.5 h-3.5" />
                          Ouvir
                        </button>
                      </div>
                    </div>

                    <div className="space-y-4">
                      {activeTrack.content.map((block, idx) => (
                        <div key={idx} className="p-4 rounded-xl bg-[#0b1220]/70 border border-[#1e2f4f]">
                          <h4 className="text-sm font-semibold text-sky-300">{block.heading}</h4>
                          <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">
                            {block.text}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  /* PLAYER DE PRÁTICA GUIADA */
                  <div className="p-6 rounded-2xl bg-[#111c33] border border-[#1e2f4f] space-y-6">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-[11px] uppercase tracking-wider text-[#60a5fa] font-semibold">
                          Prática Guiada • Etapa {currentStepIdx + 1} de {activeTrack.steps.length}
                        </span>
                        <h3 className="text-xl font-semibold text-white mt-1">
                          {activeTrack.title}
                        </h3>
                        <p className="text-xs text-slate-400 mt-1">{activeTrack.subtitle}</p>
                      </div>
                      <button
                        onClick={() => toggleFavorite(activeTrack.id)}
                        className={`p-2 rounded-xl border transition shrink-0 ${
                          favorites.includes(activeTrack.id)
                            ? 'bg-sky-500/15 border-[#38bdf8] text-[#38bdf8]'
                            : 'bg-[#0b1220] border-[#1e2f4f] text-slate-400 hover:text-white'
                        }`}
                        title="Favoritar trilha"
                      >
                        <Bookmark className={`w-4 h-4 ${favorites.includes(activeTrack.id) ? 'fill-[#38bdf8]' : ''}`} />
                      </button>
                    </div>

                    <div className="p-5 rounded-2xl bg-[#0b1220] border border-[#1e2f4f] min-h-[120px] flex flex-col items-center justify-center text-center gap-3">
                      <p className="text-base sm:text-lg text-slate-100 leading-relaxed">
                        “{activeTrack.steps[currentStepIdx]}”
                      </p>
                      {activeTrack.hasPauseTimer && pauseRemainingSec > 0 && (
                        <div className="w-full max-w-xs space-y-1.5 pt-2">
                          <div className="flex items-center justify-between text-[11px] text-[#38bdf8] font-medium">
                            <span>Tempo para responder na mente...</span>
                            <span>{pauseRemainingSec}s</span>
                          </div>
                          <div className="w-full h-1.5 rounded-full bg-[#111c33] overflow-hidden">
                            <div
                              className="h-full bg-[#38bdf8] transition-all duration-1000 linear"
                              style={{
                                width: `${(pauseRemainingSec / (activeTrack.pauseSec || 12)) * 100}%`,
                              }}
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* ANOTAÇÃO OPCIONAL (DIA DO MILAGRE) */}
                    {activeTrack.allowNotes && (
                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-sky-300/90">
                          Anotação opcional desta etapa (salva automaticamente)
                        </label>
                        <textarea
                          rows={2}
                          value={miracleNotes[currentStepIdx] || ''}
                          onChange={(e) =>
                            setMiracleNotes((prev) => ({
                              ...prev,
                              [currentStepIdx]: e.target.value,
                            }))
                          }
                          placeholder="Se preferir, escreva sua resposta aqui..."
                          className="w-full rounded-xl bg-[#0b1220] border border-[#1e2f4f] focus:border-[#38bdf8] focus:outline-none px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 resize-y"
                        />
                      </div>
                    )}

                    {/* BARRA DE PROGRESSO E TIMER */}
                    <div className="space-y-2">
                      <div className="w-full h-2 rounded-full bg-[#0b1220] overflow-hidden border border-[#1e2f4f]">
                        <div
                          className="h-full bg-gradient-to-r from-[#38bdf8] to-[#60a5fa] transition-all duration-300"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>{formatTime(elapsedSec)}</span>
                        <span>{formatTime(activeTrack.durationSec)}</span>
                      </div>
                    </div>

                    {/* CONTROLES */}
                    <div className="flex items-center justify-center gap-4">
                      <button
                        onClick={() => handleChangeStep(-1)}
                        disabled={currentStepIdx === 0}
                        className="p-3 rounded-full bg-[#0b1220] border border-[#1e2f4f] text-slate-200 hover:border-[#38bdf8]/50 disabled:opacity-40"
                        title="Etapa anterior"
                      >
                        <SkipBack className="w-5 h-5" />
                      </button>

                      <button
                        onClick={handleTogglePlay}
                        className="w-14 h-14 rounded-full bg-[#38bdf8] hover:bg-sky-300 text-[#0b1220] flex items-center justify-center shadow-lg shadow-sky-500/25 transition"
                        title={isPlaying ? 'Pausar' : 'Iniciar'}
                      >
                        {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
                      </button>

                      <button
                        onClick={() => handleChangeStep(1)}
                        disabled={currentStepIdx === activeTrack.steps.length - 1}
                        className="p-3 rounded-full bg-[#0b1220] border border-[#1e2f4f] text-slate-200 hover:border-[#38bdf8]/50 disabled:opacity-40"
                        title="Próxima etapa"
                      >
                        <SkipForward className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="pt-2 border-t border-[#1e2f4f] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                      <span className="flex items-center gap-1.5">
                        <Mic className="w-3.5 h-3.5 text-[#38bdf8]" />
                        {voiceGender === 'female'
                          ? 'Narradora Feminina (Suave)'
                          : 'Narrador Masculino (Padrão)'}
                      </span>
                      <button
                        onClick={() => setShowMixer(true)}
                        className="text-[#38bdf8] hover:underline"
                      >
                        {activeAmbient
                          ? `Som ativo: ${AMBIENT_SOUNDS.find((s) => s.id === activeAmbient)?.label}`
                          : 'Escolher som ambiente'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* RODAPÉ DISCRETO */}
      <footer className="w-full py-5 px-4 border-t border-[#1e2f4f]/70 bg-[#0b1220]">
        <p className="text-[11px] text-slate-500 text-center">
          Desenvolvedor: Psicólogo Adílio Lima
        </p>
      </footer>

      {/* PLAYER FIXO DISCRETO (APENAS SE SOM OU PRÁTICA ESTIVEREM ATIVOS) */}
      {(activeAmbient || isPlaying) && (
        <div className="fixed bottom-4 left-4 right-4 z-30 max-w-2xl mx-auto">
          <div className="px-4 py-3 rounded-2xl bg-[#111c33]/95 backdrop-blur-md border border-[#1e2f4f] shadow-2xl flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-white truncate">
                {activeTrack?.title || 'Som ambiente'}
              </div>
              <div className="text-[11px] text-sky-300/80 truncate">
                {activeAmbient
                  ? `Fundo: ${AMBIENT_SOUNDS.find((s) => s.id === activeAmbient)?.label}`
                  : 'Sem som de fundo'}
                {sleepRemainingSec > 0 ? ` • Sono em ${formatTime(sleepRemainingSec)}` : ''}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setIsMuted((m) => !m)}
                className="p-2 rounded-xl bg-[#0b1220] border border-[#1e2f4f] text-slate-200"
              >
                {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-[#38bdf8]" />}
              </button>
              {activeAmbient && (
                <button
                  onClick={() => {
                    stopAmbient();
                    setActiveAmbient(null);
                  }}
                  className="p-2 rounded-xl bg-[#0b1220] border border-[#1e2f4f] text-slate-400 hover:text-white"
                  title="Parar som"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL: MIXER DE SONS AMBIENTES & TEMPORIZADOR DE SONO */}
      {showMixer && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#111c33] border border-[#1e2f4f] p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-white flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#38bdf8]" />
                Sons Ambientes &amp; Sono
              </h3>
              <button onClick={() => setShowMixer(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {AMBIENT_SOUNDS.map((sound) => {
                const isActive = activeAmbient === sound.id;
                return (
                  <button
                    key={sound.id}
                    onClick={() => (isActive ? (stopAmbient(), setActiveAmbient(null)) : startAmbient(sound.id))}
                    className={`px-3 py-2.5 rounded-xl border text-xs font-medium flex items-center justify-between transition ${
                      isActive
                        ? 'bg-sky-500/15 border-[#38bdf8] text-white'
                        : 'bg-[#0b1220] border-[#1e2f4f] text-slate-300 hover:border-[#38bdf8]/40'
                    }`}
                  >
                    <span>{sound.label}</span>
                    {isActive && <Check className="w-3.5 h-3.5 text-[#38bdf8]" />}
                  </button>
                );
              })}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Volume ambiente</span>
                <span>{Math.round(ambientVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={ambientVolume}
                onChange={(e) => setAmbientVolume(parseFloat(e.target.value))}
                className="w-full accent-[#38bdf8]"
              />
            </div>

            <div className="pt-3 border-t border-[#1e2f4f] space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
                <Clock className="w-4 h-4 text-[#60a5fa]" />
                Temporizador de sono (com fade-out)
              </div>
              <div className="flex flex-wrap gap-2">
                {[5, 15, 30, 45, 60].map((min) => (
                  <button
                    key={min}
                    onClick={() => {
                      setSleepTimerMin(min);
                      setSleepRemainingSec(min * 60);
                      showToast(`Temporizador ajustado para ${min} min.`);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs border transition ${
                      sleepTimerMin === min
                        ? 'bg-[#38bdf8] text-[#0b1220] border-[#38bdf8] font-semibold'
                        : 'bg-[#0b1220] border-[#1e2f4f] text-slate-300'
                    }`}
                  >
                    {min} min
                  </button>
                ))}
                {sleepTimerMin && (
                  <button
                    onClick={() => {
                      setSleepTimerMin(null);
                      setSleepRemainingSec(0);
                    }}
                    className="px-3 py-1.5 rounded-lg text-xs border border-rose-500/30 text-rose-300"
                  >
                    Desligar
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: PERFIL & VOZES */}
      {showProfile && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#111c33] border border-[#1e2f4f] p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-white flex items-center gap-2">
                <Mic className="w-4 h-4 text-[#38bdf8]" />
                Voz da Narração
              </h3>
              <button onClick={() => setShowProfile(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5">
              <button
                onClick={() => {
                  setVoiceGender('male');
                  showToast('Narrador Masculino selecionado.');
                }}
                className={`w-full text-left p-4 rounded-xl border transition flex items-center justify-between ${
                  voiceGender === 'male'
                    ? 'bg-sky-500/15 border-[#38bdf8] text-white'
                    : 'bg-[#0b1220] border-[#1e2f4f] text-slate-300'
                }`}
              >
                <div>
                  <div className="text-sm font-semibold">Narrador Masculino (Padrão)</div>
                  <div className="text-xs text-slate-400">Tom grave e ritmo pausado em pt-BR</div>
                </div>
                {voiceGender === 'male' && <Check className="w-4 h-4 text-[#38bdf8]" />}
              </button>

              <button
                onClick={() => {
                  setVoiceGender('female');
                  showToast('Narradora Feminina selecionada.');
                }}
                className={`w-full text-left p-4 rounded-xl border transition flex items-center justify-between ${
                  voiceGender === 'female'
                    ? 'bg-sky-500/15 border-[#38bdf8] text-white'
                    : 'bg-[#0b1220] border-[#1e2f4f] text-slate-300'
                }`}
              >
                <div>
                  <div className="text-sm font-semibold">Narradora Feminina (Suave e Tranquila)</div>
                  <div className="text-xs text-slate-400">Entonação leve e acolhedora em pt-BR</div>
                </div>
                {voiceGender === 'female' && <Check className="w-4 h-4 text-[#38bdf8]" />}
              </button>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#1e2f4f]">
              <span className="text-xs text-slate-300">Ativar narração automática</span>
              <button
                onClick={() => setNarrationEnabled((v) => !v)}
                className={`px-3 py-1 rounded-full text-xs font-medium ${
                  narrationEnabled ? 'bg-[#38bdf8] text-[#0b1220]' : 'bg-[#0b1220] border border-[#1e2f4f] text-slate-400'
                }`}
              >
                {narrationEnabled ? 'Ativada' : 'Desativada'}
              </button>
            </div>

            {/* AVISO DISCRETO PARA O FUTURO */}
            <div className="p-3 rounded-xl bg-[#0b1220] border border-[#1e2f4f] text-[11px] text-slate-400 flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-[#60a5fa] shrink-0" />
              <span>Em breve: Minha Voz (clonagem/locução personalizada opcional).</span>
            </div>
          </div>
        </div>
      )}

      {/* TOAST */}
      {toast && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-[#38bdf8] text-[#0b1220] text-xs font-semibold shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
```
