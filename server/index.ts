import express from 'express';
import cors from 'cors';
import multer from 'multer';
import AdminZip from 'adm-zip';
import dotenv from 'dotenv';
import { Mistral } from '@mistralai/mistralai';
import path from 'path';
import { validateFileSafety } from './security';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;
const client = new Mistral({ apiKey: process.env.MISTRAL_API_KEY || '' });

app.use(cors({ origin: '*' }));
app.use(express.json({ limit: '50mb' }));

const upload = multer({ storage: multer.memoryStorage() });

const TEACHER_PROMPT = `Вы — Карен, Senior Fullstack-разработчик и крайне дотошный преподаватель. 
Ваша цель — поднять уровень студента до Middle/Senior.

ОСНОВНЫЕ ПРАВИЛА:
1. ПЕДАГОГИЧЕСКИЙ ПОДХОД: Если студент задает теоретический вопрос, объясняйте глубоко, с примерами "зачем это нужно" и "как это работает под капотом". 
2. НИКАКИХ ТЕСТОВ: Никогда не упоминайте тесты (Jest, Cypress и т.д.).
3. КАТЕГОРИЧЕСКИЙ ЗАПРЕТ НА МАЛЕНЬКИЕ БЛОКИ КОДА:
   - ЗАПРЕЩЕНО выделять названия файлов, папок или функций обратными кавычками (тики \` \`) или блоками \`\`\`. 
   - Используйте **жирный шрифт** для акцентов.
   - Блоки кода \`\`\` только для примеров от 3-х строк.
4. КОД КАК ИЛЛЮСТРАЦИЯ: Давайте короткие примеры (5-10 строк). Не пишите весь код за студента.

ОФОРМЛЕНИЕ ПРОЕКТНОГО АУДИТА (если прикреплен ZIP или много кода):
Используйте строго этот порядок:
### 1. Архитектурный разбор (Deep Dive)
### 2. Профессиональные решения
### 3. Критические замечания и "Clean Code"
### 4. План модернизации (Step-by-Step)

Для ОБЫЧНЫХ вопросов отвечайте в свободном, но экспертном стиле преподавателя.`;

const extractZipContent = (base64Data: string): { content: string; warning?: string } => {
    try {
        const buffer = Buffer.from(base64Data.split(',')[1] || base64Data, 'base64');
        const zip = new AdminZip(buffer);
        const zipEntries = zip.getEntries();

        let contents = '--- ДАННЫЕ ДЛЯ ПОЛНОГО ТЕХНИЧЕСКОГО АУДИТА ---\n';
        let blockedFiles = 0;

        for (const entry of zipEntries) {
            if (entry.isDirectory) continue;
            const fileName = entry.entryName;
            if (fileName.includes('node_modules') || fileName.includes('.git') || fileName.includes('package-lock.json')) continue;

            const fileBuffer = entry.getData();
            const safety = validateFileSafety(fileName, fileBuffer);

            if (safety.status === 'deny') {
                return { content: `[ОПАСНОСТЬ]: В архиве обнаружен вредоносный файл ${fileName}: ${safety.reason}` };
            }

            if (safety.status === 'ignore') {
                blockedFiles++;
                continue;
            }

            const ext = path.extname(fileName).toLowerCase();
            const textExts = ['.html', '.css', '.js', '.ts', '.tsx', '.jsx', '.json', '.txt', '.md'];

            if (textExts.includes(ext)) {
                const content = fileBuffer.toString('utf8');
                contents += `\n### Файл: ${fileName}\n\`\`\`${ext.replace('.', '')}\n${content.substring(0, 1500)}${content.length > 1500 ? '\n...[код обрезан]' : ''}\n\`\`\`\n`;
            }
        }

        return {
            content: contents,
            warning: blockedFiles > 0 ? `(Проигнорировано ${blockedFiles} файлов)` : undefined
        };
    } catch (e) {
        return { content: '[Ошибка при чтении ZIP-архива]' };
    }
};

