import React, { useState, useEffect } from 'react';
import { Brain, X, Shield, Play, Pause, ChevronRight, AlertCircle, CheckCircle2 } from 'lucide-react';

const App: React.FC = () => {
    const [isOpen, setIsOpen] = useState(true);
    const [status, setStatus] = useState<'idle' | 'working' | 'waiting' | 'stopped'>('idle');
    const [thought, setThought] = useState('Ready to assist you...');
    const [logs, setLogs] = useState<string[]>([]);
    const [pendingPermission, setPendingPermission] = useState<{ action: string, description: string } | null>(null);

    useEffect(() => {
        const channel = new BroadcastChannel('mozilla-agent-bridge');
        channel.onmessage = (event) => {
            const { type, content, data } = event.data;
            if (type === 'thought') {
                setThought(content);
                setStatus('working');
            } else if (type === 'action') {
                setLogs(prev => [...prev.slice(-4), content]);
            } else if (type === 'status') {
                setStatus(content);
            } else if (type === 'request_permission') {
                setPendingPermission({ action: content, description: data.description });
                setStatus('waiting');
            }
        };
        return () => channel.close();
    }, []);

    const handleStop = () => {
        const channel = new BroadcastChannel('mozilla-agent-bridge');
        channel.postMessage({ type: 'stop' });
        channel.close();
        setStatus('stopped');
        setThought('Agent execution halted.');
    };

    const grantPermission = (granted: boolean) => {
        const channel = new BroadcastChannel('mozilla-agent-bridge');
        channel.postMessage({ type: 'permission_response', granted, action: pendingPermission?.action });
        channel.close();
        setPendingPermission(null);
        setStatus(granted ? 'working' : 'idle');
    };

    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-6 right-6 p-4 bg-blue-600 text-white rounded-full shadow-2xl hover:bg-blue-700 transition-all duration-300 animate-bounce z-[9999]"
            >
                <Brain size={24} />
            </button>
        );
    }

    return (
        <div className="agent-hud-container fixed top-6 right-6 w-80 bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl shadow-2xl overflow-hidden font-sans text-white z-[9999] animate-in fade-in slide-in-from-right-10 duration-500">
            <div className="p-4 flex items-center justify-between border-b border-white/10 bg-white/5">
                <div className="flex items-center gap-2">
                    <div className={`p-1.5 rounded-lg ${status === 'working' ? 'bg-blue-500 animate-pulse' : status === 'waiting' ? 'bg-amber-500 animate-pulse' : 'bg-green-500'}`}>
                        <Brain size={18} />
                    </div>
                    <span className="font-semibold text-sm tracking-tight">Mozilla Agent</span>
                </div>
                <button onClick={() => setIsOpen(false)} className="hover:bg-white/10 p-1 rounded-md transition-colors">
                    <X size={18} opacity={0.6} />
                </button>
            </div>

            <div className="p-4 space-y-4">
                {pendingPermission ? (
                    <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-xl space-y-3 animate-in zoom-in-95 duration-300">
                        <div className="flex items-center gap-2 text-amber-400 font-bold text-xs">
                            <AlertCircle size={14} /> PERMISSION REQUIRED
                        </div>
                        <p className="text-xs text-amber-100/80 leading-relaxed font-medium">
                            The agent wants to <span className="text-white font-bold underline decoration-amber-500">{pendingPermission.description}</span>.
                        </p>
                        <div className="flex gap-2">
                            <button
                                onClick={() => grantPermission(true)}
                                className="flex-1 py-2 bg-amber-500 hover:bg-amber-600 text-black font-bold text-[10px] rounded-lg transition-colors shadow-lg active:scale-95"
                            >
                                APPROVE
                            </button>
                            <button
                                onClick={() => grantPermission(false)}
                                className="flex-1 py-2 bg-white/10 hover:bg-white/20 text-white font-bold text-[10px] rounded-lg border border-white/10 active:scale-95"
                            >
                                DENY
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2 text-white/50 font-medium text-xs uppercase tracking-wider">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                            Agent Thought
                        </div>
                        <div className="leading-relaxed bg-white/5 p-3 rounded-xl border border-white/5 italic min-h-[60px]">
                            "{thought}"
                        </div>
                    </div>
                )}

                {logs.length > 0 && (
                    <div className="space-y-1">
                        <div className="text-[10px] text-white/30 uppercase tracking-widest font-bold">Recent Actions</div>
                        {logs.map((log, i) => (
                            <div key={i} className="flex items-center gap-2 text-[11px] text-white/60 bg-white/5 px-2 py-1 rounded-md border border-white/5">
                                <ChevronRight size={10} className="text-blue-400" />
                                {log}
                            </div>
                        ))}
                    </div>
                )}

                <div className="flex items-center justify-between gap-3 pt-2">
                    <button
                        onClick={handleStop}
                        className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-red-500/80 hover:bg-red-600 text-xs font-semibold rounded-xl transition-all shadow-lg active:scale-95"
                    >
                        <Pause size={14} /> STOP
                    </button>
                    <button className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-white/10 hover:bg-white/20 text-xs font-semibold rounded-xl transition-all border border-white/10 active:scale-95">
                        <Shield size={14} /> PERMISSIONS
                    </button>
                </div>
            </div>

            <div className="px-4 py-3 bg-white/5 border-t border-white/10 flex items-center justify-between text-[10px] text-white/40">
                <div className="flex items-center gap-1.5 ">
                    <div className={`w-1.5 h-1.5 rounded-full ${status === 'stopped' ? 'bg-red-400' : 'bg-green-400'}`}></div>
                    {status === 'stopped' ? 'Agent Neutralized' : 'Sovereign Mode Active'}
                </div>
                <span>v0.1.0</span>
            </div>
        </div>
    );
};

export default App;
