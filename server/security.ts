import path from 'path';

const ALLOWED_EXTENSIONS = [
    '.html', '.css', '.js', '.ts', '.tsx', '.jsx', '.json',
    '.txt', '.md', '.svg', '.png', '.jpg', '.jpeg', '.gif', '.zip'
];

export const validateFileSafety = (fileName: string, content?: Buffer): { status: 'allow' | 'ignore' | 'deny'; reason?: string } => {
    const ext = path.extname(fileName).toLowerCase();

    if (!ALLOWED_EXTENSIONS.includes(ext)) {
        return { status: 'ignore', reason: `Файл ${ext} проигнорирован (не в списке разрешенных).` };
    }

    if (content && content.length > 10 * 1024 * 1024) { // 10MB
        return { status: 'deny', reason: 'Файл слишком большой (макс. 10МБ).' };
    }

    if (content && ['.js', '.ts', '.html', '.php'].includes(ext)) {
        const textContent = content.toString('utf8').toLowerCase();
        const dangerousPatterns = [
            'child_process', 'spawn(', 'powershell', 'cmd.exe', 'rm -rf', 'format c:'
        ];

        for (const pattern of dangerousPatterns) {
            if (textContent.includes(pattern)) {
                return { status: 'deny', reason: `Обнаружена опасная команда: "${pattern}".` };
            }
        }
    }

    return { status: 'allow' };
};