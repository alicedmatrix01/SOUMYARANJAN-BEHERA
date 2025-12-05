import React, { useState, useEffect } from 'react';
import { Check, ChevronDown, ChevronRight, Clock, Coffee, Zap, Infinity as InfinityIcon, Timer, Settings, X, Battery, PanelRightClose, ChevronLeft, GraduationCap, RotateCcw, Volume2, VolumeX, Download, Upload, Flame, HelpCircle } from 'lucide-react';
import { SYLLABUS_DATA } from '../constants';
import { PomodoroState, TimerSettings, Theme } from '../types';

interface RightPanelProps {
  selectedPaper: string;
  completedTopics: Set<string>;
  onToggleTopic: (id: string) => void;
  onBatchToggle: (ids: string[], forceState?: boolean) => void;
  onSwitchMode: (mode: PomodoroState['mode']) => void;
  currentMode: PomodoroState['mode'];
  timerSettings: TimerSettings;
  onUpdateSettings: (settings: TimerSettings) => void;
  isOpen: boolean;
  isCollapsed: boolean;
  toggleCollapsed: () => void;
  isMobile: boolean;
  onClose: () => void;
  theme: Theme;
  isBreakMode: boolean;
  manualProgress: Record<string, number>;
  onUpdateProgress: (paper: string, value: number) => void;
  activeTopicId: string | null;
  onExportData: () => void;
  onImportData: (e: React.ChangeEvent<HTMLInputElement>) => void;
  soundEnabled: boolean;
  toggleSound: () => void;
  todayFocusMinutes: number;
  streak: number;
  onToggleHelp: () => void;
}

const CircularProgress = ({ percent, theme, sizeClass = "w-6 h-6" }: { percent: number; theme: Theme; sizeClass?: string }) => {
  const radius = 10;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percent / 100) * circumference;

  return (
    <div className={`relative flex items-center justify-center shrink-0 ${sizeClass}`}>
      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 24 24">
        <circle
          cx="12"
          cy="12"
          r={radius}
          stroke="currentColor"
          strokeWidth="3"
          fill="none"
          className={`opacity-20 ${theme === 'cyberpunk' ? 'text-neon-cyan' : 'text-emerald-200'}`}
        />
        <circle
          cx="12"
          cy="12"
          r={radius}
          stroke="currentColor"
          strokeWidth="3"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className={`transition-all duration-1000 ease-out ${theme === 'cyberpunk' ? 'text-neon-cyan drop-shadow-[0_0_2px_rgba(0,243,255,0.8)]' : 'text-emerald-500'}`}
        />
      </svg>
    </div>
  );
};

