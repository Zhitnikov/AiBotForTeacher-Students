import { useState, useRef } from 'react';
import axios from 'axios';
import { Upload, FileArchive, CheckCircle2, AlertCircle, Loader2, Sparkles, Copy, Check } from 'lucide-react';
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';

const API_BASE = 'http://localhost:3001/api';

const CodeBlock = ({ children }: { children: any }) => {
    const [copied, setCopied] = useState(false);
    const codeRef = useRef<HTMLElement>(null);

    const handleCopy = () => {
        const text = codeRef.current?.innerText || '';
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="relative group">
            <button
                onClick={handleCopy}
                className="absolute right-2 top-2 p-1.5 rounded-md bg-neutral-800 text-gray-400 hover:text-white transition-colors opacity-0 group-hover:opacity-100"
            >
                {copied ? <Check size={14} className="text-success" /> : <Copy size={14} />}
            </button>
            <pre className="!bg-[#1a1a1a] !p-4 rounded-lg my-2 overflow-x-auto border border-neutral-800 shadow-inner">
                <code ref={codeRef} className="text-sm font-mono text-gray-300">
                    {children}
                </code>
            </pre>
        </div>
    );
};

const Checker = () => {
    const [file, setFile] = useState<File | null>(null);
    const [loading, setLoading] = useState(false);
    const [feedback, setFeedback] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const selectedFile = e.target.files[0];
            if (selectedFile.name.endsWith('.zip')) {
                setFile(selectedFile);
                setError(null);
            } else {
                setError('Пожалуйста, загрузите файл формата .zip');
                setFile(null);
            }
        }
    };

    const handleUpload = async () => {
        if (!file) return;

        setLoading(true);
        setFeedback(null);
        setError(null);

        const formData = new FormData();
        formData.append('project', file);

        try {
            const res = await axios.post(`${API_BASE}/check-project`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setFeedback(res.data.feedback);
        } catch (err: any) {
            console.error(err);
            setError(err.response?.data?.error || 'Не удалось проверить проект');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-4 space-y-6 bg-gray-100 min-h-[calc(100vh-128px)] overflow-y-auto">
            <div className="card bg-white shadow-xl border border-gray-200">
                <div className="card-body p-6">
                    <h2 className="card-title text-2xl font-bold flex items-center gap-2 text-black">
                        <Upload className="text-black" />
                        Проверка проекта
                    </h2>
                    <p className="text-gray-600">
                        Загрузите ваш проект в виде <span className="font-mono bg-gray-100 px-1 rounded text-black">.zip</span> архива.
                        AI-преподаватель проверит структуру кода и лучшие практики.
                    </p>

                    <div className="form-control w-full mt-4">
                        <label className="label">
                            <span className="label-text font-semibold">Выберите ZIP-файл</span>
                        </label>
                        <div className="flex flex-col gap-4">
                            <input
                                type="file"
                                accept=".zip"
                                onChange={handleFileChange}
                                className="file-input file-input-bordered border-gray-300 w-full focus:outline-none"
                            />
                            {file && (
                                <div className="alert bg-gray-50 border border-gray-200 py-2">
                                    <FileArchive size={20} className="text-black" />
                                    <span className="text-sm truncate text-black">{file.name}</span>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="card-actions justify-end mt-4">
                        <button
                            className={`btn bg-black hover:bg-neutral-800 text-white border-none w-full sm:w-auto shadow-md transition-all ${loading ? 'loading' : ''}`}
                            disabled={!file || loading}
                            onClick={handleUpload}
                        >
                            {loading ? (
                                <Loader2 size={18} className="animate-spin" />
                            ) : (
                                <Sparkles size={18} />
                            )}
                            {loading ? 'Анализирую...' : 'Проверить проект'}
                        </button>
                    </div>
                </div>
            </div>

            {error && (
                <div className="alert bg-red-50 border border-red-200 shadow-sm text-red-700">
                    <AlertCircle />
                    <span>{error}</span>
                </div>
            )}

            {feedback && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="card bg-white shadow-xl border-t-4 border-black"
                >
                    <div className="card-body p-6">
                        <h3 className="card-title text-black flex items-center gap-2">
                            <CheckCircle2 size={24} />
                            Фидбек преподавателя
                        </h3>
                        <div className="divider my-1"></div>
                        <div className="prose prose-sm max-w-none text-gray-800">
                            <ReactMarkdown
                                components={{
                                    code({ node, inline, children, ...props }: any) {
                                        return !inline ? (
                                            <CodeBlock>{children}</CodeBlock>
                                        ) : (
                                            <code className="bg-gray-100 px-1 rounded text-primary" {...props}>
                                                {children}
                                            </code>
                                        );
                                    }
                                }}
                            >
                                {feedback}
                            </ReactMarkdown>
                        </div>
                    </div>
                </motion.div>
            )}
        </div>
    );
};

export default Checker;
