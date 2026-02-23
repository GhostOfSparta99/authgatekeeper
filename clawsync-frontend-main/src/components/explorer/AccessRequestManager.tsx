import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Check, X, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

interface AccessRequest {
    id: number;
    file_path: string;
    request_time: string;
    status: 'pending' | 'approved' | 'denied';
    device_id?: string;
}

export function AccessRequestManager() {
    const [requests, setRequests] = useState<AccessRequest[]>([]);
    const [isOpen, setIsOpen] = useState(false);

    const fetchRequests = async () => {
        const { data } = await supabase
            .from('access_requests')
            .select('*')
            .eq('status', 'pending')
            .order('request_time', { ascending: false });

        if (data) setRequests(data as AccessRequest[]);
    };

    useEffect(() => {
        fetchRequests();

        const channel = supabase
            .channel('access_requests_manager')
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'access_requests',
                    filter: 'status=eq.pending'
                },
                (payload) => {
                    const newRequest = payload.new as AccessRequest;
                    toast.message('Access Request Received', {
                        description: `Request for: ${newRequest.file_path}`,
                        icon: <ShieldAlert className="h-4 w-4 text-orange-500" />
                    });
                    setRequests(prev => [newRequest, ...prev]);
                    setIsOpen(true);
                }
            )
            .on(
                'postgres_changes',
                {
                    event: 'UPDATE',
                    schema: 'public',
                    table: 'access_requests'
                },
                () => {
                    fetchRequests();
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, []);

    const handleAction = async (request: AccessRequest, action: 'approved' | 'denied') => {
        try {
            // 1. Update request status
            const { error: reqError } = await supabase
                .from('access_requests')
                .update({ status: action })
                .eq('id', request.id);

            if (reqError) throw reqError;

            // 2. If approved, unlock the file
            if (action === 'approved') {
                // We need to match by file_path since file_id might be unreliable if files are re-scanned
                /* 
                   Note: In a perfect world we use file_id. 
                   But to be robust, let's update by path as well just in case.
                */
                const { error: fileError } = await supabase
                    .from('file_permissions')
                    .update({ accessible: true })
                    .eq('file_path', request.file_path);

                if (fileError) {
                    console.error("Failed to unlock file in permissions table", fileError);
                    toast.error("Request updated, but failed to unlock file automatically.");
                    return;
                }
                toast.success("Access Granted & File Unlocked");
            } else {
                toast.info("Request Denied");
            }

            // Optimistic update
            setRequests(prev => prev.filter(r => r.id !== request.id));

        } catch (error) {
            console.error(error);
            toast.error("Failed to process request");
        }
    };

    if (requests.length === 0) return null;

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2 pointer-events-none">
            <div className="pointer-events-auto">
                <Button
                    onClick={() => setIsOpen(!isOpen)}
                    variant={isOpen ? "secondary" : "default"}
                    className="rounded-full shadow-lg relative"
                >
                    <Bell className="h-4 w-4 mr-2" />
                    Requests
                    <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] text-white">
                        {requests.length}
                    </span>
                </Button>
            </div>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="w-80 bg-background/95 backdrop-blur-md border border-border/50 rounded-xl shadow-2xl overflow-hidden pointer-events-auto"
                    >
                        <div className="p-3 border-b border-border/50 bg-muted/30">
                            <h3 className="font-semibold text-sm">Pending Access Requests</h3>
                        </div>

                        <div className="max-h-[300px] overflow-y-auto p-1">
                            {requests.map((req) => (
                                <div key={req.id} className="p-3 border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors">
                                    <div className="flex items-start gap-3 mb-2">
                                        <ShieldAlert className="h-4 w-4 text-orange-500 mt-0.5 shrink-0" />
                                        <div className="min-w-0">
                                            <p className="text-xs font-medium truncate break-all" title={req.file_path}>
                                                {req.file_path.split(/[/\\]/).pop()}
                                            </p>
                                            <p className="text-[10px] text-muted-foreground truncate" title={req.file_path}>
                                                {req.file_path}
                                            </p>
                                            <p className="text-[10px] text-muted-foreground mt-0.5">
                                                {new Date(req.request_time).toLocaleTimeString()}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex gap-2 justify-end">
                                        <Button size="sm" variant="outline" className="h-7 text-red-500 hover:text-red-600 hover:bg-red-50/10" onClick={() => handleAction(req, 'denied')}>
                                            Deny
                                        </Button>
                                        <Button size="sm" className="h-7 bg-emerald-500 hover:bg-emerald-600 text-white" onClick={() => handleAction(req, 'approved')}>
                                            <Check className="h-3 w-3 mr-1" /> Approve
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
