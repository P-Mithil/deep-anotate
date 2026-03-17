import React, { useEffect, useState } from 'react';
import { supabase } from '../supabase';
import { ExternalLink, Video, Image as ImageIcon, Mic, FileText, Calendar, Database } from 'lucide-react';

const Submissions = () => {
    const [submissions, setSubmissions] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchSubmissions = async () => {
        const { data, error } = await supabase
            .from('submissions')
            .select('*, tasks(title, type, description)')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching submissions:', error);
        } else {
            setSubmissions(data || []);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchSubmissions();

        const channel = supabase
            .channel('submissions-channel')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'submissions' }, () => {
                fetchSubmissions();
            })
            .subscribe();

        return () => supabase.removeChannel(channel);
    }, []);

    const getTypeDetails = (type) => {
        switch (type) {
            case 'video': return { icon: <Video className="w-4 h-4" />, color: 'bg-purple-500/10 text-purple-400 border-purple-500/20' };
            case 'audio': return { icon: <Mic className="w-4 h-4" />, color: 'bg-blue-500/10 text-blue-400 border-blue-500/20' };
            case 'image': return { icon: <ImageIcon className="w-4 h-4" />, color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' };
            case 'text': return { icon: <FileText className="w-4 h-4" />, color: 'bg-orange-500/10 text-orange-400 border-orange-500/20' };
            default: return { icon: <FileText className="w-4 h-4" />, color: 'bg-gray-500/10 text-gray-400 border-gray-500/20' };
        }
    };

    const formatDate = (timestamp) => {
        if (!timestamp) return 'Just now';
        return new Date(timestamp).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-3">
                    <div className="p-3 rounded-2xl bg-indigo-600/20 text-indigo-400">
                        <Database className="w-6 h-6" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold">Recent Submissions</h2>
                        <p className="text-sm text-gray-400">Manage and view incoming data entries</p>
                    </div>
                </div>
                <div className="bg-indigo-600/10 px-4 py-2 rounded-full border border-indigo-500/20 text-xs font-bold text-indigo-400 flex items-center space-x-2">
                    <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                    <span>Live Updates</span>
                </div>
            </div>

            {loading ? (
                <div className="glass-card p-12 text-center text-gray-400">
                    <div className="w-10 h-10 border-2 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mx-auto mb-4" />
                    <p>Syncing with database...</p>
                </div>
            ) : submissions.length === 0 ? (
                <div className="glass-card p-12 text-center text-gray-400">
                    <Database className="w-12 h-12 mx-auto mb-4 opacity-20" />
                    <p>No submissions found yet.</p>
                </div>
            ) : (
                <div className="glass-card overflow-hidden border border-white/5">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-white/5 bg-white/5">
                                    <th className="px-6 py-5 font-semibold text-gray-400 text-sm uppercase tracking-wider uppercase">Source Task</th>
                                    <th className="px-6 py-5 font-semibold text-gray-400 text-sm uppercase tracking-wider uppercase">Media Type</th>
                                    <th className="px-6 py-5 font-semibold text-gray-400 text-sm uppercase tracking-wider uppercase text-center">Data Content</th>
                                    <th className="px-6 py-5 font-semibold text-gray-400 text-sm uppercase tracking-wider uppercase text-right">Captured At</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {submissions.map((sub) => {
                                    const { icon, color } = getTypeDetails(sub.tasks?.type);
                                    return (
                                        <tr key={sub.id} className="hover:bg-white/[0.02] transition-colors group">
                                            <td className="px-6 py-6">
                                                <div className="font-bold text-gray-200 group-hover:text-white transition-colors">
                                                    {sub.tasks?.title || 'Untitled Task'}
                                                </div>
                                                <div className="text-xs text-gray-500 mt-1 line-clamp-1 max-w-[200px]">
                                                    {sub.tasks?.description || 'No description provided'}
                                                </div>
                                            </td>
                                            <td className="px-6 py-6">
                                                <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full border ${color} text-xs font-bold uppercase tracking-wider`}>
                                                    {icon}
                                                    <span>{sub.tasks?.type || 'Unknown'}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-6 font-medium">
                                                <div className="flex flex-col items-center space-y-2">
                                                    {sub.text_content && (
                                                        <span className="text-gray-300 italic text-sm bg-black/20 px-3 py-1 rounded-lg border border-white/5">
                                                            "{sub.text_content}"
                                                        </span>
                                                    )}
                                                    {sub.file_url && (
                                                        <a
                                                            href={sub.file_url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="inline-flex items-center space-x-2 text-indigo-400 hover:text-indigo-300 bg-indigo-400/10 px-4 py-2 rounded-xl transition-all hover:scale-105 border border-indigo-400/20"
                                                        >
                                                            <ExternalLink className="w-3.5 h-3.5" />
                                                            <span className="text-xs font-bold uppercase">View Media Assets</span>
                                                        </a>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-6 text-right">
                                                <div className="flex items-center justify-end space-x-2 text-gray-400 text-sm">
                                                    <Calendar className="w-3.5 h-3.5 opacity-50" />
                                                    <span>{formatDate(sub.created_at)}</span>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Submissions;