export const RightPanel: React.FC<RightPanelProps> = ({ 
  selectedPaper, 
  completedTopics, 
  onToggleTopic,
  onBatchToggle, 
  onSwitchMode, 
  currentMode, 
  timerSettings, 
  onUpdateSettings, 
  isOpen, 
  isCollapsed,
  toggleCollapsed,
  isMobile, 
  onClose, 
  theme,
  isBreakMode,
  manualProgress,
  onUpdateProgress,
  activeTopicId,
  onExportData,
  onImportData,
  soundEnabled,
  toggleSound,
  todayFocusMinutes,
  streak,
  onToggleHelp
}) => {
  const [time, setTime] = useState(new Date());
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const paperData = SYLLABUS_DATA.filter(item => item.paper === selectedPaper);
  const blocks = Array.from(new Set(paperData.map(item => item.block)));
  const [expandedBlocks, setExpandedBlocks] = useState<Set<string>>(new Set([blocks[0]]));

  // Auto-expand block when activeTopicId changes
  useEffect(() => {
    if (activeTopicId) {
      const topic = SYLLABUS_DATA.find(i => i.id === activeTopicId);
      if (topic && topic.paper === selectedPaper) {
        setExpandedBlocks(prev => {
          const next = new Set(prev);
          next.add(topic.block);
          return next;
        });
      }
    }
  }, [activeTopicId, selectedPaper]);

  const toggleBlock = (block: string) => {
    const next = new Set(expandedBlocks);
    if (next.has(block)) next.delete(block); else next.add(block);
    setExpandedBlocks(next);
  };

  const handleSettingChange = (key: keyof TimerSettings, value: string) => {
    const num = parseInt(value);
    if (!isNaN(num) && num > 0 && num <= 180) onUpdateSettings({ ...timerSettings, [key]: num });
  };

  // Adjust container opacity in break mode
  const bgOpacity = isBreakMode ? '80' : '95';

  const containerClass = theme === 'cyberpunk'
    ? `bg-black/${bgOpacity} backdrop-blur-xl border-l border-neon-cyan/20 shadow-[-5px_0_15px_rgba(0,243,255,0.05)]`
    : `bg-white/${bgOpacity} backdrop-blur-xl border-l border-gray-200 shadow-xl`;

  const clockBg = theme === 'cyberpunk' ? "bg-black/50 border-b border-neon-cyan/20" : "bg-white/50 border-b border-gray-100";
  const digitBg = theme === 'cyberpunk' ? "bg-black border border-neon-cyan/50 text-neon-cyan shadow-[0_0_10px_rgba(0,243,255,0.4)]" : "bg-slate-800 text-emerald-400";

  const FlipDigit = ({ val }: { val: string }) => (
    <div className={`relative w-12 h-16 rounded-lg overflow-hidden mx-0.5 flex items-center justify-center smooth-ui ${digitBg}`}>
       <span className="text-3xl font-mono font-bold z-10">{val}</span>
       <div className="absolute top-1/2 left-0 w-full h-px bg-black/50 z-20"></div>
    </div>
  );

  // Calculate Progress (check override first)
  const getDisplayProgress = () => {
    if (manualProgress[selectedPaper] !== undefined) {
      return manualProgress[selectedPaper];
    }
    const completedCount = paperData.filter(i => completedTopics.has(i.id)).length;
    return paperData.length > 0 ? (completedCount / paperData.length) * 100 : 0;
  };

  const currentProgress = getDisplayProgress();

  const handleResetPaper = () => {
    if (window.confirm("Are you sure you want to reset all progress for this paper? This cannot be undone.")) {
        // 1. Mark all topics in this paper as incomplete
        const allIds = paperData.map(i => i.id);
        // forceState = false means mark incomplete
        onBatchToggle(allIds, false);
        
        // 2. Clear any manual progress override (set to -1)
        onUpdateProgress(selectedPaper, -1);
    }
  };

  const effectiveWidth = isCollapsed && !isMobile ? 'w-20' : 'w-96';

  return (
    <>
       <div 
        className={`fixed inset-0 bg-black/50 backdrop-blur-sm z-30 smooth-ui
          ${isMobile && isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}
        `}
        onClick={onClose}
      />

      <div 
        className={`flex flex-col h-full shrink-0 z-40 transform-gpu smooth-ui transition-all duration-300
          ${effectiveWidth}
          ${containerClass}
          ${isMobile ? 'fixed right-0 top-0 bottom-0 shadow-2xl' : 'relative'}
          ${!isOpen && isMobile ? 'translate-x-full' : 'translate-x-0'}
          ${!isOpen && !isMobile ? 'hidden' : 'flex'}
        `}
      >
        <div className={`${isCollapsed && !isMobile ? 'h-auto py-4' : 'h-32 p-4'} flex flex-col items-center justify-center shrink-0 relative smooth-ui ${clockBg}`}>
          {(!isCollapsed || isMobile) && (
             <button onClick={isMobile ? onClose : toggleCollapsed} className={`absolute top-4 ${isMobile ? 'right-4' : 'left-4'} p-1.5 rounded-lg smooth-ui ${theme === 'cyberpunk' ? 'hover:bg-neon-cyan/20 text-neon-cyan/50 hover:text-neon-cyan' : 'hover:bg-gray-100 text-gray-400 hover:text-gray-600'}`}>
                {isMobile ? <X className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
             </button>
          )}

          {/* Desktop Collapsed Toggle */}
          {isCollapsed && !isMobile && (
            <button onClick={toggleCollapsed} className={`mb-4 p-1.5 rounded-lg smooth-ui ${theme === 'cyberpunk' ? 'hover:bg-neon-cyan/20 text-neon-cyan' : 'hover:bg-gray-100 text-gray-500'}`}>
               <ChevronLeft className="w-5 h-5" />
            </button>
          )}
          
          {(!isCollapsed || isMobile) ? (
            <>
              <div className="flex items-center gap-2 mb-2">
                  <Clock className={`w-4 h-4 smooth-ui ${theme === 'cyberpunk' ? 'text-neon-cyan animate-pulse' : 'text-emerald-500'}`} />
                  <span className={`text-xs font-mono uppercase tracking-widest smooth-ui ${theme === 'cyberpunk' ? 'text-neon-cyan' : 'text-emerald-500'}`}>{theme === 'cyberpunk' ? 'SYSTEM TIME' : 'Live Time'}</span>
              </div>
              <div className="flex items-center">
                  <FlipDigit val={time.getHours().toString().padStart(2, '0')} />
                  <div className={`text-2xl px-1 font-bold animate-pulse smooth-ui ${theme === 'cyberpunk' ? 'text-neon-cyan' : 'text-gray-300'}`}>:</div>
                  <FlipDigit val={time.getMinutes().toString().padStart(2, '0')} />
                  <div className={`text-2xl px-1 font-bold animate-pulse smooth-ui ${theme === 'cyberpunk' ? 'text-neon-cyan' : 'text-gray-300'}`}>:</div>
                  <FlipDigit val={time.getSeconds().toString().padStart(2, '0')} />
              </div>
            </>
          ) : (
            // Collapsed Clock View
            <div className={`flex flex-col items-center gap-1 font-mono text-xs font-bold ${theme === 'cyberpunk' ? 'text-neon-cyan' : 'text-gray-700'}`}>
              <div>{time.getHours().toString().padStart(2, '0')}</div>
              <div className="opacity-50">:</div>
              <div>{time.getMinutes().toString().padStart(2, '0')}</div>
            </div>
          )}
        </div>

        {/* Action Bar (Settings + Help) */}
        <div className={`p-4 shrink-0 smooth-ui ${theme === 'cyberpunk' ? 'bg-black border-b border-neon-cyan/20' : 'bg-gray-50 border-b border-gray-100'}`}>
          {(!isCollapsed || isMobile) && (
            <div className="flex justify-between items-center mb-3">
                <h2 className={`text-xs font-bold uppercase tracking-wide flex items-center gap-2 smooth-ui ${theme === 'cyberpunk' ? 'text-neon-cyan' : 'text-gray-500'}`}><Timer className="w-3 h-3" /> Session Control</h2>
                <div className="flex gap-2">
                   <button onClick={onToggleHelp} title="Shortcuts & Guide" className={`smooth-ui p-1 rounded ${theme === 'cyberpunk' ? 'text-neon-cyan/50 hover:text-neon-cyan hover:bg-neon-cyan/10' : 'text-gray-400 hover:bg-gray-200'}`}><HelpCircle className="w-4 h-4" /></button>
                   <button onClick={() => setShowSettings(!showSettings)} className={`smooth-ui p-1 rounded ${showSettings ? (theme === 'cyberpunk' ? 'text-black bg-neon-cyan' : 'text-white bg-slate-800') : (theme === 'cyberpunk' ? 'text-neon-cyan/50 hover:text-neon-cyan' : 'text-gray-400 hover:bg-gray-200')}`}>{showSettings ? <X className="w-4 h-4" /> : <Settings className="w-4 h-4" />}</button>
                </div>
            </div>
          )}

          {showSettings && (!isCollapsed || isMobile) ? (
            <div className={`space-y-3 animate-fade-in-up p-3 rounded-lg border shadow-sm smooth-ui ${theme === 'cyberpunk' ? 'bg-black border-neon-cyan/30' : 'bg-white border-gray-200'}`}>
               {/* Timer Config */}
               <div className="grid grid-cols-3 gap-3 border-b border-gray-100/10 pb-3">
                 {[
                   { k: 'focusDuration', l: 'Focus' },
                   { k: 'shortBreakDuration', l: 'Short' },
                   { k: 'longBreakDuration', l: 'Long' }
                 ].map(f => (
                   <div key={f.k}>
                      <label className={`text-[10px] uppercase font-bold block mb-1 smooth-ui ${theme === 'cyberpunk' ? 'text-neon-cyan/70' : 'text-gray-400'}`}>{f.l}</label>
                      <input type="number" value={timerSettings[f.k as keyof TimerSettings]} onChange={(e) => handleSettingChange(f.k as keyof TimerSettings, e.target.value)} className={`w-full text-sm p-1.5 border rounded text-center focus:outline-none smooth-ui ${theme === 'cyberpunk' ? 'bg-black border-neon-cyan/30 text-neon-cyan focus:border-neon-cyan' : 'border-gray-200 focus:border-emerald-500'}`} />
                   </div>
                 ))}
               </div>

               {/* Sound & Data */}
               <div className="space-y-2">
                 <button onClick={toggleSound} className={`w-full flex items-center justify-between px-3 py-2 rounded text-xs font-bold uppercase ${theme === 'cyberpunk' ? 'text-neon-cyan hover:bg-neon-cyan/10' : 'text-gray-600 hover:bg-gray-50'}`}>
                    Sound Effects {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-red-500" />}
                 </button>
                 
                 <button onClick={onExportData} className={`w-full flex items-center justify-between px-3 py-2 rounded text-xs font-bold uppercase ${theme === 'cyberpunk' ? 'text-neon-pink hover:bg-neon-pink/10' : 'text-indigo-600 hover:bg-indigo-50'}`}>
                    Backup Data (JSON) <Download className="w-4 h-4" />
                 </button>

                 <label className={`w-full flex items-center justify-between px-3 py-2 rounded text-xs font-bold uppercase cursor-pointer ${theme === 'cyberpunk' ? 'text-neon-cyan hover:bg-neon-cyan/10' : 'text-emerald-600 hover:bg-emerald-50'}`}>
                    Restore Data
                    <Upload className="w-4 h-4" />
                    <input type="file" accept=".json" onChange={onImportData} className="hidden" />
                 </label>
               </div>
            </div>
          ) : (
            <div className={`${isCollapsed && !isMobile ? 'flex flex-col gap-3' : 'grid grid-cols-2 gap-2'}`}>
              {[
                { m: 'focus', l: 'Focus', i: Zap, dur: timerSettings.focusDuration },
                { m: 'shortBreak', l: 'Short', i: Coffee, dur: timerSettings.shortBreakDuration },
                { m: 'longBreak', l: 'Long', i: Battery, dur: timerSettings.longBreakDuration },
                { m: 'infinite', l: 'Infinite', i: InfinityIcon, dur: 0 },
                { m: 'exam', l: 'Exam Mode', i: GraduationCap, dur: 0 }
              ].map(mode => (
                <button 
                  key={mode.m} 
                  onClick={() => onSwitchMode(mode.m as any)} 
                  title={mode.m === 'exam' ? 'Exam Mode' : `${mode.l} (${mode.dur}m)`}
                  className={`flex items-center justify-center rounded-lg border smooth-ui 
                    ${isCollapsed && !isMobile ? 'p-2 aspect-square' : 'flex-col p-2'}
                    ${currentMode === mode.m ? (theme === 'cyberpunk' ? 'bg-neon-cyan/10 border-neon-cyan text-neon-cyan box-glow' : 'bg-white border-emerald-500 text-emerald-600 shadow-sm') : (theme === 'cyberpunk' ? 'bg-black border-neon-cyan/20 text-gray-500 hover:border-neon-cyan/50 hover:text-neon-cyan' : 'bg-white border-gray-200 text-gray-400 hover:border-emerald-300 hover:text-emerald-500')}
                    ${mode.m === 'exam' && (!isCollapsed || isMobile) ? 'col-span-2' : ''}
                  `}
                >
                  <mode.i className="w-4 h-4" />
                  {(!isCollapsed || isMobile) && <span className="text-xs font-semibold mt-1">{mode.l} {mode.dur > 0 ? `(${mode.dur}m)` : ''}</span>}
                </button>
              ))}
            </div>
          )}
        </div>

        {(!isCollapsed || isMobile) && (
           <div className={`px-4 py-2 border-b shrink-0 smooth-ui ${theme === 'cyberpunk' ? 'bg-black border-neon-cyan/20' : 'bg-gray-50 border-gray-100'}`}>
              <div className="flex justify-between items-center text-xs">
                 <span className={`uppercase font-bold ${theme === 'cyberpunk' ? 'text-gray-500' : 'text-gray-400'}`}>Today's Focus</span>
                 <span className={`font-mono font-bold ${theme === 'cyberpunk' ? 'text-neon-cyan' : 'text-emerald-600'}`}>
                    {Math.floor(todayFocusMinutes / 60)}h {todayFocusMinutes % 60}m
                 </span>
              </div>
              <div className="flex justify-between items-center text-xs mt-1">
                 <span className={`uppercase font-bold flex items-center gap-1 ${theme === 'cyberpunk' ? 'text-gray-500' : 'text-gray-400'}`}>
                    <Flame className={`w-3 h-3 ${streak > 0 ? 'text-orange-500 fill-orange-500' : 'text-gray-300'}`} /> Streak
                 </span>
                 <span className={`font-mono font-bold ${theme === 'cyberpunk' ? 'text-neon-pink' : 'text-orange-500'}`}>
                    {streak} Day{streak !== 1 ? 's' : ''}
                 </span>
              </div>
           </div>
        )}

        {(!isCollapsed || isMobile) && (
          <div className={`p-4 border-b shrink-0 smooth-ui ${theme === 'cyberpunk' ? 'bg-black border-neon-cyan/20' : 'bg-white border-gray-100'}`}>
            <div className="flex justify-between items-center mb-2">
                <h2 className={`text-sm font-bold uppercase tracking-wide smooth-ui ${theme === 'cyberpunk' ? 'text-neon-cyan' : 'text-gray-700'}`}>{selectedPaper} Progress</h2>
                <div className="flex items-center gap-2">
                   <span className={`text-xs font-mono px-2 py-0.5 rounded-full smooth-ui ${theme === 'cyberpunk' ? 'bg-neon-cyan/20 text-neon-cyan' : 'bg-emerald-100 text-emerald-800'}`}>{Math.round(currentProgress)}%</span>
                   <button 
                     onClick={handleResetPaper}
                     title="Reset Progress"
                     className={`p-1 rounded-md smooth-ui transition-all ${theme === 'cyberpunk' ? 'text-neon-pink hover:bg-neon-pink/20' : 'text-gray-400 hover:text-red-500 hover:bg-red-50'}`}
                   >
                      <RotateCcw className="w-3.5 h-3.5" />
                   </button>
                </div>
            </div>
            <div className={`w-full rounded-full h-1.5 smooth-ui ${theme === 'cyberpunk' ? 'bg-gray-800' : 'bg-gray-100'}`}>
              <div className={`h-1.5 rounded-full transition-all duration-500 ${theme === 'cyberpunk' ? 'bg-neon-cyan shadow-[0_0_8px_rgba(0,243,255,0.8)]' : 'bg-emerald-500'}`} style={{ width: `${currentProgress}%` }}></div>
            </div>
          </div>
        )}

        <div className={`flex-1 overflow-y-auto ${theme === 'cyberpunk' ? 'bg-black cyber-scrollbar' : 'bg-white custom-scrollbar'}`}>
           {isCollapsed && !isMobile ? (
              <div className="flex flex-col items-center py-4 gap-4 opacity-50">
                 <div className={`w-1 h-8 rounded-full ${theme === 'cyberpunk' ? 'bg-gray-800' : 'bg-gray-200'}`}></div>
                 <div className={`w-1 h-8 rounded-full ${theme === 'cyberpunk' ? 'bg-gray-800' : 'bg-gray-200'}`}></div>
                 <div className={`w-1 h-8 rounded-full ${theme === 'cyberpunk' ? 'bg-gray-800' : 'bg-gray-200'}`}></div>
              </div>
           ) : blocks.length === 0 ? <div className={`p-8 text-center text-sm smooth-ui ${theme === 'cyberpunk' ? 'text-gray-600' : 'text-gray-400'}`}>Select a paper from the left.</div> : (
              <div className={`divide-y smooth-ui ${theme === 'cyberpunk' ? 'divide-gray-800' : 'divide-gray-50'}`}>
                {blocks.map(block => {
                   const blockItems = paperData.filter(i => i.block === block);
                   const isExpanded = expandedBlocks.has(block);
                   const completedInBlock = blockItems.filter(i => completedTopics.has(i.id)).length;
                   const isBlockDone = completedInBlock === blockItems.length && blockItems.length > 0;
                   const blockPercent = (completedInBlock / blockItems.length) * 100 || 0;

                   return (
                     <div key={block} className={`smooth-ui ${theme === 'cyberpunk' ? 'bg-black' : 'bg-white'}`}>
                        <div className={`w-full px-4 py-3 flex items-center justify-between smooth-ui ${theme === 'cyberpunk' ? 'hover:bg-gray-900 border-l-2 border-transparent hover:border-neon-cyan' : 'hover:bg-gray-50'}`}>
                           <button onClick={() => toggleBlock(block)} className="flex-1 flex items-center gap-3 overflow-hidden text-left outline-none group">
                              {isExpanded ? <ChevronDown className="w-4 h-4 text-gray-400 shrink-0 group-hover:text-gray-600" /> : <ChevronRight className="w-4 h-4 text-gray-400 shrink-0 group-hover:text-gray-600" />}
                              <span className={`text-sm font-semibold truncate smooth-ui ${isBlockDone ? (theme === 'cyberpunk' ? 'text-neon-cyan line-through decoration-neon-cyan/50' : 'text-emerald-700 line-through decoration-emerald-500/50') : (theme === 'cyberpunk' ? 'text-gray-300' : 'text-gray-700')}`}>{block}</span>
                           </button>
                           
                           {/* Clickable Progress Circle to Toggle Entire Block */}
                           <button 
                             onClick={(e) => {
                               e.stopPropagation();
                               const shouldComplete = !isBlockDone;
                               onBatchToggle(blockItems.map(i => i.id), shouldComplete);
                             }}
                             title={isBlockDone ? "Unmark all" : "Mark all complete"}
                             className={`p-1 rounded-full transition-transform hover:scale-110 active:scale-95 ${theme === 'cyberpunk' ? 'hover:bg-neon-cyan/10' : 'hover:bg-gray-100'}`}
                           >
                              <CircularProgress percent={blockPercent} theme={theme} sizeClass="w-5 h-5" />
                           </button>
                        </div>
                        {isExpanded && (
                          <div className={`pb-2 animate-fade-in-up smooth-ui ${theme === 'cyberpunk' ? 'bg-gray-900/30' : 'bg-gray-50'}`}>
                             {blockItems.map(item => {
                               const isChecked = completedTopics.has(item.id);
                               const isActive = activeTopicId === item.id;
                               return (
                                 <div 
                                    key={item.id} 
                                    className={`flex items-start gap-3 px-4 py-2 smooth-ui cursor-pointer group ${isActive ? (theme === 'cyberpunk' ? 'bg-neon-cyan/10 border-l-2 border-neon-cyan' : 'bg-emerald-50 border-l-2 border-emerald-500') : (theme === 'cyberpunk' ? 'hover:bg-neon-cyan/5' : 'hover:bg-emerald-50/50')}`} 
                                    onClick={() => onToggleTopic(item.id)}
                                 >
                                    <div className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 smooth-ui ${isChecked ? (theme === 'cyberpunk' ? 'bg-neon-cyan border-neon-cyan' : 'bg-emerald-500 border-emerald-500') : (theme === 'cyberpunk' ? 'bg-transparent border-gray-600 group-hover:border-neon-cyan' : 'bg-white border-gray-300 group-hover:border-emerald-400')}`}>
                                      {isChecked && <Check className={`w-3.5 h-3.5 ${theme === 'cyberpunk' ? 'text-black' : 'text-white'}`} />}
                                    </div>
                                    <div className="min-w-0">
                                       <div className={`text-sm smooth-ui ${isChecked ? 'text-gray-500 line-through' : (theme === 'cyberpunk' ? 'text-gray-300' : 'text-gray-700')} ${isActive ? 'font-bold' : ''}`}>{item.topic}</div>
                                       <div className={`text-xs truncate smooth-ui ${theme === 'cyberpunk' ? 'text-gray-600' : 'text-gray-400'}`}>{item.subTopic}</div>
                                    </div>
                                 </div>
                               )
                             })}
                          </div>
                        )}
                     </div>
                   );
                })}
              </div>
           )}
        </div>
      </div>
    </>
  );
};