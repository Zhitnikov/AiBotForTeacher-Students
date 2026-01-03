export interface Message {
    role: 'user' | 'model';
    text: string;
}

export interface Attachment {
    name: string;
    type: string;
    content: string;
}

export interface ChatSession {
    id: string;
    title: string;
    messages: Message[];
    date: number;
}
