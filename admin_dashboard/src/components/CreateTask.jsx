import React, { useState } from 'react';
import axios from 'axios';
import { Send, Type, AlignLeft, Layers } from 'lucide-react';

const CreateTask = () => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [type, setType] = useState('image');
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState({ type: '', message: '' });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setStatus({ type: '', message: '' });

        try {
            await axios.post(`${import.meta.env.VITE_BACKEND_URL}/task`, {
                title,
                description,
                type
            });
            setStatus({ type: 'success', message: 'Task created successfully!' });
            setTitle('');
            setDescription('');
            setType('image');
        } catch (error) {
            console.error('Error creating task:', error);
            setStatus({ type: 'error', message: 'Failed to create task.' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-xl mx-auto">
            <div className="glass-card p-8 animate-fade-in">
                <div className="flex items-center space-x-3 mb-8">
                    <div className="p-3 rounded-2xl bg-indigo-600/20 text-indigo-400">
                        <Layers className="w-6 h-6" />
                    </div>
                    <h2 className="text-2xl font-bold">Create New Task</h2>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2 flex items-center space-x-2">
                            <Type className="w-4 h-4" />
                            <span>Task Title</span>
                        </label>
                        <input
                            type="text"
                            placeholder="e.g., Collect photos of trees"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="premium-input w-full p-3 rounded-xl focus:ring-2 focus:ring-indigo-500/50"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2 flex items-center space-x-2">
                            <AlignLeft className="w-4 h-4" />
                            <span>Description</span>
                        </label>
                        <textarea
                            placeholder="Describe what data needs to be collected..."
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="premium-input w-full p-3 rounded-xl min-h-[120px]"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2">Media Type</label>
                        <select
                            value={type}
                            onChange={(e) => setType(e.target.value)}
                            className="premium-input w-full p-3 rounded-xl appearance-none"
                        >
                            <option value="image">Image Attachment</option>
                            <option value="video">Video Recording</option>
                            <option value="audio">Voice Note</option>
                            <option value="text">Plain Text Response</option>
                        </select>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className={`premium-button w-full py-4 rounded-xl font-bold flex items-center justify-center space-x-2 ${
                            loading ? 'opacity-70 cursor-not-allowed' : ''
                        }`}
                    >
                        {loading ? (
                            <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                        ) : (
                            <>
                                <Send className="w-5 h-5" />
                                <span>Dispatch Task</span>
                            </>
                        )}
                    </button>

                    {status.message && (
                        <div className={`p-4 rounded-xl text-center text-sm ${
                            status.type === 'success' 
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                                : 'bg-red-500/10 text-red-400 border border-red-500/20'
                        }`}>
                            {status.message}
                        </div>
                    )}
                </form>
            </div>
        </div>
    );
};

export default CreateTask;
