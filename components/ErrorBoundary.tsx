import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertCircle, RefreshCw, ShieldAlert } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleReset = () => {
    localStorage.clear();
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full bg-slate-900 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-slate-800 border border-slate-700 rounded-2xl p-8 shadow-2xl text-center">
            <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <ShieldAlert className="w-8 h-8 text-red-500" />
            </div>
            
            <h1 className="text-2xl font-bold text-white mb-2">System Malfunction</h1>
            <p className="text-slate-400 mb-6 text-sm leading-relaxed">
              An unexpected error occurred in the application core. 
              The application has been paused to prevent data corruption.
            </p>

            <div className="bg-black/30 p-4 rounded-lg mb-6 text-left overflow-auto max-h-32 border border-slate-700">
               <code className="text-xs font-mono text-red-400 block">
                 {this.state.error?.toString() || "Unknown Error"}
               </code>
            </div>

            <div className="flex flex-col gap-3">
              <button 
                onClick={this.handleReload}
                className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white py-3 rounded-lg font-semibold transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                Reload Application
              </button>
              
              <button 
                onClick={this.handleReset}
                className="w-full text-slate-500 hover:text-red-400 text-xs py-2 transition-colors"
              >
                Clear Cache & Hard Reset (If reloading fails)
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}