import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Play, Pause, RotateCcw, Search, Sparkles, BrainCircuit, X, FileText, List, CheckSquare, BookOpen, PenTool, Download, Coffee, AlertCircle, Check, XCircle, Command, Menu, PanelRight, Sun, Moon, Cpu, Globe, Maximize2, GraduationCap, Zap, Timer, ArrowRight, ClipboardList, Save, Award, LogOut } from 'lucide-react';
import Fuse from 'fuse.js';
import { jsPDF } from 'jspdf';
import { SYLLABUS_DATA, BREAK_ACTIVITIES } from '../constants';
import { PomodoroState, SyllabusItem, StudyMode, Theme, MindMapNode as MindMapNodeType, TimerSettings } from '../types';
import { generateStudyMaterial } from '../services/geminiService';

interface CenterPanelProps {
  onSearch: (query: string) => void;
  searchQuery: string;
  pomodoro: PomodoroState;
  onToggleTimer: () => void;
  onResetTimer: () => void;
  isLeftOpen: boolean;
  isRightOpen: boolean;
  toggleLeftPanel: () => void;
  toggleRightPanel: () => void;
  maximizeCenter: () => void;
  theme: Theme;
  toggleTheme: () => void;
  timerSettings: TimerSettings;
  isBreakMode: boolean;
  completedTopics: Set<string>;
  onToggleTopic: (id: string) => void;
  onSwitchMode: (mode: PomodoroState['mode']) => void;
  onTopicFocus: (paper: string, topicId: string) => void;
  soundEnabled: boolean;
}

interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
}

// Exam Evaluation Rules
const EXAM_RULES = {
  long: { duration: 20, maxMarks: 20 },
  short: { duration: 10, maxMarks: 10 }
};

// Skeleton Loader Component
const ContentSkeleton = ({ theme }: { theme: Theme }) => {
  const shimmerClass = theme === 'cyberpunk' 
    ? "animate-pulse bg-neon-cyan/10" 
    : "animate-pulse bg-gray-200";

  return (
    <div className="space-y-4 w-full">
      <div className={`h-6 w-3/4 rounded ${shimmerClass}`}></div>
      <div className={`h-4 w-full rounded ${shimmerClass}`}></div>
      <div className={`h-4 w-5/6 rounded ${shimmerClass}`}></div>
      <div className={`h-4 w-4/6 rounded ${shimmerClass}`}></div>
      <div className="py-4"></div>
      <div className={`h-6 w-1/2 rounded ${shimmerClass}`}></div>
      <div className={`h-32 w-full rounded ${shimmerClass}`}></div>
    </div>
  );
};

// Recursive Mind Map Node - Memoized for Drag Performance
const MindMapNode = React.memo(({ node, theme, isRoot = false }: { node: MindMapNodeType; theme: Theme; isRoot?: boolean }) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const hasChildren = node.children && node.children.length > 0;

  const hoverEffects = theme === 'cyberpunk'
    ? 'hover:shadow-[0_0_20px_rgba(0,243,255,0.6)] hover:border-neon-cyan hover:bg-black/80 hover:scale-105'
    : 'hover:shadow-xl hover:-translate-y-1 hover:border-emerald-400 hover:bg-white';

  const baseBorder = theme === 'cyberpunk' 
    ? (isRoot ? 'border-neon-pink shadow-[0_0_15px_rgba(255,0,60,0.4)]' : 'border-neon-cyan/40 shadow-[0_0_8px_rgba(0,243,255,0.1)]')
    : (isRoot ? 'border-emerald-500 shadow-lg' : 'border-gray-200 shadow-md');

  const cardClass = theme === 'cyberpunk'
    ? `bg-black border text-neon-cyan`
    : `bg-white/90 backdrop-blur border text-gray-800`;

  const labelClass = theme === 'cyberpunk' ? 'text-white font-cyber tracking-wide' : 'text-gray-900 font-bold';
  const detailClass = theme === 'cyberpunk' ? 'text-neon-cyan/70 font-mono text-[10px]' : 'text-gray-500 text-xs';
  
  const connectorColor = theme === 'cyberpunk' ? '#00f3ff' : '#cbd5e1';

  return (
    <div className="flex items-center">
      {/* Node Content */}
      <div 
        className={`relative z-10 p-3 rounded-xl min-w-[180px] max-w-[220px] transition-all duration-300 ease-out cursor-pointer ${cardClass} ${baseBorder} ${hoverEffects}`}
        onClick={(e) => {
           setIsExpanded(!isExpanded);
        }}
      >
        <div className={`text-sm mb-1 leading-tight ${labelClass} ${isRoot && theme === 'cyberpunk' ? 'animate-pulse' : ''}`}>{node.label}</div>
        <div className={`leading-snug ${detailClass}`}>{node.details}</div>
        
        {/* Expand/Collapse Indicator */}
        {hasChildren && (
          <div className={`absolute -right-2 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full flex items-center justify-center text-[10px] transition-transform duration-300 ${isExpanded ? 'rotate-0' : '-rotate-90'} ${theme === 'cyberpunk' ? 'bg-neon-cyan text-black shadow-[0_0_5px_rgba(0,243,255,0.8)]' : 'bg-emerald-500 text-white shadow-sm'}`}>
             {isExpanded ? '-' : '+'}
          </div>
        )}
      </div>

      {/* Children Renderer */}
      {hasChildren && isExpanded && (
        <div className="flex items-center animate-fade-in-up origin-left">
          <div className="w-8 h-px transition-colors duration-300" style={{ backgroundColor: connectorColor }}></div>
          <div className="flex flex-col gap-4 relative">
             {node.children!.length > 1 && (
               <div 
                 className="absolute top-0 bottom-0 -left-px w-px transition-colors duration-300" 
                 style={{ 
                   backgroundColor: connectorColor,
                   top: '50%',
                   transform: 'translateY(-50%)',
                   height: `calc(100% - ${node.children!.length > 0 ? '40px' : '0px'})`
                 }} 
               />
             )}
             
             {node.children!.map((child, index) => (
               <div key={child.id} className="relative flex items-center">
                  <div className="w-4 h-px -ml-4 mr-0 transition-colors duration-300" style={{ backgroundColor: connectorColor }}></div>
                  {node.children!.length > 1 && index === 0 && <div className="absolute -left-4 top-1/2 bottom-0 w-px transition-colors duration-300" style={{ backgroundColor: connectorColor, height: '50%', top: '50%' }}></div>}
                  {node.children!.length > 1 && index === node.children!.length - 1 && <div className="absolute -left-4 top-0 bottom-1/2 w-px transition-colors duration-300" style={{ backgroundColor: connectorColor, height: '50%' }}></div>}
                  {node.children!.length > 1 && index > 0 && index < node.children!.length - 1 && <div className="absolute -left-4 top-0 bottom-0 w-px transition-colors duration-300" style={{ backgroundColor: connectorColor }}></div>}
                  
                  <MindMapNode node={child} theme={theme} />
               </div>
             ))}
          </div>
        </div>
      )}
    </div>
  );
});

