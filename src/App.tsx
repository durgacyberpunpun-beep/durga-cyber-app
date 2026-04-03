import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  FileText, 
  Settings, 
  Menu, 
  X, 
  ChevronRight,
  Sparkles,
  MessageSquare,
  CreditCard,
  Ruler,
  Maximize2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import PdfMergeTool from './components/PdfMergeTool';
import AiAssistant from './components/AiAssistant';
import DurgaCyberModel from './components/DurgaCyberModel';
import BhumiMapiTool from './components/BhumiMapiTool';
import { cn } from './lib/utils';

type ActiveTool = 'pdf-merge' | 'ai-assistant' | 'cyber-model' | 'bhumi-mapi' | 'dashboard' | 'bhumi-expert';

export default function App() {
  const [activeTool, setActiveTool] = useState<ActiveTool>('pdf-merge');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isRedirecting, setIsRedirecting] = useState(false);

  const handleRedirect = () => {
    setIsRedirecting(true);
    setTimeout(() => {
      window.location.href = "https://golden-sunburst-43a188.netlify.app/";
    }, 800);
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'pdf-merge', label: 'PDF Master Pro', icon: FileText },
    { id: 'bhumi-mapi', label: 'Bhumi Mapi', icon: Ruler },
    { id: 'ai-assistant', label: 'Durga Cyber Expert', icon: MessageSquare },
    { id: 'cyber-model', label: 'दुर्गा साइबर एक्सपर्ट मॉडल', icon: Sparkles },
    { id: 'bhumi-expert', label: 'Durga Bhumi Mapi', icon: Maximize2 },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex overflow-hidden">
      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 80 }}
        className="glass border-r border-slate-200 flex flex-col z-50 relative"
      >
        <div className="p-6 flex items-center justify-between">
          <div className={cn("flex items-center gap-3 overflow-hidden", !isSidebarOpen && "hidden")}>
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-blue-200 shrink-0">
              <Sparkles size={18} />
            </div>
            <span className="font-bold text-slate-900 truncate text-lg">दुर्गा साइबर AI</span>
          </div>
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-2 py-4">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTool(item.id as ActiveTool)}
              className={cn(
                "w-full flex items-center gap-3 p-3 rounded-xl transition-all group relative",
                activeTool === item.id 
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-200" 
                  : "text-slate-500 hover:bg-slate-100"
              )}
            >
              <item.icon size={20} className={cn("shrink-0", activeTool === item.id ? "text-white" : "group-hover:text-blue-600")} />
              {isSidebarOpen && (
                <span className="font-bold text-sm truncate">{item.label}</span>
              )}
              {!isSidebarOpen && activeTool === item.id && (
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-white rounded-l-full" />
              )}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <button className="w-full flex items-center gap-3 p-3 text-slate-500 hover:bg-slate-100 rounded-xl transition-all">
            <Settings size={20} />
            {isSidebarOpen && <span className="font-bold text-sm">Settings</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        {/* Top Bar */}
        <header className="h-16 border-b border-slate-200 bg-white/50 backdrop-blur-md px-8 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-slate-400 font-medium">Tools</span>
            <ChevronRight size={14} className="text-slate-300" />
            <span className="text-slate-900 font-bold">
              {navItems.find(i => i.id === activeTool)?.label}
            </span>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex -space-x-2">
              {[1, 2, 3].map(i => (
                <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-200 overflow-hidden">
                  <img src={`https://i.pravatar.cc/150?u=${i}`} alt="user" referrerPolicy="no-referrer" />
                </div>
              ))}
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTool}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              {activeTool === 'pdf-merge' && <PdfMergeTool />}
              {activeTool === 'bhumi-mapi' && <BhumiMapiTool />}
              {activeTool === 'ai-assistant' && <AiAssistant />}
              {activeTool === 'cyber-model' && <DurgaCyberModel />}
              {activeTool === 'bhumi-expert' && (
                <div className="flex flex-col items-center justify-center h-full text-center space-y-6">
                  <div className="w-24 h-24 bg-blue-600 rounded-3xl flex items-center justify-center text-white shadow-xl shadow-blue-200">
                    <Maximize2 size={48} />
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-3xl font-bold text-slate-900">Durga Bhumi Mapi</h2>
                    <p className="text-slate-500 max-w-md mx-auto">
                      You are about to open the advanced land mapping suite. 
                      This tool will open in the current tab. Use your browser's back button to return here.
                    </p>
                  </div>
                  <div className="flex flex-col gap-3 w-full max-w-xs">
                    <button 
                      onClick={handleRedirect}
                      disabled={isRedirecting}
                      className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
                    >
                      {isRedirecting ? <Loader2 size={20} className="animate-spin" /> : <Maximize2 size={20} />}
                      Launch Durga Bhumi Mapi
                    </button>
                    <button 
                      onClick={() => setActiveTool('dashboard')}
                      className="w-full py-4 bg-white text-slate-600 border border-slate-200 rounded-2xl font-bold hover:bg-slate-50 transition-all"
                    >
                      Back to Dashboard
                    </button>
                  </div>
                </div>
              )}
              {activeTool === 'dashboard' && (
                <div className="flex flex-col items-center justify-center h-full text-center space-y-6">
                  <div className="w-24 h-24 bg-blue-100 rounded-3xl flex items-center justify-center text-blue-600 shadow-xl shadow-blue-50">
                    <LayoutDashboard size={48} />
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-3xl font-bold text-slate-900">Welcome to Your Durga Cyber AI Dashboard</h2>
                    <p className="text-slate-500 max-w-md mx-auto">
                      All your professional tools in one place. Switch between them using the sidebar on the left.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-6xl">
                    <button onClick={() => setActiveTool('pdf-merge')} className="p-6 glass rounded-2xl hover:border-blue-500 transition-all text-left space-y-3 group">
                      <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all">
                        <FileText size={20} />
                      </div>
                      <h3 className="font-bold text-slate-900">PDF Master Pro</h3>
                      <p className="text-xs text-slate-500">Merge, reorder, and compress PDF files offline.</p>
                    </button>
                    <button onClick={() => setActiveTool('bhumi-mapi')} className="p-6 glass rounded-2xl hover:border-blue-500 transition-all text-left space-y-3 group">
                      <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all">
                        <Ruler size={20} />
                      </div>
                      <h3 className="font-bold text-slate-900">Bhumi Mapi</h3>
                      <p className="text-xs text-slate-500">Professional land measurement & conversion.</p>
                    </button>
                    <button onClick={() => setActiveTool('ai-assistant')} className="p-6 glass rounded-2xl hover:border-blue-500 transition-all text-left space-y-3 group">
                      <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-600 group-hover:bg-blue-600 group-hover:text-white transition-all">
                        <MessageSquare size={20} />
                      </div>
                      <h3 className="font-bold text-slate-900">Durga Cyber Expert</h3>
                      <p className="text-xs text-slate-500">Deep Research High Power AI Machine.</p>
                    </button>
                    <button onClick={() => setActiveTool('cyber-model')} className="p-6 glass rounded-2xl hover:border-orange-500 transition-all text-left space-y-3 group">
                      <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center text-orange-600 group-hover:bg-orange-600 group-hover:text-white transition-all">
                        <Sparkles size={20} />
                      </div>
                      <h3 className="font-bold text-slate-900">दुर्गा साइबर एक्सपर्ट मॉडल</h3>
                      <p className="text-xs text-slate-500">जमीन और सरकारी काम का डिजिटल सहायक।</p>
                    </button>
                    <button 
                      onClick={() => setActiveTool('bhumi-expert')} 
                      className="p-6 glass rounded-2xl hover:border-blue-500 transition-all text-left space-y-3 group relative overflow-hidden"
                    >
                      <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all">
                        <Maximize2 size={20} />
                      </div>
                      <h3 className="font-bold text-slate-900">Durga Bhumi Mapi</h3>
                      <p className="text-xs text-slate-500">Advanced mapping & survey suite (Online).</p>
                      <div className="pt-2">
                        <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white text-[10px] font-black uppercase tracking-wider rounded-lg group-hover:bg-blue-700 transition-colors">
                          भूमि मापी टूल खोलें
                          <ChevronRight size={12} />
                        </span>
                      </div>
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