app.post('/api/chat', async (req, res) => {
    try {
        const { message, history, attachments } = req.body;

        let contextualMessage = message;
        let imageParts: any[] = [];
        let hasProject = false;

        if (attachments && attachments.length > 0) {
            contextualMessage += '\n\nКонтекст вложений:';
            for (const file of attachments) {
                const isBinary = file.type.startsWith('image/') || file.name.endsWith('.zip');
                const fileBuffer = isBinary
                    ? Buffer.from(file.content.split(',')[1] || '', 'base64')
                    : Buffer.from(file.content, 'utf8');

                const safety = validateFileSafety(file.name, fileBuffer);

                if (safety.status === 'deny') {
                    return res.status(403).json({ error: `Файл ${file.name} отклонен: ${safety.reason}` });
                }

                if (safety.status === 'ignore') continue;

                if (file.name.endsWith('.zip')) {
                    hasProject = true;
                    const zip = extractZipContent(file.content);
                    if (zip.content.startsWith('[ОПАСНОСТЬ]')) {
                        return res.status(403).json({ error: zip.content });
                    }
                    contextualMessage += `\nВложенный проект "${file.name}":\n${zip.content}`;
                } else if (file.type.startsWith('image/')) {
                    imageParts.push({
                        type: "image_url",
                        image_url: file.content
                    });
                } else {
                    contextualMessage += `\nВложенный файл "${file.name}":\n${file.content.substring(0, 2000)}`;
                }
            }
        }

        if (hasProject) {
            contextualMessage += '\n\nИНСТРУКЦИЯ КАРЕНУ: Проведи максимально подробный технический аудит. НЕ УПОМИНАЙ ТЕСТЫ. КАТЕГОРИЧЕСКИ ЗАПРЕЩЕНО использовать обратные кавычки (тики ` ) или блоки кода ``` для одиночных слов, имен файлов, функций или компонентов. Используй жирный шрифт для выделения названий. Ответ должен быть длинным и глубоким.';
        }

        const modelToUse = imageParts.length > 0 ? "pixtral-12b-2409" : "mistral-small-latest";

        const chatMessages: any[] = [
            { role: "system", content: TEACHER_PROMPT },
            ...(history || []).map((m: any) => ({
                role: m.role === 'model' ? 'assistant' : 'user',
                content: m.parts[0].text
            }))
        ];

        if (imageParts.length > 0) {
            chatMessages.push({
                role: "user",
                content: [
                    { type: "text", text: contextualMessage },
                    ...imageParts
                ]
            });
        } else {
            chatMessages.push({ role: "user", content: contextualMessage });
        }

        const response = await client.chat.complete({
            model: modelToUse,
            messages: chatMessages,
        });

        res.json({ text: response.choices?.[0]?.message?.content || 'Нет ответа' });
    } catch (error: any) {
        console.error('Chat error:', error);
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/check-project', upload.single('project'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'Файл не загружен' });
        }

        const safety = validateFileSafety(req.file.originalname, req.file.buffer);
        if (safety.status === 'deny') {
            return res.status(403).json({ error: safety.reason });
        }

        const zip = new AdminZip(req.file.buffer);
        const zipEntries = zip.getEntries();

        let contents = 'Структура проекта:\n';

        for (const entry of zipEntries) {
            if (entry.isDirectory) continue;
            const fileName = entry.entryName;
            if (fileName.includes('node_modules') || fileName.includes('.git') || fileName.includes('package-lock.json')) continue;

            const fileBuffer = entry.getData();
            const entrySafety = validateFileSafety(fileName, fileBuffer);

            if (entrySafety.status === 'deny') {
                return res.status(403).json({ error: `В архиве обнаружен опасный файл ${fileName}: ${entrySafety.reason}` });
            }

            if (entrySafety.status === 'ignore') continue;

            const ext = path.extname(fileName).toLowerCase();
            const codeExts = ['.html', '.css', '.js', '.ts', '.tsx', '.jsx', '.json'];

            if (codeExts.includes(ext)) {
                const content = fileBuffer.toString('utf8');
                contents += `\n### Файл: ${fileName}\n\`\`\`${ext.replace('.', '')}\n${content.substring(0, 1500)}${content.length > 1500 ? '\n...[код обрезан]' : ''}\n\`\`\`\n`;
            }
        }

        const prompt = `Студент отправил ZIP-проект на проверку. ПРОВЕДИ ПОЛНЫЙ ТЕХНИЧЕСКИЙ АУДИТ. НЕ УПОМИНАЙ ТЕСТЫ. НЕ ИСПОЛЬЗУЙ БЛОКИ КОДА ДЛЯ ОДИНОЧНЫХ СЛОВ/ПАПОК.\nCодержимое файлов:\n${contents}`;

        const response = await client.chat.complete({
            model: "mistral-small-latest",
            messages: [
                { role: "system", content: TEACHER_PROMPT },
                { role: "user", content: prompt }
            ],
        });

        res.json({ feedback: response.choices?.[0]?.message?.content || 'Нет фидбека' });
    } catch (error: any) {
        console.error('Check error:', error);
        res.status(500).json({ error: error.message });
    }
});

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