export const CenterPanel: React.FC<CenterPanelProps> = ({ 
  onSearch, 
  searchQuery, 
  pomodoro, 
  onToggleTimer, 
  onResetTimer,
  isLeftOpen,
  isRightOpen,
  toggleLeftPanel,
  toggleRightPanel,
  maximizeCenter,
  theme,
  toggleTheme,
  timerSettings,
  isBreakMode,
  completedTopics,
  onToggleTopic,
  onSwitchMode,
  onTopicFocus,
  soundEnabled
}) => {
  const [aiContent, setAiContent] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState<SyllabusItem | null>(null);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const searchInputRef = useRef<HTMLInputElement>(null);
  
  // Local Search State for Debouncing
  const [localSearch, setLocalSearch] = useState(searchQuery);

  const [quizData, setQuizData] = useState<{ questions: QuizQuestion[] } | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [mindMapData, setMindMapData] = useState<MindMapNodeType | null>(null);

  // Audio Refs for Stability
  const flashAudioRef = useRef<HTMLAudioElement | null>(null);
  const loadAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    flashAudioRef.current = new Audio('https://actions.google.com/sounds/v1/alarms/mechanical_clock_ring.ogg');
    loadAudioRef.current = new Audio('https://actions.google.com/sounds/v1/alarms/beep_short.ogg');
    flashAudioRef.current.volume = 0.5;
    loadAudioRef.current.volume = 0.5;
  }, []);

  // Exam Mode: Flash Topic State
  const [flashTopic, setFlashTopic] = useState<SyllabusItem | null>(null);
  const [showAutoSwitchNotification, setShowAutoSwitchNotification] = useState(false);
  
  // Exam Mode: Test & Mistake Logic
  const [examType, setExamType] = useState<'long' | 'short'>('long');
  const [examTopicTimeLeft, setExamTopicTimeLeft] = useState(20 * 60);
  const [mistakeNote, setMistakeNote] = useState("");
  const [examStarted, setExamStarted] = useState(false);
  const [examResult, setExamResult] = useState<{ marks: number; total: number; status: 'completed' } | null>(null);

  // Pan/Drag State for Mind Map
  const mindMapContainerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  // Search Debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      onSearch(localSearch);
    }, 300);
    return () => clearTimeout(timer);
  }, [localSearch, onSearch]);

  // Sync prop changes to local state (for clearing via other methods)
  useEffect(() => {
     if (searchQuery !== localSearch && searchQuery === '') {
        setLocalSearch('');
     }
  }, [searchQuery]);

  const getRandomTopic = () => {
    const uncompleted = SYLLABUS_DATA.filter(item => !completedTopics.has(item.id));
    if (uncompleted.length > 0) {
      return uncompleted[Math.floor(Math.random() * uncompleted.length)];
    }
    return SYLLABUS_DATA[Math.floor(Math.random() * SYLLABUS_DATA.length)];
  };

  const loadNextExamTopic = useCallback(() => {
    const nextTopic = getRandomTopic();
    setSelectedTopic(nextTopic);
    const duration = examType === 'long' ? EXAM_RULES.long.duration : EXAM_RULES.short.duration;
    setExamTopicTimeLeft(duration * 60); 
    setAiContent(null);
    setQuizData(null);
    setMindMapData(null);
    setQuizSubmitted(false);
    setQuizAnswers({});
    setMistakeNote(""); 
    setExamResult(null); 

    if (soundEnabled) {
      loadAudioRef.current?.play().catch(() => {});
    }
  }, [examType, completedTopics, soundEnabled]);

  const handleExamCompletion = useCallback((isTimeUp = false) => {
    if (selectedTopic) {
      onToggleTopic(selectedTopic.id);
    }
    
    const rule = examType === 'long' ? EXAM_RULES.long : EXAM_RULES.short;
    const minScore = Math.ceil(rule.maxMarks * 0.4);
    const score = Math.floor(Math.random() * (rule.maxMarks - minScore + 1)) + minScore;

    setExamResult({
      marks: score,
      total: rule.maxMarks,
      status: 'completed'
    });

    setTimeout(() => {
      if (pomodoro.mode === 'exam') { 
        onSwitchMode('focus');
      }
    }, 5000);
  }, [selectedTopic, examType, onToggleTopic, pomodoro.mode, onSwitchMode]);

  // 1. Reset state when entering/leaving exam mode
  useEffect(() => {
    if (pomodoro.mode !== 'exam') {
      setFlashTopic(null);
      setShowAutoSwitchNotification(false);
      setExamStarted(false);
      setExamResult(null);
    }
  }, [pomodoro.mode]);

  // 2. Flash Topic Interval (25m) - Independent of timer state
  useEffect(() => {
    if (pomodoro.mode !== 'exam' || !examStarted || examResult) return;

    const flashInterval = setInterval(() => {
      const randomTopic = SYLLABUS_DATA[Math.floor(Math.random() * SYLLABUS_DATA.length)];
      setFlashTopic(randomTopic);
      if (soundEnabled) {
        flashAudioRef.current?.play().catch(() => {});
      }
    }, 25 * 60 * 1000);

    return () => clearInterval(flashInterval);
  }, [pomodoro.mode, examStarted, examResult, soundEnabled]);

  // 3. Countdown Timer (1s) & Auto-Advance Logic
  useEffect(() => {
    if (pomodoro.mode !== 'exam' || !examStarted || examResult) return;

    if (examTopicTimeLeft <= 0) {
       // Time is up: Auto-advance to next topic
       setShowAutoSwitchNotification(true);
       const hideNoteTimer = setTimeout(() => setShowAutoSwitchNotification(false), 4000);
       
       loadNextExamTopic();
       
       return () => clearTimeout(hideNoteTimer);
    }

    const timer = setInterval(() => {
      setExamTopicTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [pomodoro.mode, examStarted, examResult, examTopicTimeLeft, loadNextExamTopic]);

  const handleStartExam = () => {
    setExamStarted(true);
    loadNextExamTopic();
  };

  useEffect(() => {
    if (pomodoro.mode === 'exam') {
      setAiContent(null);
      setQuizData(null);
      setMindMapData(null);
      setQuizSubmitted(false);
      setQuizAnswers({});
      setSelectedTopic(null);
      setExamStarted(false);
      setExamResult(null);
    }
  }, [pomodoro.mode]);

  const fuse = useMemo(() => new Fuse(SYLLABUS_DATA, {
      keys: [{ name: 'topic', weight: 0.5 }, { name: 'subTopic', weight: 0.3 }, { name: 'block', weight: 0.1 }, { name: 'paper', weight: 0.1 }],
      threshold: 0.3, ignoreLocation: true
  }), []);

  const searchResults = useMemo(() => {
    if (!searchQuery) return [];
    return fuse.search(searchQuery, { limit: 8 }).map(result => result.item);
  }, [searchQuery, fuse]);

  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' || (e.ctrlKey && e.key === 'k') || (e.metaKey && e.key === 'k')) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === 'Escape') {
        if (flashTopic) {
           setFlashTopic(null);
        } else if (aiContent || selectedTopic) {
           if (pomodoro.mode !== 'exam') {
             setAiContent(null); setQuizData(null); setMindMapData(null); setSelectedTopic(null); setQuizSubmitted(false); setQuizAnswers({});
           }
        } else if (searchQuery) setLocalSearch('');
        else searchInputRef.current?.blur();
      }
      if (e.altKey && e.code === 'KeyP') onToggleTimer();
      if (e.altKey && e.code === 'KeyR') onResetTimer();
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [aiContent, selectedTopic, searchQuery, onSearch, onToggleTimer, onResetTimer, flashTopic, pomodoro.mode]);

  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (searchResults.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex(prev => (prev + 1) % searchResults.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex(prev => (prev - 1 + searchResults.length) % searchResults.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      handleSelectResult(searchResults[highlightedIndex]);
    }
  };

  const handleSelectResult = async (item: SyllabusItem) => {
    setSelectedTopic(item);
    setLocalSearch(''); // Clear input
    
    // Sync other panels
    onTopicFocus(item.paper, item.id);

    if (pomodoro.mode === 'exam') {
       const duration = examType === 'long' ? EXAM_RULES.long.duration : EXAM_RULES.short.duration;
       setExamTopicTimeLeft(duration * 60);
       setExamStarted(true);
       setMistakeNote("");
       setExamResult(null);
    } else {
       await generateContent(item, 'master_note');
    }
  };

  const generateContent = async (item: SyllabusItem, mode: StudyMode) => {
    setIsGenerating(true);
    setAiContent(null);
    setQuizData(null);
    setMindMapData(null);
    setQuizSubmitted(false);
    setQuizAnswers({});
    
    setTimeout(() => document.getElementById('ai-content-area')?.scrollIntoView({ behavior: 'smooth' }), 100);
    
    const content = await generateStudyMaterial(item, mode);
    
    if (mode === 'quiz') {
      try {
        setQuizData(JSON.parse(content));
        setAiContent(null);
      } catch (e) { setAiContent("Error loading quiz."); }
    } else if (mode === 'mind_map') {
      try {
        setMindMapData(JSON.parse(content));
        setAiContent(null);
      } catch (e) { setAiContent("Error generating Mind Map structure."); }
    } else {
      setAiContent(content);
    }
    
    setIsGenerating(false);
  };

  const downloadPDF = () => {
    if (!selectedTopic) return;
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20; 
    const contentWidth = pageWidth - (margin * 2);
    // Standardized line height for readability but kept tighter than default
    const lineHeight = 5.5; 
    let yPos = margin;

    // Header Drawing Function
    const drawHeader = () => {
        doc.setFont("times", "normal");
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text("UPSC Focus & Tracker | Official Study Draft", margin, 10);
        doc.setDrawColor(200, 200, 200);
        doc.line(margin, 12, pageWidth - margin, 12);
        doc.setTextColor(0, 0, 0);
    };

    // Helper to add page if needed
    const checkAndAddPage = (heightNeeded: number) => {
        if (yPos + heightNeeded > pageHeight - margin) {
            doc.addPage();
            yPos = margin + 10; 
            drawHeader();
            return true; // indicated page added
        }
        return false;
    };

    drawHeader();
    yPos += 10;
    
    // Title Section
    doc.setFont("times", "bold");
    doc.setFontSize(16);
    const titleLines = doc.splitTextToSize(selectedTopic.topic.toUpperCase(), contentWidth as any);
    doc.text(titleLines, pageWidth / 2, yPos, { align: "center" });
    yPos += titleLines.length * 7; 

    // Subtitle Section
    doc.setFont("times", "italic");
    doc.setFontSize(11);
    doc.setTextColor(80, 80, 80);
    doc.text(`${selectedTopic.paper}  •  ${selectedTopic.block}`, pageWidth / 2, yPos, { align: "center" });
    doc.setTextColor(0, 0, 0);
    yPos += 10;

    // Content Rendering
    doc.setFont("times", "normal");
    doc.setFontSize(11); 

    if (quizData) {
        quizData.questions.forEach((q, i) => {
            // Calculate total height required for this question block (Question + Options)
            // This prevents a question from being split from its options.
            const qNum = `Q${i + 1}.`;
            const fullQ = `${qNum} ${q.question}`;
            const qLines = doc.splitTextToSize(fullQ, contentWidth as any);
            let blockHeight = qLines.length * lineHeight;

            // Calculate options height
            const optionLinesArr: any[] = [];
            q.options.forEach((opt, idx) => {
                const optText = `${String.fromCharCode(65 + idx)}. ${opt}`;
                const optLines = doc.splitTextToSize(optText, (contentWidth - 10) as any);
                blockHeight += optLines.length * lineHeight + 1;
                optionLinesArr.push(optLines);
            });

            blockHeight += 4; // Spacing

            // If the whole question block + options fits, great. If not, page break.
            checkAndAddPage(blockHeight);

            // Render Question
            doc.setFont("times", "bold");
            doc.text(qLines, margin, yPos);
            yPos += qLines.length * lineHeight + 2;

            // Render Options
            doc.setFont("times", "normal");
            optionLinesArr.forEach((lines) => {
                doc.text(lines, margin + 5, yPos);
                yPos += lines.length * lineHeight + 1;
            });
            
            yPos += 2;
            
            // Explanation Block
            const expLabel = "Explanation: ";
            const expText = q.explanation;
            const expLines = doc.splitTextToSize(expLabel + expText, (contentWidth - 10) as any);
            const expHeight = expLines.length * lineHeight + 6; // + padding
            
            // Allow explanation to break page if needed, but try to keep it together
            checkAndAddPage(expHeight);
            
            doc.setDrawColor(240, 240, 240);
            doc.setFillColor(250, 250, 250);
            doc.rect(margin, yPos - 1, contentWidth, expHeight - 4, 'F');
            
            doc.setTextColor(50, 50, 50);
            doc.setFont("times", "italic");
            doc.text(expLines, margin + 5, yPos + 3);
            
            doc.setFont("times", "normal");
            doc.setTextColor(0, 0, 0);
            
            yPos += expHeight + 4;
        });
    } else if (aiContent) {
        const cleanText = aiContent
            .replace(/\*\*/g, '') // remove bold markers
            .replace(/##/g, '')   // remove header markers
            .replace(/###/g, '')
            .replace(/__/g, '');  // remove italic markers

        const paragraphs = cleanText.split('\n');

        paragraphs.forEach(para => {
            const p = para.trim();
            if (!p) {
                yPos += lineHeight * 0.7; 
                return;
            }

            const isBullet = p.startsWith('* ') || p.startsWith('- ') || p.startsWith('• ');
            const isNumbered = /^\d+\.\s/.test(p);
            
            let indent = 0;
            let alignMode: "justify" | "left" = "justify";
            let textToPrint = p;

            if (isBullet) {
                indent = 8;
                alignMode = "left"; 
                textToPrint = '•  ' + p.substring(1).trim();
            } else if (isNumbered) {
                indent = 8;
                alignMode = "left";
            } else {
                alignMode = "justify";
            }

            const paraWidth = contentWidth - indent;
            const lines = doc.splitTextToSize(textToPrint, paraWidth as any);
            const height = lines.length * lineHeight;

            checkAndAddPage(height);

            doc.text(lines, margin + indent, yPos, {
                maxWidth: paraWidth,
                align: alignMode
            });

            yPos += height + 2; 
        });
    } else {
        doc.text("No content available to download.", margin, yPos);
    }

    // Page Numbers
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(9);
        doc.setTextColor(150, 150, 150);
        doc.text(`Page ${i} of ${pageCount}`, pageWidth - margin, pageHeight - 10, { align: "right" });
    }

    // Filename: EXACT topic name
    doc.save(`${selectedTopic.topic}.pdf`);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const getRingColor = () => {
    if (theme === 'cyberpunk') return pomodoro.mode === 'shortBreak' || pomodoro.mode === 'longBreak' ? '#0066ff' : pomodoro.mode === 'infinite' ? '#ff003c' : '#00f3ff';
    return pomodoro.mode === 'shortBreak' ? '#6366f1' : pomodoro.mode === 'longBreak' ? '#3b82f6' : pomodoro.mode === 'infinite' ? '#a855f7' : '#10b981';
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!mindMapContainerRef.current) return;
    setIsDragging(true);
    setStartX(e.pageX - mindMapContainerRef.current.offsetLeft);
    setScrollLeft(mindMapContainerRef.current.scrollLeft);
  };
  const handleMouseLeave = () => setIsDragging(false);
  const handleMouseUp = () => setIsDragging(false);
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !mindMapContainerRef.current) return;
    e.preventDefault();
    const x = e.pageX - mindMapContainerRef.current.offsetLeft;
    const walk = (x - startX) * 1.5; 
    mindMapContainerRef.current.scrollLeft = scrollLeft - walk;
  };

  const totalTime = useMemo(() => {
    switch (pomodoro.mode) {
      case 'shortBreak': return timerSettings.shortBreakDuration * 60;
      case 'longBreak': return timerSettings.longBreakDuration * 60;
      case 'focus': return timerSettings.focusDuration * 60;
      case 'infinite': return 0;
      case 'exam': return 0;
      default: return timerSettings.focusDuration * 60;
    }
  }, [pomodoro.mode, timerSettings]);

  const progress = useMemo(() => {
    if (pomodoro.mode === 'infinite') return 1;
    if (pomodoro.mode === 'exam') return 0;
    if (totalTime === 0) return 0;
    return Math.min(1, Math.max(0, pomodoro.timeLeft / totalTime));
  }, [pomodoro.timeLeft, totalTime, pomodoro.mode]);
  
  const radius = 120;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  const bgClass = theme === 'cyberpunk' ? (isBreakMode ? '' : 'bg-cyber-grid bg-fixed') : '';
  const textPrimary = theme === 'cyberpunk' ? 'text-neon-cyan' : 'text-gray-900';
  const textSecondary = theme === 'cyberpunk' ? 'text-neon-cyan/60' : 'text-gray-500';
  const cardBg = theme === 'cyberpunk' ? 'bg-black/40 backdrop-blur-md border border-neon-cyan/20 box-glow' : 'bg-white/80 backdrop-blur-md shadow-xl border border-white/50';
  const buttonPrimary = theme === 'cyberpunk' ? 'bg-neon-cyan/10 text-neon-cyan border border-neon-cyan hover:bg-neon-cyan/20 hover:shadow-[0_0_15px_rgba(0,243,255,0.4)]' : 'bg-slate-900 text-white hover:bg-slate-800 shadow-lg hover:shadow-xl';
  const inputClass = theme === 'cyberpunk' ? 'bg-black/50 border-neon-cyan/30 text-neon-cyan placeholder-neon-cyan/30 focus:border-neon-cyan focus:shadow-[0_0_10px_rgba(0,243,255,0.2)]' : 'bg-white/90 border-gray-200 text-gray-900 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 shadow-sm';

  return (
    <div className={`flex-1 h-full overflow-hidden flex flex-col relative smooth-ui ${bgClass}`}>
      
      {/* Exam Result Overlay */}
      {examResult && (
        <div className="fixed inset-0 z-[110] bg-black/90 backdrop-blur-xl flex flex-col items-center justify-center p-4 animate-fade-in-up">
           <div className={`relative max-w-lg w-full p-8 rounded-2xl border-2 text-center overflow-hidden ${theme === 'cyberpunk' ? 'bg-black border-neon-cyan shadow-[0_0_50px_rgba(0,243,255,0.3)]' : 'bg-white border-emerald-500 shadow-2xl'}`}>
               <div className={`absolute top-0 left-0 w-full h-1.5 ${theme === 'cyberpunk' ? 'bg-neon-cyan' : 'bg-emerald-500'}`}></div>
               <div className="mb-6 flex justify-center">
                  <div className={`p-4 rounded-full ${theme === 'cyberpunk' ? 'bg-neon-cyan/20 text-neon-cyan' : 'bg-emerald-100 text-emerald-600'}`}>
                     <Award className="w-12 h-12" />
                  </div>
               </div>
               <h2 className={`text-3xl font-bold mb-2 ${theme === 'cyberpunk' ? 'text-white' : 'text-gray-900'}`}>Exam Completed!</h2>
               <div className={`text-lg mb-6 font-mono font-bold ${theme === 'cyberpunk' ? 'text-neon-cyan' : 'text-emerald-600'}`}>
                  Status: <span className="uppercase">{examResult.status}</span>
               </div>
               <div className={`py-6 mb-8 rounded-xl border ${theme === 'cyberpunk' ? 'bg-gray-900 border-gray-800' : 'bg-gray-50 border-gray-100'}`}>
                  <div className={`text-sm uppercase tracking-widest mb-1 ${theme === 'cyberpunk' ? 'text-gray-500' : 'text-gray-400'}`}>Marks Obtained</div>
                  <div className={`text-5xl font-bold font-mono ${theme === 'cyberpunk' ? 'text-white' : 'text-gray-900'}`}>
                     {examResult.marks} <span className="text-2xl text-gray-500">/ {examResult.total}</span>
                  </div>
               </div>
               <div className="flex flex-col gap-3">
                  <p className={`text-xs mb-2 animate-pulse ${theme === 'cyberpunk' ? 'text-gray-400' : 'text-gray-500'}`}>Auto-switching to Normal Mode in 5s...</p>
                  <div className="flex flex-col sm:flex-row gap-3">
                     <button onClick={() => onSwitchMode('focus')} className={`flex-1 py-3 rounded-lg font-bold flex items-center justify-center gap-2 ${buttonPrimary}`}>
                        <LogOut className="w-4 h-4" /> Switch to Normal Mode
                     </button>
                     <button onClick={() => onSwitchMode('shortBreak')} className={`flex-1 py-3 rounded-lg font-bold flex items-center justify-center gap-2 ${theme === 'cyberpunk' ? 'bg-gray-800 text-white hover:bg-gray-700' : 'bg-gray-100 text-gray-800 hover:bg-gray-200'}`}>
                        <Coffee className="w-4 h-4" /> Take breaks as per user friendly
                     </button>
                  </div>
               </div>
           </div>
        </div>
      )}

      {/* Auto Switch Notification */}
      {showAutoSwitchNotification && !examResult && (
        <div className={`absolute top-20 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-full shadow-2xl animate-fade-in-up border backdrop-blur-md flex items-center gap-3 ${theme === 'cyberpunk' ? 'bg-black/80 border-neon-cyan text-neon-cyan' : 'bg-indigo-600 text-white border-indigo-500'}`}>
           <Timer className="w-5 h-5 animate-pulse" />
           <span className="font-bold tracking-wide">Time's up! Next topic loaded.</span>
        </div>
      )}

      {/* Flash Topic Overlay */}
      {flashTopic && !examResult && (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in-up">
           <div className={`w-full max-w-2xl p-8 rounded-2xl border-2 shadow-2xl relative ${theme === 'cyberpunk' ? 'bg-black border-neon-pink shadow-[0_0_50px_rgba(255,0,60,0.3)]' : 'bg-white border-indigo-600 shadow-2xl'}`}>
              <div className={`absolute -top-6 left-1/2 -translate-x-1/2 px-6 py-2 rounded-full font-bold uppercase tracking-widest border ${theme === 'cyberpunk' ? 'bg-black text-neon-pink border-neon-pink animate-pulse' : 'bg-indigo-600 text-white border-indigo-600'}`}>
                Rapid Fire Recall
              </div>
              <div className="text-center mt-6 space-y-6">
                 <h2 className={`text-3xl font-bold leading-tight ${theme === 'cyberpunk' ? 'text-white' : 'text-gray-900'}`}>{flashTopic.topic}</h2>
                 <div className={`text-lg font-mono ${theme === 'cyberpunk' ? 'text-neon-pink' : 'text-indigo-600'}`}>{flashTopic.subTopic}</div>
                 <div className={`p-6 rounded-xl text-left ${theme === 'cyberpunk' ? 'bg-gray-900 border border-gray-800' : 'bg-gray-50 border border-gray-100'}`}>
                    <p className={`text-sm mb-2 font-bold uppercase ${theme === 'cyberpunk' ? 'text-gray-500' : 'text-gray-400'}`}>Challenge:</p>
                    <p className={`text-lg italic ${theme === 'cyberpunk' ? 'text-gray-300' : 'text-gray-700'}`}>
                       "Quickly list 3 key facts, constitutional articles, or associated data points for this topic in your mind."
                    </p>
                 </div>
                 <button 
                   onClick={() => setFlashTopic(null)}
                   className={`w-full py-4 rounded-xl font-bold text-lg uppercase tracking-wider transition-all duration-300 ${theme === 'cyberpunk' ? 'bg-neon-pink/10 text-neon-pink border border-neon-pink hover:bg-neon-pink hover:text-black' : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg'}`}
                 >
                   I Have Recalled It
                 </button>
              </div>
           </div>
        </div>
      )}

      <header className={`px-4 py-3 flex items-center justify-between gap-4 sticky top-0 z-50 backdrop-blur-md smooth-ui ${theme === 'cyberpunk' ? 'bg-black/80 border-b border-neon-cyan/20' : 'bg-white/60 border-b border-white/20'}`}>
        <div className="flex items-center gap-3 w-full max-w-2xl">
           {!isLeftOpen && <button onClick={toggleLeftPanel} className={`p-2 rounded-lg smooth-ui ${theme === 'cyberpunk' ? 'text-neon-cyan hover:bg-neon-cyan/10' : 'text-gray-600 hover:bg-gray-100'}`}><Menu className="w-5 h-5" /></button>}
           <div className="relative w-full group">
             <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none"><Search className={`w-4 h-4 smooth-ui ${theme === 'cyberpunk' ? 'text-neon-cyan/50' : 'text-gray-400'}`} /></div>
             <input ref={searchInputRef} type="text" value={localSearch} onChange={(e) => setLocalSearch(e.target.value)} onKeyDown={handleSearchKeyDown} placeholder={`Search topics... ${theme === 'cyberpunk' ? '[Ctrl+K]' : '(Press /)'}`} className={`w-full pl-10 pr-10 py-2.5 rounded-xl border outline-none smooth-ui font-mono text-sm ${inputClass}`} />
             {localSearch && (
               <button
                 onClick={() => {
                   setLocalSearch('');
                   setHighlightedIndex(0);
                   searchInputRef.current?.focus();
                 }}
                 className={`absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full smooth-ui ${theme === 'cyberpunk' ? 'text-neon-cyan/50 hover:text-neon-cyan hover:bg-neon-cyan/10' : 'text-gray-400 hover:text-gray-600 hover:text-gray-600 hover:bg-gray-100'}`}
               >
                 <X className="w-4 h-4" />
               </button>
             )}
             {localSearch && (
               <div className={`absolute top-full left-0 right-0 mt-2 rounded-xl overflow-hidden shadow-2xl z-[60] animate-fade-in-up origin-top ${theme === 'cyberpunk' ? 'bg-black border border-neon-cyan/30' : 'bg-white border border-gray-100'}`}>
                 {searchResults.length > 0 ? (
                   <ul>
                     {searchResults.map((item, index) => (
                       <li key={item.id} onClick={() => handleSelectResult(item)} className={`px-4 py-3 cursor-pointer border-b last:border-0 smooth-ui flex items-center justify-between ${theme === 'cyberpunk' ? 'border-neon-cyan/10' : 'border-gray-50'} ${index === highlightedIndex ? (theme === 'cyberpunk' ? 'bg-neon-cyan/10 text-neon-cyan' : 'bg-emerald-50 text-emerald-900') : (theme === 'cyberpunk' ? 'text-gray-400 hover:bg-neon-cyan/5' : 'text-gray-600 hover:bg-gray-50')}`}>
                         <div><div className="font-semibold text-sm">{item.topic}</div><div className={`text-xs mt-0.5 ${theme === 'cyberpunk' ? 'text-gray-500' : 'text-gray-400'}`}>{item.paper} • {item.block}</div></div>
                         {index === highlightedIndex && <Command className="w-3 h-3 opacity-50" />}
                       </li>
                     ))}
                   </ul>
                 ) : (<div className={`p-4 text-center text-sm ${theme === 'cyberpunk' ? 'text-gray-500' : 'text-gray-400'}`}>No matches found.</div>)}
               </div>
             )}
           </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
           {(isLeftOpen || isRightOpen) && <button onClick={maximizeCenter} className={`p-2 rounded-lg smooth-ui ${theme === 'cyberpunk' ? 'text-neon-cyan hover:bg-neon-cyan/10' : 'text-gray-600 hover:bg-gray-100'}`} title="Focus View"><Maximize2 className="w-5 h-5" /></button>}
           <button onClick={toggleTheme} className={`p-2 rounded-full smooth-ui border ${theme === 'cyberpunk' ? 'bg-black border-neon-cyan/50 text-neon-cyan shadow-[0_0_10px_rgba(0,243,255,0.3)] hover:scale-105' : 'bg-white border-gray-200 text-amber-500 hover:bg-gray-50 hover:scale-105'}`} title="Switch Theme">{theme === 'cyberpunk' ? <Cpu className="w-5 h-5 animate-pulse" /> : <Sun className="w-5 h-5" />}</button>
           {!isRightOpen && <button onClick={toggleRightPanel} className={`p-2 rounded-lg smooth-ui ${theme === 'cyberpunk' ? 'text-neon-cyan hover:bg-neon-cyan/10' : 'text-gray-600 hover:bg-gray-100'}`}><PanelRight className="w-5 h-5" /></button>}
        </div>
      </header>

      <div className={`flex-1 overflow-y-auto p-4 lg:p-8 space-y-8 relative z-10 ${theme === 'cyberpunk' ? 'cyber-scrollbar' : 'custom-scrollbar'}`}>
        {/* Render Timer ONLY if NOT in exam mode */}
        {pomodoro.mode !== 'exam' ? (
          <div className="flex justify-center py-4 shrink-0 h-full max-h-[50dvh] sm:max-h-none items-center">
            <div className="relative group w-[min(75vw,45vh,300px)] h-[min(75vw,45vh,300px)] sm:w-80 sm:h-80 lg:w-96 lg:h-96 flex items-center justify-center transition-all duration-500">
              {theme === 'cyberpunk' && pomodoro.isActive && <div className="absolute inset-0 rounded-full border border-neon-cyan opacity-20 animate-ping-slow"></div>}
              
              <svg 
                className="w-full h-full transform -rotate-90 filter drop-shadow-xl transition-all duration-500"
                viewBox="0 0 300 300" 
              >
                <circle cx="150" cy="150" r={radius} className={theme === 'cyberpunk' ? 'stroke-gray-800' : 'stroke-gray-200/50'} strokeWidth="12" fill="none" />
                <circle 
                  cx="150" 
                  cy="150" 
                  r={radius} 
                  stroke={getRingColor()} 
                  strokeWidth="12" 
                  fill="none" 
                  strokeDasharray={circumference} 
                  strokeDashoffset={dashOffset} 
                  strokeLinecap="round" 
                  className={`transition-all duration-1000 ease-linear ${pomodoro.mode === 'infinite' && pomodoro.isActive ? 'animate-pulse' : ''}`} 
                />
              </svg>

              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center w-full px-4 flex flex-col items-center justify-center">
                <div className={`text-4xl sm:text-6xl lg:text-7xl font-bold font-mono tracking-tighter smooth-ui leading-none ${textPrimary} ${theme === 'cyberpunk' ? 'text-glow' : ''}`}>
                  {pomodoro.mode === 'infinite' ? formatTime(pomodoro.timeLeft) : formatTime(pomodoro.timeLeft)}
                </div>
                {pomodoro.mode !== 'infinite' && (
                  <div className={`mt-2 text-xs sm:text-sm font-semibold uppercase tracking-widest smooth-ui ${theme === 'cyberpunk' ? 'text-neon-cyan/70' : 'text-gray-500'}`}>
                    Cycle {pomodoro.cyclesCompleted % 4 + 1}/4
                  </div>
                )}
                <div className={`mt-3 sm:mt-6 flex items-center justify-center gap-3 sm:gap-6`}>
                  <button onClick={onToggleTimer} className={`p-2.5 sm:p-4 rounded-full smooth-ui transform hover:scale-110 active:scale-95 group/btn ${theme === 'cyberpunk' ? 'bg-black border border-neon-cyan/50 text-neon-cyan shadow-[0_0_15px_rgba(0,243,255,0.2)] hover:bg-neon-cyan hover:text-black' : 'bg-emerald-100 text-emerald-600 hover:bg-emerald-200'}`}>{pomodoro.isActive ? <Pause className="w-5 h-5 sm:w-8 sm:h-8 fill-current" /> : <Play className="w-5 h-5 sm:w-8 sm:h-8 fill-current ml-1" />}</button>
                  <button onClick={onResetTimer} className={`p-2.5 sm:p-4 rounded-full smooth-ui transform hover:scale-110 active:scale-95 ${theme === 'cyberpunk' ? 'bg-black border border-neon-pink/50 text-neon-pink shadow-[0_0_15px_rgba(255,0,60,0.2)] hover:bg-neon-pink hover:text-black' : 'bg-white text-gray-400 hover:text-gray-600 shadow-md'}`}><RotateCcw className="w-5 h-5 sm:w-8 sm:h-8" /></button>
                </div>
                <div className={`mt-2 sm:mt-4 text-[9px] sm:text-xs uppercase tracking-widest font-semibold smooth-ui ${theme === 'cyberpunk' ? 'text-neon-cyan/50' : 'text-gray-400'}`}>
                  {pomodoro.isActive ? (pomodoro.mode === 'infinite' ? 'Infinite Flow' : 'Session Active') : (pomodoro.mode === 'infinite' ? 'Infinite Mode' : 'Ready to Focus')}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-4 shrink-0 animate-fade-in-up">
             {!examStarted ? (
               <div className="text-center">
                  <div className={`p-6 rounded-full mb-4 mx-auto w-fit smooth-ui ${theme === 'cyberpunk' ? 'bg-neon-cyan/10 text-neon-cyan border border-neon-cyan box-glow' : 'bg-indigo-50 text-indigo-600 shadow-sm'}`}>
                      <GraduationCap className="w-12 h-12" />
                  </div>
                  <h2 className={`text-2xl font-bold mb-2 smooth-ui ${theme === 'cyberpunk' ? 'text-white' : 'text-gray-800'}`}>Exam Mode Dashboard</h2>
                  <p className={`text-center max-w-md mb-6 smooth-ui ${theme === 'cyberpunk' ? 'text-gray-400' : 'text-gray-500'}`}>
                    Simulate real exam pressure.
                    <br/>
                    <span className="text-xs opacity-70 mt-2 block font-mono">
                      • Topics auto-switch every 20m<br/>
                      • Rapid fire recall every 25m<br/>
                      • Log mistakes before moving on
                    </span>
                  </p>
                  
                  <div className="flex justify-center gap-4 mb-6">
                     <button onClick={() => setExamType('long')} className={`px-4 py-2 rounded-lg text-sm font-bold border transition-all ${examType === 'long' ? (theme === 'cyberpunk' ? 'bg-neon-cyan text-black border-neon-cyan' : 'bg-indigo-600 text-white border-indigo-600') : 'border-gray-500 text-gray-500'}`}>Long Exam (20m)</button>
                     <button onClick={() => setExamType('short')} className={`px-4 py-2 rounded-lg text-sm font-bold border transition-all ${examType === 'short' ? (theme === 'cyberpunk' ? 'bg-neon-cyan text-black border-neon-cyan' : 'bg-indigo-600 text-white border-indigo-600') : 'border-gray-500 text-gray-500'}`}>Short Exam (10m)</button>
                  </div>

                  <button 
                    onClick={handleStartExam}
                    className={`px-8 py-3 rounded-xl font-bold uppercase tracking-wider transition-all duration-300 ${theme === 'cyberpunk' ? 'bg-neon-cyan text-black hover:bg-white shadow-[0_0_20px_rgba(0,243,255,0.4)]' : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-xl'}`}
                  >
                    Start Demo Test
                  </button>
               </div>
             ) : (
               <div className={`w-full max-w-3xl p-6 rounded-2xl border backdrop-blur-md smooth-ui ${theme === 'cyberpunk' ? 'bg-black/60 border-neon-cyan/30' : 'bg-white/80 border-indigo-100 shadow-xl'}`}>
                  <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100/10">
                    <div className="flex items-center gap-3">
                       <div className={`p-2 rounded-lg ${theme === 'cyberpunk' ? 'bg-red-500/20 text-red-500 animate-pulse' : 'bg-red-100 text-red-600'}`}>
                          <Timer className="w-5 h-5" />
                       </div>
                       <div>
                          <div className={`text-xs font-bold uppercase ${theme === 'cyberpunk' ? 'text-gray-400' : 'text-gray-500'}`}>Time Remaining</div>
                          <div className={`text-2xl font-mono font-bold ${theme === 'cyberpunk' ? 'text-red-500' : 'text-red-600'}`}>{formatTime(examTopicTimeLeft)}</div>
                       </div>
                    </div>
                    <div className="text-right">
                       <div className={`font-bold ${theme === 'cyberpunk' ? 'text-white' : 'text-gray-900'}`}>Test in Progress</div>
                    </div>
                  </div>

                  <div className="mb-8 text-center">
                    <div className={`inline-block px-3 py-1 rounded-full text-xs font-mono mb-2 ${theme === 'cyberpunk' ? 'bg-neon-cyan/10 text-neon-cyan' : 'bg-indigo-50 text-indigo-600'}`}>
                      {selectedTopic?.paper} • {selectedTopic?.block}
                    </div>
                    <h2 className={`text-3xl font-bold leading-tight mb-2 ${theme === 'cyberpunk' ? 'text-white' : 'text-gray-900'}`}>{selectedTopic?.topic || "Loading Topic..."}</h2>
                    <p className={`text-sm ${theme === 'cyberpunk' ? 'text-gray-400' : 'text-gray-500'}`}>{selectedTopic?.subTopic}</p>
                  </div>

                  <div className="mb-6">
                    <div className="flex items-center gap-2 mb-2">
                       <ClipboardList className={`w-4 h-4 ${theme === 'cyberpunk' ? 'text-neon-pink' : 'text-gray-600'}`} />
                       <span className={`text-sm font-bold uppercase ${theme === 'cyberpunk' ? 'text-gray-300' : 'text-gray-700'}`}>Mistake Analysis / Quick Notes</span>
                    </div>
                    <textarea 
                      value={mistakeNote}
                      onChange={(e) => setMistakeNote(e.target.value)}
                      placeholder="Log what you missed or need to revise..."
                      className={`w-full h-24 rounded-lg p-3 text-sm focus:outline-none resize-none smooth-ui ${theme === 'cyberpunk' ? 'bg-gray-900 border border-gray-700 text-gray-300 focus:border-neon-pink/50' : 'bg-gray-50 border border-gray-200 text-gray-800 focus:border-indigo-300'}`}
                    />
                  </div>

                  <div className="flex items-center gap-4">
                     <button 
                       onClick={() => handleExamCompletion(false)}
                       className={`flex-1 py-3 px-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all duration-200 ${theme === 'cyberpunk' ? 'bg-neon-cyan text-black hover:bg-white' : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-md'}`}
                     >
                       <CheckSquare className="w-5 h-5" />
                       Submit & Finish Topic
                     </button>
                     <button 
                        onClick={loadNextExamTopic}
                        className={`py-3 px-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all duration-200 ${theme === 'cyberpunk' ? 'bg-gray-800 text-gray-400 hover:text-white border border-gray-700' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}
                     >
                        Skip
                        <ArrowRight className="w-5 h-5" />
                     </button>
                  </div>

                  {/* Manual Controls for Exam In-Progress */}
                  <div className={`mt-6 pt-6 border-t flex flex-col sm:flex-row gap-3 justify-center ${theme === 'cyberpunk' ? 'border-gray-800' : 'border-gray-100'}`}>
                     <button onClick={() => onSwitchMode('focus')} className={`flex-1 px-4 py-3 rounded-xl text-sm font-bold border transition-all flex items-center justify-center gap-2 ${theme === 'cyberpunk' ? 'bg-black border-neon-cyan text-neon-cyan hover:bg-neon-cyan hover:text-black' : 'bg-white border-indigo-200 text-indigo-600 hover:bg-indigo-50 shadow-sm'}`}>
                        <LogOut className="w-4 h-4" />
                        Switch to Normal Mode
                     </button>
                     <button onClick={() => onSwitchMode('shortBreak')} className={`flex-1 px-4 py-3 rounded-xl text-sm font-bold border transition-all flex items-center justify-center gap-2 ${theme === 'cyberpunk' ? 'bg-black border-gray-600 text-gray-400 hover:border-white hover:text-white' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50 shadow-sm'}`}>
                        <Coffee className="w-4 h-4" />
                        Take breaks as per user friendly
                     </button>
                  </div>
               </div>
             )}
          </div>
        )}

        {(pomodoro.mode === 'shortBreak' || pomodoro.mode === 'longBreak') && (
           <div className={`max-w-xl mx-auto rounded-xl p-6 border animate-fade-in-up flex items-start gap-4 smooth-ui ${theme === 'cyberpunk' ? 'bg-neon-cyan/5 border-neon-cyan/30' : 'bg-white/80 border-indigo-100 shadow-lg'}`}>
              <div className="p-3 bg-white rounded-lg shadow-sm shrink-0 text-2xl">{BREAK_ACTIVITIES[0].icon}</div>
              <div><h3 className={`font-bold mb-1 smooth-ui ${theme === 'cyberpunk' ? 'text-neon-cyan' : 'text-indigo-900'}`}>Break Suggestion</h3><p className={`text-sm smooth-ui ${theme === 'cyberpunk' ? 'text-gray-300' : 'text-indigo-700'}`}>{BREAK_ACTIVITIES[0].text}</p></div>
           </div>
        )}

        {selectedTopic && pomodoro.mode !== 'exam' && (
          <div className="animate-slide-up pb-10" id="ai-content-area">
             <div className={`rounded-2xl overflow-hidden smooth-ui ${cardBg}`}>
                <div className={`p-6 border-b smooth-ui ${theme === 'cyberpunk' ? 'border-neon-cyan/20 bg-black/50' : 'border-gray-100 bg-gray-50/50'}`}>
                   <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                     <div>
                       <div className={`flex items-center gap-2 text-xs font-bold uppercase tracking-widest mb-2 smooth-ui ${theme === 'cyberpunk' ? 'text-neon-pink' : 'text-emerald-600'}`}><Sparkles className="w-3 h-3" /> AI Study Assistant</div>
                       <h2 className={`text-2xl font-bold leading-tight smooth-ui ${theme === 'cyberpunk' ? 'text-white' : 'text-slate-900'}`}>{selectedTopic.topic}</h2>
                       <p className={`text-sm mt-1 smooth-ui ${textSecondary}`}>{selectedTopic.paper} • {selectedTopic.block}</p>
                     </div>
                     <button onClick={() => setSelectedTopic(null)} className={`p-2 rounded-lg smooth-ui ${theme === 'cyberpunk' ? 'hover:bg-neon-pink/20 text-neon-pink' : 'hover:bg-gray-200 text-gray-500'}`}><X className="w-5 h-5" /></button>
                   </div>
                   <div className="mt-6 flex flex-wrap gap-2">
                      {[{ id: 'master_note', label: 'Master Note', icon: BookOpen }, { id: '1_page_note', label: '1-Page Note', icon: FileText }, { id: '25_point_sheet', label: '25-Pt Sheet', icon: List }, { id: 'prelims_toolkit', label: 'Prelims Tool', icon: CheckSquare }, { id: 'mains_framework', label: 'Mains Fwk', icon: PenTool }, { id: 'quiz', label: 'Take Quiz', icon: BrainCircuit }, { id: 'mind_map', label: 'Mind Map', icon: BrainCircuit }].map((mode) => (
                        <button key={mode.id} onClick={() => generateContent(selectedTopic, mode.id as StudyMode)} disabled={isGenerating} className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider smooth-ui ${theme === 'cyberpunk' ? 'bg-black border border-neon-cyan/30 text-neon-cyan hover:bg-neon-cyan hover:text-black hover:shadow-[0_0_10px_rgba(0,243,255,0.4)] disabled:opacity-50' : 'bg-white border border-slate-200 text-slate-600 hover:border-emerald-500 hover:text-emerald-600 disabled:opacity-50'}`}><mode.icon className="w-3 h-3" />{mode.label}</button>
                      ))}
                   </div>
                </div>
                <div className={`p-6 lg:p-8 min-h-[300px] smooth-ui ${theme === 'cyberpunk' ? 'bg-black/30' : ''}`}>
                   {isGenerating ? (
                     <div className="flex flex-col items-center justify-center py-6 space-y-4">
                        <div className={`p-4 rounded-full ${theme === 'cyberpunk' ? 'bg-neon-cyan/5' : 'bg-emerald-50'}`}>
                           <ContentSkeleton theme={theme} />
                        </div>
                        <p className={`text-sm font-mono animate-pulse smooth-ui ${theme === 'cyberpunk' ? 'text-neon-cyan' : 'text-emerald-600'}`}>{theme === 'cyberpunk' ? 'ACCESSING NEURAL NETWORK...' : 'Generative AI is thinking...'}</p>
                     </div>
                   ) : (
                     <>
                        {mindMapData ? (
                          <div 
                            ref={mindMapContainerRef}
                            className={`overflow-x-auto pb-4 custom-scrollbar animate-fade-in-up cursor-grab active:cursor-grabbing select-none ${isDragging ? 'cursor-grabbing' : ''}`}
                            onMouseDown={handleMouseDown}
                            onMouseLeave={handleMouseLeave}
                            onMouseUp={handleMouseUp}
                            onMouseMove={handleMouseMove}
                          >
                            <div className="min-w-[800px] flex items-center justify-start p-4">
                               <MindMapNode node={mindMapData} theme={theme} isRoot={true} />
                            </div>
                            <div className={`text-center mt-4 text-xs ${theme === 'cyberpunk' ? 'text-gray-500' : 'text-gray-400'}`}>Click nodes to expand/collapse • Drag to pan</div>
                          </div>
                        ) : quizData ? (
                          <div className="space-y-8 animate-fade-in-up">
                             {quizData.questions.map((q, qIndex) => (
                               <div key={q.id} className={`p-5 rounded-xl border smooth-ui ${theme === 'cyberpunk' ? 'bg-black/50 border-neon-cyan/20' : 'bg-white border-gray-100 shadow-sm'}`}>
                                  <h3 className={`font-semibold text-lg mb-4 smooth-ui ${textPrimary}`}>{qIndex + 1}. {q.question}</h3>
                                  <div className="space-y-2">
                                    {q.options.map((option, oIndex) => {
                                      const isSelected = quizAnswers[qIndex] === oIndex;
                                      const isCorrect = oIndex === q.correctAnswerIndex;
                                      let optionClass = "";
                                      if (quizSubmitted) {
                                        if (isCorrect) optionClass = theme === 'cyberpunk' ? "bg-neon-cyan/20 border-neon-cyan text-neon-cyan" : "bg-emerald-50 border-emerald-500 text-emerald-700";
                                        else if (isSelected && !isCorrect) optionClass = theme === 'cyberpunk' ? "bg-neon-pink/20 border-neon-pink text-neon-pink" : "bg-red-50 border-red-500 text-red-700";
                                        else optionClass = "opacity-50";
                                      } else {
                                        optionClass = isSelected ? (theme === 'cyberpunk' ? "bg-neon-cyan/20 border-neon-cyan text-neon-cyan" : "bg-emerald-50 border-emerald-500 text-emerald-900") : (theme === 'cyberpunk' ? "border-gray-800 hover:border-neon-cyan/50 text-gray-300" : "border-gray-200 hover:bg-gray-50");
                                      }
                                      return (
                                        <button key={oIndex} disabled={quizSubmitted} onClick={() => setQuizAnswers(prev => ({ ...prev, [qIndex]: oIndex }))} className={`w-full text-left p-3 rounded-lg border text-sm smooth-ui flex items-center gap-3 ${optionClass}`}>
                                          <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 smooth-ui ${isSelected || (quizSubmitted && isCorrect) ? (theme === 'cyberpunk' ? 'border-neon-cyan' : 'border-emerald-600') : 'border-gray-400'}`}>{(isSelected || (quizSubmitted && isCorrect)) && <div className={`w-2.5 h-2.5 rounded-full ${theme === 'cyberpunk' ? 'bg-neon-cyan' : 'bg-emerald-600'}`}></div>}</div>
                                          {option}
                                          {quizSubmitted && isCorrect && <Check className="w-4 h-4 ml-auto text-emerald-500" />}
                                          {quizSubmitted && isSelected && !isCorrect && <XCircle className="w-4 h-4 ml-auto text-red-500" />}
                                        </button>
                                      );
                                    })}
                                  </div>
                                  {quizSubmitted && <div className={`mt-4 p-3 rounded-lg text-sm border animate-fade-in-up smooth-ui ${theme === 'cyberpunk' ? 'bg-neon-cyan/5 border-neon-cyan/20 text-neon-cyan/80' : 'bg-blue-50 border-blue-100 text-blue-800'}`}><span className="font-bold mr-2">Explanation:</span>{q.explanation}</div>}
                               </div>
                             ))}
                             {!quizSubmitted && <div className="flex justify-center pt-4"><button onClick={() => setQuizSubmitted(true)} disabled={Object.keys(quizAnswers).length !== quizData.questions.length} className={buttonPrimary + " px-8 py-3 rounded-lg font-bold disabled:opacity-50 disabled:cursor-not-allowed smooth-ui"}>Submit Quiz</button></div>}
                          </div>
                        ) : (aiContent && <div className={`prose max-w-none leading-relaxed whitespace-pre-line animate-fade-in-up smooth-ui ${theme === 'cyberpunk' ? 'prose-invert text-gray-300' : 'text-slate-700'}`}>{aiContent.replace(/\*\*/g, '').replace(/##/g, '').replace(/\*/g, '•')}</div>)}
                        
                        {(aiContent || quizData || mindMapData) && (
                           <div className={`mt-8 pt-6 border-t flex justify-end smooth-ui ${theme === 'cyberpunk' ? 'border-neon-cyan/20' : 'border-gray-100'}`}>
                              <button onClick={downloadPDF} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold smooth-ui ${theme === 'cyberpunk' ? 'text-neon-cyan hover:bg-neon-cyan/10' : 'text-slate-600 hover:bg-slate-100'}`}><Download className="w-4 h-4" /> Download Official PDF</button>
                           </div>
                        )}
                     </>
                   )}
                </div>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};