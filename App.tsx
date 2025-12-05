import React, { useState, useEffect, useCallback, useRef } from 'react';
import { LeftPanel } from './components/LeftPanel';
import { CenterPanel } from './components/CenterPanel';
import { RightPanel } from './components/RightPanel';
import { AuthModal } from './components/AuthModal';
import { PomodoroState, TimerSettings, Theme } from './types';
import { WifiOff, Keyboard, X, Zap, Command, HelpCircle } from 'lucide-react';
import { supabase } from './services/supabaseClient';

function App() {
  const [selectedPaper, setSelectedPaper] = useState<string>('GS I');
  const [completedTopics, setCompletedTopics] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [showHelp, setShowHelp] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'error'>('idle');
  
  // --- Focus Synchronization ---
  const [activeTopicId, setActiveTopicId] = useState<string | null>(null);

  // --- Audio Preloading for Stability ---
  const timerAudioRef = useRef<HTMLAudioElement | null>(null);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    return localStorage.getItem('app_sound') !== 'false';
  });

  const toggleSound = () => {
    setSoundEnabled(prev => {
      const next = !prev;
      localStorage.setItem('app_sound', String(next));
      return next;
    });
  };

  useEffect(() => {
    timerAudioRef.current = new Audio('https://actions.google.com/sounds/v1/alarms/beep_short.ogg');
    timerAudioRef.current.volume = 0.5;
  }, []);

  // --- Theme State ---
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('app_theme');
    return (saved as Theme) || 'light';
  });

  const toggleTheme = () => {
    setTheme(prev => {
      const newTheme = prev === 'light' ? 'cyberpunk' : 'light';
      localStorage.setItem('app_theme', newTheme);
      return newTheme;
    });
  };

  // --- Connectivity State ---
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // --- Responsive Layout State ---
  const [isLeftOpen, setIsLeftOpen] = useState(true);
  const [isRightOpen, setIsRightOpen] = useState(true);
  const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
  const [isRightCollapsed, setIsRightCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Handle Resize
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 1024; // LG breakpoint
      setIsMobile(mobile);
      if (mobile) {
        setIsLeftOpen(false);
        setIsRightOpen(false);
        setIsLeftCollapsed(false);
        setIsRightCollapsed(false);
      } else {
        setIsLeftOpen(true);
        setIsRightOpen(true);
      }
    };

    handleResize(); // Initial check
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleLeftPanel = () => setIsLeftOpen(!isLeftOpen);
  const toggleRightPanel = () => setIsRightOpen(!isRightOpen);
  
  const toggleLeftCollapsed = () => setIsLeftCollapsed(!isLeftCollapsed);
  const toggleRightCollapsed = () => setIsRightCollapsed(!isRightCollapsed);

  const maximizeCenter = () => {
    setIsLeftOpen(false);
    setIsRightOpen(false);
  };

  // --- Timer Settings ---
  const [timerSettings, setTimerSettings] = useState<TimerSettings>(() => {
    const saved = localStorage.getItem('timer_settings');
    try {
      return saved ? JSON.parse(saved) : { focusDuration: 25, shortBreakDuration: 5, longBreakDuration: 15 };
    } catch {
      return { focusDuration: 25, shortBreakDuration: 5, longBreakDuration: 15 };
    }
  });

  useEffect(() => {
    localStorage.setItem('timer_settings', JSON.stringify(timerSettings));
  }, [timerSettings]);

  // --- Pomodoro State & Persistence ---
  const [pomodoro, setPomodoro] = useState<PomodoroState>(() => {
    const saved = localStorage.getItem('pomodoro_state');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.mode === 'infinite' || parsed.mode === 'exam') return parsed;

        if (parsed.isActive && parsed.lastUpdated) {
          const now = Date.now();
          const elapsedSeconds = Math.floor((now - parsed.lastUpdated) / 1000);
          const newTimeLeft = Math.max(0, parsed.timeLeft - elapsedSeconds);
          return {
            ...parsed,
            timeLeft: newTimeLeft,
            isActive: newTimeLeft > 0
          };
        }
        return parsed;
      } catch (e) {
        console.error("Failed to parse pomodoro state", e);
      }
    }
    return {
      timeLeft: 25 * 60,
      isActive: false,
      mode: 'focus',
      cyclesCompleted: 0
    };
  });

  // Daily Focus Stats & Streak Logic
  const [todayFocusMinutes, setTodayFocusMinutes] = useState(() => {
    const saved = localStorage.getItem('today_focus_stats');
    if (saved) {
      const parsed = JSON.parse(saved);
      const today = new Date().toDateString();
      if (parsed.date === today) return parsed.minutes;
    }
    return 0;
  });

  const [streak, setStreak] = useState(() => {
    const saved = localStorage.getItem('study_streak');
    return saved ? parseInt(saved, 10) : 0;
  });

  useEffect(() => {
    localStorage.setItem('today_focus_stats', JSON.stringify({
      date: new Date().toDateString(),
      minutes: todayFocusMinutes
    }));
  }, [todayFocusMinutes]);

  // Ref to track the last tick time to calculate drift
  const lastTickRef = useRef<number>(Date.now());

  useEffect(() => {
    const stateToSave = { ...pomodoro, lastUpdated: Date.now() };
    localStorage.setItem('pomodoro_state', JSON.stringify(stateToSave));
  }, [pomodoro]);

  // --- Progress State & Manual Overrides ---
  useEffect(() => {
    const saved = localStorage.getItem('upsc_progress');
    if (saved) {
      try {
        setCompletedTopics(new Set(JSON.parse(saved)));
      } catch (e) {
        console.error("Failed to load progress", e);
      }
    }
  }, []);

  const [manualPaperProgress, setManualPaperProgress] = useState<Record<string, number>>(() => {
    try {
      const saved = localStorage.getItem('upsc_manual_progress');
      return saved ? JSON.parse(saved) : {};
    } catch { return {}; }
  });

  useEffect(() => {
    localStorage.setItem('upsc_manual_progress', JSON.stringify(manualPaperProgress));
  }, [manualPaperProgress]);

  const handleUpdatePaperProgress = useCallback((paper: string, value: number) => {
    setManualPaperProgress(prev => {
      if (value < 0) {
        const next = { ...prev };
        delete next[paper];
        return next;
      }
      return { ...prev, [paper]: value };
    });
  }, []);

  const handleToggleTopic = useCallback((id: string) => {
    setCompletedTopics(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      localStorage.setItem('upsc_progress', JSON.stringify(Array.from(next)));
      return next;
    });
  }, []);

  const handleBatchToggle = useCallback((ids: string[], forceState?: boolean) => {
    setCompletedTopics(prev => {
      const next = new Set(prev);
      ids.forEach(id => {
        if (forceState === true) next.add(id);
        else if (forceState === false) next.delete(id);
        else {
           if (next.has(id)) next.delete(id);
           else next.add(id);
        }
      });
      localStorage.setItem('upsc_progress', JSON.stringify(Array.from(next)));
      return next;
    });
  }, []);

  // --- Topic Focus Handler ---
  const handleTopicFocus = useCallback((paper: string, topicId: string) => {
    setSelectedPaper(paper);
    setActiveTopicId(topicId);
    // Auto-open panels on desktop if they are closed to show context
    if (!isMobile) {
      if (!isLeftOpen) setIsLeftOpen(true);
      if (!isRightOpen) setIsRightOpen(true);
    }
  }, [isMobile, isLeftOpen, isRightOpen]);

  // Function to update streak (called when a session is completed)
  const updateStreak = useCallback(() => {
      const lastDate = localStorage.getItem('last_study_date');
      const today = new Date().toDateString();
      
      if (lastDate !== today) {
         // It's a new day or first time
         const yesterday = new Date();
         yesterday.setDate(yesterday.getDate() - 1);
         
         if (lastDate === yesterday.toDateString()) {
             // Consecutive day
             setStreak(s => {
                 const newStreak = s + 1;
                 localStorage.setItem('study_streak', newStreak.toString());
                 return newStreak;
             });
         } else if (!lastDate) {
             // First ever session
             setStreak(1);
             localStorage.setItem('study_streak', '1');
         } else {
             // Streak broken, but started today
             setStreak(1);
             localStorage.setItem('study_streak', '1');
         }
         localStorage.setItem('last_study_date', today);
      }
  }, []);

  const handleTimerComplete = useCallback(() => {
    // Play preloaded audio if enabled
    if (soundEnabled) {
      timerAudioRef.current?.play().catch(e => console.log("Audio play failed", e));
    }

    if (pomodoro.mode === 'focus') {
      const newCycles = pomodoro.cyclesCompleted + 1;
      const isLongBreak = newCycles % 4 === 0;
      
      setTodayFocusMinutes(prev => prev + timerSettings.focusDuration); // Track stats
      updateStreak(); // Update streak

      setPomodoro(prev => ({
        ...prev,
        timeLeft: isLongBreak ? timerSettings.longBreakDuration * 60 : timerSettings.shortBreakDuration * 60,
        isActive: true, // Auto-start break
        mode: isLongBreak ? 'longBreak' : 'shortBreak',
        cyclesCompleted: newCycles
      }));
    } else {
      setPomodoro(prev => ({
        ...prev,
        timeLeft: timerSettings.focusDuration * 60,
        isActive: false, // Pause before focus
        mode: 'focus',
      }));
    }
  }, [pomodoro.mode, pomodoro.cyclesCompleted, timerSettings, soundEnabled, updateStreak]);

  // Visibility Change Handler to fix Timer Drift
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        lastTickRef.current = Date.now();
      } else {
        if (pomodoro.isActive && pomodoro.mode !== 'exam') {
          const now = Date.now();
          const elapsedSeconds = Math.floor((now - lastTickRef.current) / 1000);
          
          if (elapsedSeconds > 1) {
             setPomodoro(prev => {
                if (prev.mode === 'infinite') {
                   return { ...prev, timeLeft: prev.timeLeft + elapsedSeconds };
                }
                const newTime = Math.max(0, prev.timeLeft - elapsedSeconds);
                if (newTime === 0 && prev.timeLeft > 0) {
                   setTimeout(() => handleTimerComplete(), 0);
                   return { ...prev, timeLeft: 0, isActive: false };
                }
                return { ...prev, timeLeft: newTime };
             });
          }
          lastTickRef.current = now;
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [pomodoro.isActive, pomodoro.mode, handleTimerComplete]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    
    if (pomodoro.isActive && pomodoro.mode !== 'exam') {
      lastTickRef.current = Date.now();

      interval = setInterval(() => {
        setPomodoro(prev => {
           lastTickRef.current = Date.now(); 
           if (prev.mode === 'infinite') {
             // Every 60 seconds in infinite mode, add to stats
             if ((prev.timeLeft + 1) % 60 === 0) {
                setTodayFocusMinutes(m => m + 1);
                updateStreak(); // Update streak in infinite mode too if session is long enough
             }
             return { ...prev, timeLeft: prev.timeLeft + 1 };
           }
           if (prev.timeLeft <= 1) {
             handleTimerComplete();
             return { ...prev, timeLeft: 0, isActive: false };
           }
           return { ...prev, timeLeft: prev.timeLeft - 1 };
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [pomodoro.isActive, pomodoro.mode, handleTimerComplete, updateStreak]);

  const toggleTimer = () => {
    if (pomodoro.mode === 'exam') return;
    setPomodoro(prev => ({ ...prev, isActive: !prev.isActive }));
  };
  
  const resetTimer = () => {
    let defaultTime = timerSettings.focusDuration * 60;
    if (pomodoro.mode === 'shortBreak') defaultTime = timerSettings.shortBreakDuration * 60;
    if (pomodoro.mode === 'longBreak') defaultTime = timerSettings.longBreakDuration * 60;
    if (pomodoro.mode === 'infinite') defaultTime = 0;
    if (pomodoro.mode === 'exam') defaultTime = 0;

    setPomodoro(prev => ({ ...prev, isActive: false, timeLeft: defaultTime }));
  };

  const switchMode = (mode: PomodoroState['mode']) => {
    let newTime = timerSettings.focusDuration * 60;
    if (mode === 'shortBreak') newTime = timerSettings.shortBreakDuration * 60;
    if (mode === 'longBreak') newTime = timerSettings.longBreakDuration * 60;
    if (mode === 'infinite') newTime = 0;
    if (mode === 'exam') newTime = 0;

    setPomodoro(prev => ({ ...prev, mode, timeLeft: newTime, isActive: false }));
  };

  // --- Data Management ---
  const handleExportData = () => {
    const data = {
      progress: Array.from(completedTopics),
      manualProgress: manualPaperProgress,
      todos: JSON.parse(localStorage.getItem('upsc_todos') || '[]'),
      settings: timerSettings,
      theme: theme,
      streak: streak
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `upsc_tracker_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  };

  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (data.progress) {
           setCompletedTopics(new Set(data.progress));
           localStorage.setItem('upsc_progress', JSON.stringify(data.progress));
        }
        if (data.manualProgress) {
           setManualPaperProgress(data.manualProgress);
        }
        if (data.todos) localStorage.setItem('upsc_todos', JSON.stringify(data.todos));
        if (data.settings) setTimerSettings(data.settings);
        if (data.theme) setTheme(data.theme);
        if (data.streak) {
           setStreak(data.streak);
           localStorage.setItem('study_streak', data.streak.toString());
        }
        alert('Data restored successfully!');
        window.location.reload(); 
      } catch (err) {
        alert('Invalid backup file.');
      }
    };
    reader.readAsText(file);
  };

  // --- Supabase Integration ---
  
  // 1. Auth Listener
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        loadFromCloud(session.user.id);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        loadFromCloud(session.user.id);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // 2. Load Data from Cloud
  const loadFromCloud = async (userId: string) => {
    setSyncStatus('syncing');
    try {
      const { data, error } = await supabase
        .from('user_data')
        .select('data')
        .eq('user_id', userId)
        .single();
      
      if (error && error.code !== 'PGRST116') { // PGRST116 is "No rows found"
        console.error('Error fetching data:', error);
        setSyncStatus('error');
        return;
      }

      if (data && data.data) {
        const cloudData = data.data;
        if (cloudData.progress) setCompletedTopics(new Set(cloudData.progress));
        if (cloudData.manualProgress) setManualPaperProgress(cloudData.manualProgress);
        if (cloudData.todos) {
            localStorage.setItem('upsc_todos', JSON.stringify(cloudData.todos));
            window.dispatchEvent(new Event('storage-todos-updated')); // Notify components
        }
        if (cloudData.settings) setTimerSettings(cloudData.settings);
        if (cloudData.streak) setStreak(cloudData.streak);
        console.log("Data synced from cloud.");
        setSyncStatus('synced');
      } else {
        setSyncStatus('idle');
      }
    } catch (err) {
      console.error("Supabase Load Error", err);
      setSyncStatus('error');
    }
    
    // Clear sync status after 2 seconds
    setTimeout(() => {
        setSyncStatus(prev => prev === 'error' ? prev : 'idle');
    }, 2000);
  };

  // 3. Save Data to Cloud (Debounced)
  const syncTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Helper to trigger sync
  const triggerSync = useCallback(() => {
    if (!user) return;
    
    setSyncStatus('syncing');

    if (syncTimeoutRef.current) clearTimeout(syncTimeoutRef.current);
    
    syncTimeoutRef.current = setTimeout(async () => {
      const payload = {
        progress: Array.from(completedTopics),
        manualProgress: manualPaperProgress,
        todos: JSON.parse(localStorage.getItem('upsc_todos') || '[]'),
        settings: timerSettings,
        streak: streak,
        last_synced: new Date().toISOString()
      };

      try {
        const { error } = await supabase
          .from('user_data')
          .upsert({ 
            user_id: user.id, 
            data: payload,
            updated_at: new Date()
          });
          
        if (error) {
           console.error("Sync failed:", error);
           setSyncStatus('error');
        } else {
           console.log("Cloud sync successful");
           setSyncStatus('synced');
           setTimeout(() => setSyncStatus('idle'), 2000);
        }
      } catch (err) {
        console.error("Supabase Sync Error", err);
        setSyncStatus('error');
      }
    }, 2000); // 2 second debounce
  }, [user, completedTopics, manualPaperProgress, timerSettings, streak]);

  // Listen for changes
  useEffect(() => {
    triggerSync();
  }, [completedTopics, manualPaperProgress, timerSettings, streak, triggerSync]);

  // Listen for Todo changes (via custom event from LeftPanel)
  useEffect(() => {
     const handleTodoUpdate = () => triggerSync();
     window.addEventListener('todos-updated', handleTodoUpdate);
     return () => window.removeEventListener('todos-updated', handleTodoUpdate);
  }, [triggerSync]);


  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '?' && e.shiftKey) {
         setShowHelp(prev => !prev);
      }
      if (e.altKey && e.shiftKey) {
        if (e.code === 'KeyF') switchMode('focus');
        if (e.code === 'KeyS') switchMode('shortBreak');
        if (e.code === 'KeyL') switchMode('longBreak');
        if (e.code === 'KeyI') switchMode('infinite');
        if (e.code === 'KeyE') switchMode('exam');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const isBreakMode = (pomodoro.mode === 'shortBreak' || pomodoro.mode === 'longBreak');
  const isExamMode = pomodoro.mode === 'exam';
  
  let themeBg = '';
  if (isBreakMode) {
     themeBg = theme === 'cyberpunk' ? 'bg-break-dark' : 'bg-break-light';
  } else if (isExamMode) {
     themeBg = theme === 'cyberpunk' ? 'bg-black' : 'bg-slate-50';
  } else {
     themeBg = theme === 'cyberpunk' ? 'bg-ocean-dark' : 'bg-ocean-light';
  }

  const textClass = theme === 'cyberpunk' ? 'text-neon-cyan' : 'text-gray-900';
  const animationClass = isBreakMode ? 'animate-deep-breathe' : (isExamMode ? '' : 'animate-ocean-flow');

  return (
    <div className={`flex h-[100dvh] w-screen overflow-hidden relative font-sans ${textClass}`}>
      
      {showAuthModal && <AuthModal onClose={() => setShowAuthModal(false)} theme={theme} />}

      {/* Help Modal Overlay */}
      {showHelp && (
        <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in-up" onClick={() => setShowHelp(false)}>
          <div className={`w-full max-w-2xl rounded-2xl border p-8 relative ${theme === 'cyberpunk' ? 'bg-black border-neon-cyan shadow-[0_0_50px_rgba(0,243,255,0.2)]' : 'bg-white border-gray-200 shadow-2xl'}`} onClick={e => e.stopPropagation()}>
             <button onClick={() => setShowHelp(false)} className="absolute top-4 right-4 p-2 hover:bg-gray-500/10 rounded-full transition-colors"><X className="w-5 h-5"/></button>
             <div className="flex items-center gap-3 mb-6">
                <div className={`p-3 rounded-xl ${theme === 'cyberpunk' ? 'bg-neon-cyan/20 text-neon-cyan' : 'bg-indigo-100 text-indigo-600'}`}>
                   <HelpCircle className="w-6 h-6" />
                </div>
                <div>
                  <h2 className={`text-2xl font-bold ${theme === 'cyberpunk' ? 'text-white' : 'text-gray-900'}`}>Keyboard Shortcuts & Guide</h2>
                  <p className={`text-sm ${theme === 'cyberpunk' ? 'text-gray-400' : 'text-gray-500'}`}>Master your preparation workflow.</p>
                </div>
             </div>
             
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                   <h3 className={`text-sm font-bold uppercase tracking-wider mb-4 border-b pb-2 ${theme === 'cyberpunk' ? 'text-neon-pink border-neon-pink/30' : 'text-indigo-600 border-indigo-100'}`}>Navigation</h3>
                   <ul className="space-y-3 text-sm">
                      <li className="flex justify-between items-center"><span className="opacity-70">Search Topics</span> <code className={`px-2 py-0.5 rounded border ${theme === 'cyberpunk' ? 'bg-gray-900 border-gray-700' : 'bg-gray-100 border-gray-200'}`}>/</code></li>
                      <li className="flex justify-between items-center"><span className="opacity-70">Focus Search</span> <code className={`px-2 py-0.5 rounded border ${theme === 'cyberpunk' ? 'bg-gray-900 border-gray-700' : 'bg-gray-100 border-gray-200'}`}>Ctrl + K</code></li>
                      <li className="flex justify-between items-center"><span className="opacity-70">Toggle Help</span> <code className={`px-2 py-0.5 rounded border ${theme === 'cyberpunk' ? 'bg-gray-900 border-gray-700' : 'bg-gray-100 border-gray-200'}`}>Shift + ?</code></li>
                      <li className="flex justify-between items-center"><span className="opacity-70">Close Panels</span> <code className={`px-2 py-0.5 rounded border ${theme === 'cyberpunk' ? 'bg-gray-900 border-gray-700' : 'bg-gray-100 border-gray-200'}`}>Esc</code></li>
                   </ul>
                </div>
                <div>
                   <h3 className={`text-sm font-bold uppercase tracking-wider mb-4 border-b pb-2 ${theme === 'cyberpunk' ? 'text-neon-cyan border-neon-cyan/30' : 'text-emerald-600 border-emerald-100'}`}>Timer Control</h3>
                   <ul className="space-y-3 text-sm">
                      <li className="flex justify-between items-center"><span className="opacity-70">Play / Pause</span> <code className={`px-2 py-0.5 rounded border ${theme === 'cyberpunk' ? 'bg-gray-900 border-gray-700' : 'bg-gray-100 border-gray-200'}`}>Alt + P</code></li>
                      <li className="flex justify-between items-center"><span className="opacity-70">Reset Timer</span> <code className={`px-2 py-0.5 rounded border ${theme === 'cyberpunk' ? 'bg-gray-900 border-gray-700' : 'bg-gray-100 border-gray-200'}`}>Alt + R</code></li>
                   </ul>
                </div>
                <div className="md:col-span-2">
                   <h3 className={`text-sm font-bold uppercase tracking-wider mb-4 border-b pb-2 ${theme === 'cyberpunk' ? 'text-yellow-400 border-yellow-400/30' : 'text-amber-600 border-amber-100'}`}>Mode Switching (Alt + Shift + Key)</h3>
                   <div className="grid grid-cols-3 gap-2 text-center text-sm">
                      <div className={`p-2 rounded border ${theme === 'cyberpunk' ? 'border-gray-800' : 'border-gray-100'}`}><div className="font-bold">F</div>Focus</div>
                      <div className={`p-2 rounded border ${theme === 'cyberpunk' ? 'border-gray-800' : 'border-gray-100'}`}><div className="font-bold">S</div>Short Break</div>
                      <div className={`p-2 rounded border ${theme === 'cyberpunk' ? 'border-gray-800' : 'border-gray-100'}`}><div className="font-bold">L</div>Long Break</div>
                      <div className={`p-2 rounded border ${theme === 'cyberpunk' ? 'border-gray-800' : 'border-gray-100'}`}><div className="font-bold">I</div>Infinite</div>
                      <div className={`p-2 rounded border ${theme === 'cyberpunk' ? 'border-gray-800' : 'border-gray-100'}`}><div className="font-bold">E</div>Exam Mode</div>
                   </div>
                </div>
             </div>
          </div>
        </div>
      )}

      {/* Dynamic Background Layer */}
      <div className={`absolute inset-0 z-0 smooth-ui ${themeBg} ${animationClass}`}></div>

      {/* Overlay Scanlines for Cyberpunk Theme */}
      {theme === 'cyberpunk' && <div className="scanline-overlay z-[1] pointer-events-none"></div>}
      
      {/* Break Overlay Pulse */}
      {isBreakMode && (
         <div className={`absolute inset-0 z-[2] pointer-events-none animate-break-pulse ${theme === 'cyberpunk' ? 'bg-indigo-900/30' : 'bg-emerald-100/40'}`}></div>
      )}

      {/* Offline Indicator */}
      {!isOnline && (
        <div className={`absolute top-0 left-1/2 -translate-x-1/2 z-[100] px-4 py-1 rounded-b-lg shadow-lg flex items-center gap-2 text-xs font-bold uppercase tracking-wider ${theme === 'cyberpunk' ? 'bg-red-500 text-black' : 'bg-red-500 text-white'}`}>
           <WifiOff className="w-3 h-3" />
           Offline Mode
        </div>
      )}

      {/* Content Layer */}
      <div className="relative z-10 flex w-full h-full">
        <LeftPanel 
          selectedPaper={selectedPaper} 
          onSelectPaper={(p) => {
            setSelectedPaper(p);
            if (isMobile) setIsLeftOpen(false);
          }} 
          completedTopics={completedTopics}
          isOpen={isLeftOpen}
          isCollapsed={isLeftCollapsed}
          toggleCollapsed={toggleLeftCollapsed}
          isMobile={isMobile}
          onClose={() => setIsLeftOpen(false)}
          theme={theme}
          isBreakMode={isBreakMode}
          manualProgress={manualPaperProgress}
          onUpdateProgress={handleUpdatePaperProgress}
          activeTopicId={activeTopicId}
          onAuthClick={() => setShowAuthModal(true)}
          user={user}
          syncStatus={syncStatus}
        />

        <CenterPanel 
          searchQuery={searchQuery}
          onSearch={setSearchQuery}
          pomodoro={pomodoro}
          onToggleTimer={toggleTimer}
          onResetTimer={resetTimer}
          isLeftOpen={isLeftOpen}
          isRightOpen={isRightOpen}
          toggleLeftPanel={toggleLeftPanel}
          toggleRightPanel={toggleRightPanel}
          maximizeCenter={maximizeCenter}
          theme={theme}
          toggleTheme={toggleTheme}
          timerSettings={timerSettings}
          isBreakMode={isBreakMode}
          completedTopics={completedTopics}
          onToggleTopic={handleToggleTopic}
          onSwitchMode={switchMode}
          onTopicFocus={handleTopicFocus}
          soundEnabled={soundEnabled}
        />

        <RightPanel 
          selectedPaper={selectedPaper} 
          completedTopics={completedTopics}
          onToggleTopic={handleToggleTopic}
          onBatchToggle={handleBatchToggle}
          onSwitchMode={switchMode}
          currentMode={pomodoro.mode}
          timerSettings={timerSettings}
          onUpdateSettings={setTimerSettings}
          isOpen={isRightOpen}
          isCollapsed={isRightCollapsed}
          toggleCollapsed={toggleRightCollapsed}
          isMobile={isMobile}
          onClose={() => setIsRightOpen(false)}
          theme={theme}
          isBreakMode={isBreakMode}
          manualProgress={manualPaperProgress}
          onUpdateProgress={handleUpdatePaperProgress}
          activeTopicId={activeTopicId}
          onExportData={handleExportData}
          onImportData={handleImportData}
          soundEnabled={soundEnabled}
          toggleSound={toggleSound}
          todayFocusMinutes={todayFocusMinutes}
          streak={streak}
          onToggleHelp={() => setShowHelp(true)}
        />
      </div>
    </div>
  );
}

export default App;