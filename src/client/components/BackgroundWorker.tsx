import { createSignal, onCleanup, Show } from 'solid-js';
import './BackgroundWorker.css';

interface WorkerStatus {
    state: string; // 0=Pending, 1=Running, 2=Successful, 3=Failed, 4=Cancelled
    percent_complete: number;
    message: string;
    result: string;
    updated_on: string;
}

export function BackgroundWorker() {
    const [trackerId, setTrackerId] = createSignal<string | null>(null);
    const [status, setStatus] = createSignal<WorkerStatus | null>(null);
    const [loading, setLoading] = createSignal(false);
    const [error, setError] = createSignal<string | null>(null);
    const [logs, setLogs] = createSignal<string[]>([]);
    
    let pollInterval: any;

    const startWorker = async () => {
        setLoading(true);
        setError(null);
        setLogs([]);
        setTrackerId(null);
        setStatus(null);

        try {
            const response = await fetch('/api/x_cmdb_explorer/bg_worker/start', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.error || 'Failed to start worker');
            }

            const data = await response.json();
            setTrackerId(data.trackerId);
            setLogs(prev => [...prev, `Worker started. Tracker ID: ${data.trackerId}`]);
            
            startPolling(data.trackerId);

        } catch (e: any) {
            setError(e.message);
            setLogs(prev => [...prev, `Error: ${e.message}`]);
        } finally {
            setLoading(false);
        }
    };

    const startPolling = (id: string) => {
        if (pollInterval) clearInterval(pollInterval);
        
        pollInterval = setInterval(async () => {
            try {
                const response = await fetch(`/api/x_cmdb_explorer/bg_worker/status/${id}`);
                if (!response.ok) throw new Error('Failed to fetch status');
                
                const data: WorkerStatus = await response.json();
                setStatus(data);
                
                if (data.message && (!logs().length || !logs()[logs().length-1].includes(data.message))) {
                    setLogs(prev => [...prev, `[${data.percent_complete}%] ${data.message}`]);
                }

                const state = parseInt(data.state as any);
                if (state === 2 || state === 3 || state === 4) {
                    clearInterval(pollInterval);
                    const finalStatus = state === 2 ? 'Completed' : state === 3 ? 'Failed' : 'Cancelled';
                    setLogs(prev => [...prev, `Process finished: ${finalStatus}`]);
                }
            } catch (e: any) {
                console.error("Polling error", e);
            }
        }, 2000);
    };

    onCleanup(() => {
        if (pollInterval) clearInterval(pollInterval);
    });

    return (
        <div class="background-worker-container">
            <header>
                <h2>Background Worker Demo</h2>
                <p>Start a long-running background process and monitor its progress in real-time using GlideExecutionTracker.</p>
            </header>

            <div class="worker-controls">
                <now-card>
                    <div slot="header">
                        <h4>Control Panel</h4>
                    </div>
                    <div slot="body">
                        <p>Click the button below to launch the background process.</p>
                        <div class="action-area">
                            <now-button 
                                label={loading() ? "Starting..." : "Start Background Task"} 
                                variant="primary" 
                                size="lg"
                                icon="bolt-fill"
                                disabled={loading() || (status() && parseInt(status()!.state as any) === 1)}
                                onClick={startWorker}
                            />
                        </div>
                    </div>
                </now-card>

                <Show when={status()}>
                    <now-card>
                        <div slot="header">
                            <h4>Progress Monitor</h4>
                        </div>
                        <div slot="body">
                            <div class="status-details">
                                <div class="status-row">
                                    <span class="label">Status:</span>
                                    <span class="value">
                                        <now-badge 
                                            label={
                                                status()?.state === '0' ? 'Pending' :
                                                status()?.state === '1' ? 'Running' :
                                                status()?.state === '2' ? 'Success' :
                                                status()?.state === '3' ? 'Failed' : 'Cancelled'
                                            } 
                                            status={
                                                status()?.state === '1' ? 'info' :
                                                status()?.state === '2' ? 'success' :
                                                status()?.state === '3' ? 'error' : 'neutral'
                                            } 
                                        />
                                    </span>
                                </div>
                                <div class="status-row">
                                    <span class="label">Message:</span>
                                    <span class="value">{status()?.message}</span>
                                </div>
                            </div>
                            
                            <div class="progress-bar-container">
                                <div class="progress-bar-wrapper">
                                    <div 
                                        class="progress-fill" 
                                        style={{ width: `${status()?.percent_complete}%` }}
                                    ></div>
                                </div>
                                <span class="progress-text">{status()?.percent_complete}%</span>
                            </div>
                        </div>
                    </now-card>
                </Show>
            </div>

            <Show when={logs().length > 0}>
                <div class="logs-section">
                    <h3>Execution Logs</h3>
                    <div class="logs-window">
                        {logs().map((log, index) => (
                            <div class="log-entry">
                                <span class="log-time">{new Date().toLocaleTimeString()}</span>
                                <span class="log-message">{log}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </Show>
            
            <Show when={error()}>
                <now-alert 
                    severity="error" 
                    title="Error" 
                    message={error()!} 
                />
            </Show>
        </div>
    );
}
