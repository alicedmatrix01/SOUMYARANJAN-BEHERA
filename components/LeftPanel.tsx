import React, { useState, useEffect, useRef } from 'react';
import { BookOpen, Layers, CheckSquare, Plus, Trash2, ListTodo, GraduationCap, Sparkles, X, Shield, Search, ChevronLeft, ChevronRight, Pencil, Check, AlertCircle, ArrowUp, ArrowRight, ArrowDown, RotateCcw, UserCog, Square, User, LogOut, Cloud, CloudOff, RefreshCw } from 'lucide-react';
import { SYLLABUS_DATA } from '../constants';
import { TodoItem, Theme } from '../types';
import { supabase } from '../services/supabaseClient';

interface LeftPanelProps {
  selectedPaper: string;
  onSelectPaper: (paper: string) => void;
  completedTopics: Set<string>;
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
  onAuthClick: () => void;
  user: any;
  syncStatus?: 'idle' | 'syncing' | 'synced' | 'error';
}

const CircularProgress = ({ percent, theme, size = 6 }: { percent: number; theme: Theme; size?: number }) => {
  const radius = 8;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percent / 100) * circumference;

  return (
    <div className={`relative w-${size} h-${size} flex items-center justify-center`}>
      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 24 24">
        <circle
          cx="12"
          cy="12"
          r={radius}
          stroke="currentColor"
          strokeWidth="2.5"
          fill="none"
          className={`opacity-20 ${theme === 'cyberpunk' ? 'text-neon-cyan' : 'text-emerald-200'}`}
        />
        <circle
          cx="12"
          cy="12"
          r={radius}
          stroke="currentColor"
          strokeWidth="2.5"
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

export const LeftPanel: React.FC<LeftPanelProps> = ({ 
  selectedPaper, 
  onSelectPaper, 
  completedTopics, 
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
  onAuthClick,
  user,
  syncStatus = 'idle'
}) => {
  const [activeTab, setActiveTab] = useState<'syllabus' | 'todo'>('syllabus');
  const [todos, setTodos] = useState<TodoItem[]>(() => {
    try {
      const saved = localStorage.getItem('upsc_todos');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error("Failed to parse todos from storage", e);
      return [];
    }
  });
  const [newTodo, setNewTodo] = useState('');
  const [newPriority, setNewPriority] = useState<'high' | 'medium' | 'low'>('medium');
  const [paperSearchQuery, setPaperSearchQuery] = useState('');
  
  // Admin Progress Editing State
  const [editingPaper, setEditingPaper] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  // Scroll active topic into view
  useEffect(() => {
    if (activeTopicId && !isCollapsed) {
      const timer = setTimeout(() => {
        const element = document.getElementById(`paper-topic-${activeTopicId}`);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [activeTopicId, selectedPaper, isCollapsed]);

  useEffect(() => {
    localStorage.setItem('upsc_todos', JSON.stringify(todos));
    // Dispatch event for App.tsx to potentially catch (simple bus)
    window.dispatchEvent(new Event('todos-updated'));
  }, [todos]);
  
  // Listen for external updates (e.g. from Cloud sync)
  useEffect(() => {
    const handleStorageUpdate = () => {
       const saved = localStorage.getItem('upsc_todos');
       if (saved) setTodos(JSON.parse(saved));
    };
    window.addEventListener('storage-todos-updated', handleStorageUpdate);
    return () => window.removeEventListener('storage-todos-updated', handleStorageUpdate);
  }, []);

  const allPapers = Array.from(new Set(SYLLABUS_DATA.map(item => item.paper)));
  const regularPapers = allPapers.filter(p => p !== 'Evergreen Topics');
  const hasEvergreen = allPapers.includes('Evergreen Topics');

  const filteredPapers = regularPapers.filter(p => 
    p.toLowerCase().includes(paperSearchQuery.toLowerCase())
  );

  const showEvergreen = hasEvergreen && (
    paperSearchQuery === '' || 
    'evergreen topics'.includes(paperSearchQuery.toLowerCase())
  );

  const getPaperProgress = (paper: string) => {
    if (manualProgress[paper] !== undefined) return manualProgress[paper];
    const items = SYLLABUS_DATA.filter(i => i.paper === paper);
    const completed = items.filter(i => completedTopics.has(i.id)).length;
    return items.length > 0 ? (completed / items.length) * 100 : 0;
  };

  const handleStartEdit = (e: React.MouseEvent, paper: string, currentVal: number) => {
    e.stopPropagation();
    setEditingPaper(paper);
    setEditValue(Math.round(currentVal).toString());
  };

  const handleSaveEdit = (e: React.MouseEvent, paper: string) => {
    e.stopPropagation();
    if (editValue.trim() === '') {
       onUpdateProgress(paper, -1);
    } else {
       const val = parseInt(editValue);
       if (!isNaN(val) && val >= 0 && val <= 100) {
         onUpdateProgress(paper, val);
       }
    }
    setEditingPaper(null);
  };

  const handleCancelEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingPaper(null);
  };

  const handleAddTodo = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newTodo.trim()) return;
    
    const newItem: TodoItem = {
      id: Date.now().toString(),
      text: newTodo.trim(),
      completed: false,
      priority: newPriority,
      createdAt: Date.now()
    };
    
    setTodos([newItem, ...todos]);
    setNewTodo('');
  };

  const toggleTodo = (id: string) => {
    setTodos(todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTodo = (id: string) => {
    setTodos(todos.filter(t => t.id !== id));
  };

  const clearCompletedTodos = () => {
    if (window.confirm('Clear all completed tasks?')) {
      setTodos(todos.filter(t => !t.completed));
    }
  };

  // Sort Todos: Active (High -> Med -> Low) -> Completed
  const sortedTodos = [...todos].sort((a, b) => {
    if (a.completed === b.completed) {
      if (a.completed) return b.createdAt - a.createdAt; // Newest completed first
      
      const priorityWeight = { high: 3, medium: 2, low: 1 };
      const pDiff = (priorityWeight[b.priority || 'low'] || 1) - (priorityWeight[a.priority || 'low'] || 1);
      if (pDiff !== 0) return pDiff;
      return b.createdAt - a.createdAt;
    }
    return a.completed ? 1 : -1;
  });

  const getPriorityColor = (p: string, isText = false) => {
    if (theme === 'cyberpunk') {
      if (p === 'high') return isText ? 'text-red-500' : 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]';
      if (p === 'medium') return isText ? 'text-yellow-400' : 'bg-yellow-400 shadow-[0_0_8px_rgba(250,204,21,0.6)]';
      return isText ? 'text-blue-400' : 'bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.6)]';
    } else {
      if (p === 'high') return isText ? 'text-red-600' : 'bg-red-500';
      if (p === 'medium') return isText ? 'text-amber-500' : 'bg-amber-400';
      return isText ? 'text-blue-500' : 'bg-blue-400';
    }
  };

  const bgOpacity = isBreakMode ? '80' : '95';
  
  const containerClass = theme === 'cyberpunk' 
    ? `bg-black/${bgOpacity} backdrop-blur-xl text-neon-cyan border-r border-neon-cyan/20 shadow-[5px_0_15px_rgba(0,243,255,0.05)]` 
    : `bg-white/${bgOpacity} backdrop-blur-xl text-gray-800 border-r border-gray-200 shadow-xl`;
  
  const headerClass = theme === 'cyberpunk'
    ? "border-b border-neon-cyan/20"
    : "border-b border-gray-100";

  const tabClassActive = theme === 'cyberpunk'
    ? "bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/30 shadow-[0_0_10px_rgba(0,243,255,0.2)]"
    : "bg-emerald-50 text-emerald-700 shadow-sm border border-emerald-200";

  const tabClassInactive = theme === 'cyberpunk'
    ? "text-neon-cyan/50 hover:text-neon-cyan hover:bg-neon-cyan/5 border border-transparent"
    : "text-gray-500 hover:text-gray-700 hover:bg-gray-50";

  const paperActive = theme === 'cyberpunk'
    ? "bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/40 shadow-[0_0_10px_rgba(0,243,255,0.15)]"
    : "bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-lg shadow-emerald-500/30";

  const paperInactive = theme === 'cyberpunk'
    ? "text-gray-500 hover:bg-neon-cyan/5 hover:text-neon-cyan hover:border hover:border-neon-cyan/20"
    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900";

  const todoInputClass = theme === 'cyberpunk'
    ? "bg-black border border-neon-cyan/30 text-neon-cyan placeholder-neon-cyan/30 focus:border-neon-cyan focus:ring-1 focus:ring-neon-cyan"
    : "bg-white border border-gray-200 text-gray-800 placeholder-gray-400 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500";

  const effectiveWidth = isCollapsed && !isMobile ? 'w-20' : 'w-72';

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const getSyncIcon = () => {
    if (syncStatus === 'syncing') return <RefreshCw className={`w-3 h-3 animate-spin ${theme === 'cyberpunk' ? 'text-neon-cyan' : 'text-emerald-500'}`} />;
    if (syncStatus === 'error') return <AlertCircle className="w-3 h-3 text-red-500" />;
    return <Cloud className={`w-3 h-3 ${theme === 'cyberpunk' ? 'text-neon-cyan' : 'text-emerald-500'}`} />;
  };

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
          ${isMobile ? 'fixed left-0 top-0 bottom-0 shadow-2xl' : 'relative'}
          ${!isOpen && isMobile ? '-translate-x-full' : 'translate-x-0'}
          ${!isOpen && !isMobile ? 'hidden' : 'flex'}
        `}
      >
        
        {/* Header */}
        <div className={`p-4 sm:p-6 shrink-0 ${headerClass} flex items-center justify-between`}>
          <div className={`flex items-center ${isCollapsed && !isMobile ? 'justify-center w-full' : 'gap-3'}`}>
            <div className={`p-1.5 rounded-lg smooth-ui shrink-0 ${theme === 'cyberpunk' ? 'bg-neon-cyan/10 border border-neon-cyan/50' : 'bg-emerald-600 text-white'}`}>
              {theme === 'cyberpunk' ? <Shield className="w-5 h-5 text-neon-cyan animate-pulse" /> : <BookOpen className="w-5 h-5" />}
            </div>
            {(!isCollapsed || isMobile) && (
              <h1 className="text-xl font-bold tracking-tight truncate">
                <span className={`smooth-ui ${theme === 'cyberpunk' ? 'font-cyber tracking-widest text-neon-cyan' : ''}`}>
                  {theme === 'cyberpunk' ? 'UPSC.OS' : 'Tracker'}
                </span>
              </h1>
            )}
          </div>
          
          {(!isCollapsed || isMobile) && (
            <button 
              onClick={isMobile ? onClose : toggleCollapsed} 
              className={`p-1.5 rounded-lg smooth-ui ${theme === 'cyberpunk' ? 'hover:bg-neon-cyan/20 text-neon-cyan/50 hover:text-neon-cyan' : 'hover:bg-gray-100 text-gray-400 hover:text-gray-600'}`}
            >
              {isMobile ? <X className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
            </button>
          )}
        </div>
        
        {isCollapsed && !isMobile && (
          <div className="flex justify-center py-2 border-b border-gray-100/10">
            <button onClick={toggleCollapsed} className={`p-1.5 rounded-lg ${theme === 'cyberpunk' ? 'hover:bg-neon-cyan/20 text-neon-cyan' : 'hover:bg-gray-100 text-gray-500'}`}>
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* User / Sync Status */}
        {(!isCollapsed || isMobile) && (
           <div className={`px-4 pb-4 border-b ${theme === 'cyberpunk' ? 'border-neon-cyan/10' : 'border-gray-100'}`}>
             {user ? (
               <div className={`flex items-center justify-between p-2 rounded-lg ${theme === 'cyberpunk' ? 'bg-neon-cyan/10' : 'bg-emerald-50'}`}>
                  <div className="flex items-center gap-2 overflow-hidden">
                     <div className={`p-1 rounded-full ${theme === 'cyberpunk' ? 'bg-neon-cyan text-black' : 'bg-emerald-200 text-emerald-800'}`}>
                        <User className="w-3 h-3" />
                     </div>
                     <span className="text-xs truncate font-medium">{user.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                     <div title={syncStatus === 'syncing' ? 'Syncing...' : syncStatus === 'error' ? 'Sync Error' : 'Synced'}>
                        {getSyncIcon()}
                     </div>
                     <button onClick={handleLogout} title="Logout" className={`p-1 hover:bg-black/10 rounded`}>
                       <LogOut className="w-3 h-3 opacity-70" />
                     </button>
                  </div>
               </div>
             ) : (
               <button 
                  onClick={onAuthClick}
                  className={`w-full py-2 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all
                  ${theme === 'cyberpunk' 
                    ? 'bg-black border border-neon-cyan/50 text-neon-cyan hover:bg-neon-cyan hover:text-black' 
                    : 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'}`}
               >
                 <User className="w-3 h-3" /> Login / Sync
               </button>
             )}
           </div>
        )}
        
        {isCollapsed && !isMobile && (
          <div className="flex justify-center py-4">
             <button onClick={user ? handleLogout : onAuthClick} title={user ? "Logout" : "Login"} className={`p-2 rounded-full relative ${theme === 'cyberpunk' ? 'bg-neon-cyan/10 text-neon-cyan' : 'bg-emerald-50 text-emerald-600'}`}>
                {user ? <User className="w-4 h-4" /> : <User className="w-4 h-4" />}
                {user && syncStatus === 'error' && <div className="absolute top-0 right-0 w-2 h-2 rounded-full bg-red-500"></div>}
                {user && syncStatus === 'syncing' && <div className="absolute top-0 right-0 w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>}
             </button>
          </div>
        )}

        {/* Tabs */}
        <div className={`flex p-2 gap-2 shrink-0 ${theme === 'cyberpunk' ? 'border-b border-neon-cyan/20' : 'border-b border-gray-100'} ${isCollapsed && !isMobile ? 'flex-col' : ''}`}>
          <button onClick={() => setActiveTab('syllabus')} title="Syllabus" className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-semibold uppercase tracking-wider rounded-md smooth-ui ${activeTab === 'syllabus' ? tabClassActive : tabClassInactive}`}>
            <Layers className="w-4 h-4" /> {(!isCollapsed || isMobile) && "Syllabus"}
          </button>
          <button onClick={() => setActiveTab('todo')} title="Tasks" className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-semibold uppercase tracking-wider rounded-md smooth-ui ${activeTab === 'todo' ? tabClassActive : tabClassInactive}`}>
            <ListTodo className="w-4 h-4" /> {(!isCollapsed || isMobile) && "Tasks"}
          </button>
        </div>
        
        {/* Content */}
        <div className={`flex-1 overflow-y-auto overflow-x-hidden ${theme === 'cyberpunk' ? 'cyber-scrollbar' : 'custom-scrollbar'}`}>
          {activeTab === 'syllabus' ? (
            <div className={`py-4 space-y-1 ${isCollapsed && !isMobile ? 'px-2' : 'px-3'}`}>
               {/* Paper Search */}
               {(!isCollapsed || isMobile) ? (
                 <div className="px-1 mb-4">
                   <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border smooth-ui ${theme === 'cyberpunk' ? 'bg-black border-neon-cyan/30' : 'bg-white border-gray-200'}`}>
                      <Search className={`w-4 h-4 ${theme === 'cyberpunk' ? 'text-neon-cyan/50' : 'text-gray-400'}`} />
                      <input 
                          type="text" 
                          placeholder="Filter papers..." 
                          value={paperSearchQuery}
                          onChange={(e) => setPaperSearchQuery(e.target.value)}
                          className={`bg-transparent border-none outline-none w-full text-sm font-medium ${theme === 'cyberpunk' ? 'text-neon-cyan placeholder-neon-cyan/30' : 'text-gray-700 placeholder-gray-400'}`}
                      />
                   </div>
                 </div>
               ) : (
                  <div className="flex justify-center mb-4">
                     <button onClick={toggleCollapsed} className={`p-2 rounded-lg ${theme === 'cyberpunk' ? 'hover:bg-neon-cyan/10' : 'hover:bg-gray-100'}`} title="Search Papers">
                       <Search className={`w-4 h-4 ${theme === 'cyberpunk' ? 'text-neon-cyan' : 'text-gray-500'}`} />
                     </button>
                  </div>
               )}

               {(!isCollapsed || isMobile) && (
                 <div className={`px-3 mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-widest smooth-ui ${theme === 'cyberpunk' ? 'text-neon-cyan/50' : 'text-gray-400'}`}>
                   <GraduationCap className="w-3 h-3" /> Papers
                 </div>
               )}
               
               {filteredPapers.length === 0 && !showEvergreen ? (
                 <div className={`text-center py-4 text-xs ${theme === 'cyberpunk' ? 'text-gray-600' : 'text-gray-400'}`}>{!isCollapsed || isMobile ? "No papers found" : "..."}</div>
               ) : (
                 filteredPapers.map((paper) => {
                   const progress = getPaperProgress(paper);
                   const isSelected = selectedPaper === paper;
                   const hasActiveTopic = activeTopicId && SYLLABUS_DATA.find(i => i.id === activeTopicId)?.paper === paper;
                   const isManual = manualProgress[paper] !== undefined;

                   return (
                    <button
                      key={paper}
                      id={hasActiveTopic ? `paper-topic-${activeTopicId}` : undefined}
                      onClick={() => onSelectPaper(paper)}
                      title={paper}
                      className={`w-full flex items-center gap-3 px-3 py-3 text-sm font-medium rounded-xl smooth-ui group relative overflow-hidden border border-transparent
                        ${isSelected ? paperActive : paperInactive}
                        ${hasActiveTopic && !isSelected ? (theme === 'cyberpunk' ? 'border-neon-cyan/50 animate-pulse' : 'border-emerald-400 bg-emerald-50') : ''}
                        ${isCollapsed && !isMobile ? 'justify-center' : ''}
                      `}
                    >
                      <div className={`p-1 rounded-md smooth-ui shrink-0 ${isSelected ? (theme === 'cyberpunk' ? 'bg-neon-cyan/20' : 'bg-white/20') : (theme === 'cyberpunk' ? 'bg-neon-cyan/5' : 'bg-gray-100')}`}>
                        <Layers className={`w-4 h-4 smooth-ui ${isSelected ? (theme === 'cyberpunk' ? 'text-neon-cyan' : 'text-white') : (theme === 'cyberpunk' ? 'text-neon-cyan/50' : 'text-gray-500')}`} />
                      </div>
                      {(!isCollapsed || isMobile) && (
                        <>
                          <span className={`truncate flex-1 text-left ${theme === 'cyberpunk' ? 'font-mono' : ''}`}>{paper}</span>
                          {editingPaper === paper ? (
                             <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                                <input 
                                  type="number" 
                                  value={editValue} 
                                  onChange={(e) => setEditValue(e.target.value)}
                                  placeholder="%"
                                  className={`w-10 px-1 py-0.5 text-xs rounded border outline-none ${theme === 'cyberpunk' ? 'bg-black text-neon-cyan border-neon-cyan' : 'bg-white text-gray-900 border-gray-300'}`}
                                  min="0" max="100"
                                  autoFocus
                                />
                                <button onClick={(e) => handleSaveEdit(e, paper)} className={`p-1 rounded hover:bg-green-500/20 text-green-500`}><Check size={14}/></button>
                                <button onClick={handleCancelEdit} className={`p-1 rounded hover:bg-red-500/20 text-red-500`}><X size={14}/></button>
                             </div>
                          ) : (
                             <div className="flex items-center gap-2 group/edit">
                                {isManual && (
                                   <UserCog 
                                      size={12} 
                                      className={`${theme === 'cyberpunk' ? 'text-neon-pink' : 'text-amber-500'}`} 
                                      strokeWidth={3}
                                      aria-label="Manual Override"
                                   />
                                )}
                                <button 
                                  onClick={(e) => handleStartEdit(e, paper, progress)}
                                  className={`opacity-0 group-hover/edit:opacity-100 p-1 rounded transition-all ${theme === 'cyberpunk' ? 'text-neon-cyan hover:bg-neon-cyan/20' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-200'}`}
                                  title="Admin: Set Progress"
                                >
                                   <Pencil size={12} />
                                </button>
                                <CircularProgress percent={progress} theme={theme} />
                             </div>
                          )}
                        </>
                      )}
                    </button>
                   );
                 })
               )}

              {/* Evergreen Section */}
              {showEvergreen && (
                <div className={`mt-6 pt-6 smooth-ui ${theme === 'cyberpunk' ? 'border-t border-neon-cyan/20' : 'border-t border-gray-100'}`}>
                  {(!isCollapsed || isMobile) && (
                    <div className={`px-3 mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-widest smooth-ui ${theme === 'cyberpunk' ? 'text-neon-pink/70' : 'text-amber-500'}`}>
                      <Sparkles className="w-3 h-3" /> High Yield
                    </div>
                  )}
                  <button
                    onClick={() => onSelectPaper('Evergreen Topics')}
                    title="Evergreen Topics"
                    className={`w-full flex items-center gap-3 px-3 py-3 text-sm font-medium rounded-xl smooth-ui group relative overflow-hidden border border-transparent
                      ${selectedPaper === 'Evergreen Topics'
                          ? (theme === 'cyberpunk' ? 'bg-neon-pink/10 text-neon-pink border-neon-pink/40 shadow-[0_0_10px_rgba(255,0,60,0.2)]' : 'bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-lg')
                          : (theme === 'cyberpunk' ? 'text-gray-500 hover:bg-neon-pink/5 hover:text-neon-pink hover:border-neon-pink/20' : 'text-amber-600 hover:bg-amber-50')
                      }
                      ${isCollapsed && !isMobile ? 'justify-center' : ''}
                    `}
                  >
                    <div className={`p-1 rounded-md smooth-ui shrink-0 ${selectedPaper === 'Evergreen Topics' ? 'bg-white/20' : (theme === 'cyberpunk' ? 'bg-neon-pink/10' : 'bg-amber-100')}`}>
                      <Sparkles className={`w-4 h-4 ${selectedPaper === 'Evergreen Topics' ? 'text-white' : (theme === 'cyberpunk' ? 'text-neon-pink' : 'text-amber-500')}`} />
                    </div>
                    {(!isCollapsed || isMobile) && (
                      <>
                        <span className={`truncate flex-1 text-left ${theme === 'cyberpunk' ? 'font-mono' : ''}`}>Evergreen Topics</span>
                        {editingPaper === 'Evergreen Topics' ? (
                             <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                                <input 
                                  type="number" 
                                  value={editValue} 
                                  onChange={(e) => setEditValue(e.target.value)}
                                  placeholder="%"
                                  className={`w-10 px-1 py-0.5 text-xs rounded border outline-none ${theme === 'cyberpunk' ? 'bg-black text-neon-cyan border-neon-pink' : 'bg-white text-gray-900 border-gray-300'}`}
                                  min="0" max="100"
                                  autoFocus
                                />
                                <button onClick={(e) => handleSaveEdit(e, 'Evergreen Topics')} className={`p-1 rounded hover:bg-green-500/20 text-green-500`}><Check size={14}/></button>
                                <button onClick={handleCancelEdit} className={`p-1 rounded hover:bg-red-500/20 text-red-500`}><X size={14}/></button>
                             </div>
                        ) : (
                             <div className="flex items-center gap-2 group/edit">
                                {manualProgress['Evergreen Topics'] !== undefined && (
                                   <UserCog 
                                      size={12} 
                                      className={`${theme === 'cyberpunk' ? 'text-neon-pink' : 'text-amber-500'}`} 
                                      strokeWidth={3}
                                      aria-label="Manual Override"
                                   />
                                )}
                                <button 
                                  onClick={(e) => handleStartEdit(e, 'Evergreen Topics', getPaperProgress('Evergreen Topics'))}
                                  className={`opacity-0 group-hover/edit:opacity-100 p-1 rounded transition-all ${theme === 'cyberpunk' ? 'text-neon-pink hover:bg-neon-pink/20' : 'text-amber-200 hover:text-amber-600 hover:bg-amber-100'}`}
                                  title="Admin: Set Progress"
                                >
                                   <Pencil size={12} />
                                </button>
                                <CircularProgress percent={getPaperProgress('Evergreen Topics')} theme={theme} />
                             </div>
                        )}
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col h-full">
              {(!isCollapsed || isMobile) ? (
                <div className={`p-4 sticky top-0 backdrop-blur-md z-10 smooth-ui ${theme === 'cyberpunk' ? 'bg-black/50 border-b border-neon-cyan/20' : 'bg-white/80 border-b border-gray-100'}`}>
                   <form onSubmit={handleAddTodo} className="relative">
                     <div className="flex gap-2 mb-2">
                        {(['high', 'medium', 'low'] as const).map(p => (
                          <button
                            key={p}
                            type="button"
                            onClick={() => setNewPriority(p)}
                            className={`flex-1 text-[10px] font-bold uppercase py-1 rounded border smooth-ui transition-all
                              ${newPriority === p ? getPriorityColor(p) + ' text-white border-transparent' : 
                                (theme === 'cyberpunk' ? 'border-gray-800 text-gray-500 hover:border-gray-600' : 'border-gray-200 text-gray-400 hover:bg-gray-50')
                              }
                            `}
                          >
                            {p}
                          </button>
                        ))}
                     </div>
                     <input
                       type="text"
                       value={newTodo}
                       onChange={(e) => setNewTodo(e.target.value)}
                       placeholder="Add new task..."
                       className={`w-full text-sm rounded-lg pl-3 pr-10 py-2.5 focus:outline-none smooth-ui ${todoInputClass}`}
                     />
                     <button type="submit" disabled={!newTodo.trim()} className={`absolute right-1.5 bottom-1.5 p-1 rounded smooth-ui ${theme === 'cyberpunk' ? 'bg-neon-cyan text-black hover:bg-neon-cyan/80' : 'bg-emerald-600 text-white hover:bg-emerald-500'}`}>
                       <Plus className="w-4 h-4" />
                     </button>
                   </form>
                   <div className="flex justify-between items-center mt-3 px-1">
                      <span className={`text-[10px] font-bold uppercase tracking-wider ${theme === 'cyberpunk' ? 'text-gray-500' : 'text-gray-400'}`}>
                         {todos.filter(t => !t.completed).length} Pending
                      </span>
                      {todos.some(t => t.completed) && (
                        <button 
                          onClick={clearCompletedTodos}
                          className={`text-[10px] flex items-center gap-1 hover:underline ${theme === 'cyberpunk' ? 'text-neon-pink' : 'text-red-500'}`}
                        >
                          <RotateCcw className="w-3 h-3" /> Clear Done
                        </button>
                      )}
                   </div>
                </div>
              ) : (
                <div className="p-4 flex justify-center">
                   <button onClick={toggleCollapsed} className={`p-2 rounded-lg ${theme === 'cyberpunk' ? 'hover:bg-neon-cyan/10 text-neon-cyan' : 'bg-emerald-50 text-emerald-600'}`}>
                      <Plus className="w-5 h-5" />
                   </button>
                </div>
              )}

              <div className={`flex-1 p-3 space-y-2 overflow-x-hidden ${isCollapsed && !isMobile ? 'flex flex-col items-center' : ''}`}>
                {sortedTodos.map((todo) => (
                  <div 
                    key={todo.id} 
                    className={`group flex items-center gap-3 p-3 rounded-lg border smooth-ui transition-all duration-300
                      ${todo.completed 
                          ? (theme === 'cyberpunk' ? 'bg-gray-900/40 border-gray-800' : 'bg-gray-50 border-gray-100') 
                          : (theme === 'cyberpunk' ? 'bg-black border-neon-cyan/20' : 'bg-white border-gray-200 shadow-sm')
                      } 
                      ${isCollapsed && !isMobile ? 'justify-center w-full aspect-square p-0' : ''}
                      ${!todo.completed && !isCollapsed && (theme === 'cyberpunk' ? 'hover:border-neon-cyan/50' : 'hover:border-emerald-300')}
                    `}
                  >
                    <button onClick={() => toggleTodo(todo.id)} className={`shrink-0 w-5 h-5 rounded border flex items-center justify-center smooth-ui ${todo.completed ? (theme === 'cyberpunk' ? 'bg-neon-cyan border-neon-cyan' : 'bg-emerald-600 border-emerald-600') : (theme === 'cyberpunk' ? 'border-neon-cyan/50' : 'border-gray-300')}`}>
                      {todo.completed && <CheckSquare className={`w-3.5 h-3.5 ${theme === 'cyberpunk' ? 'text-black' : 'text-white'}`} />}
                    </button>
                    {(!isCollapsed || isMobile) && (
                      <>
                        <div className="flex-1 min-w-0">
                          <div className={`text-sm break-words leading-tight smooth-ui ${todo.completed ? 'text-gray-400 line-through' : (theme === 'cyberpunk' ? 'text-neon-cyan font-mono' : 'text-gray-700')}`}>{todo.text}</div>
                          {!todo.completed && (
                            <div className="flex items-center gap-2 mt-1">
                               <div className={`w-2 h-2 rounded-full ${getPriorityColor(todo.priority || 'medium')}`}></div>
                               <span className={`text-[10px] uppercase font-bold ${getPriorityColor(todo.priority || 'medium', true)}`}>{todo.priority || 'medium'}</span>
                            </div>
                          )}
                        </div>
                        <button onClick={() => deleteTodo(todo.id)} className={`opacity-0 group-hover:opacity-100 p-1.5 rounded smooth-ui ${theme === 'cyberpunk' ? 'text-neon-pink hover:bg-neon-pink/10' : 'text-red-400 hover:bg-red-50'}`}>
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                ))}
                {todos.length === 0 && (!isCollapsed || isMobile) && (
                   <div className={`text-center py-8 text-xs ${theme === 'cyberpunk' ? 'text-gray-600' : 'text-gray-400'}`}>
                      No tasks yet.<br/>Stay focused!
                   </div>
                )}
              </div>
            </div>
          )}
        </div>
        
        {/* Footer */}
        {(!isCollapsed || isMobile) && (
          <div className={`p-4 shrink-0 smooth-ui ${theme === 'cyberpunk' ? 'border-t border-neon-cyan/20 bg-black' : 'border-t border-gray-100 bg-gray-50'}`}>
            <div className={`text-xs text-center font-mono opacity-50 ${theme === 'cyberpunk' ? 'text-neon-cyan' : 'text-gray-400'}`}>v1.2.0 &bull; 2024</div>
          </div>
        )}
      </div>
    </>
  );
};