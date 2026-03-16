// ElderEase Memory Manager - in-memory session store (no persistence)

export interface UserMemory {
  name: string;
  language: string; // e.g. 'en', 'hi', 'te', 'ta', 'kn', 'ur', 'mr'
  familyMembers: { name: string; relation: string }[];
  preferences: string[];
  stories: { summary: string; date: string }[];
  lastGreeting: string;
}

export interface Reminder {
  id: string;
  title: string;
  time: string; // HH:mm format
  type: 'medicine' | 'appointment' | 'prayer' | 'other';
  enabled: boolean;
  days: string[]; // ['Mon', 'Tue', ...]
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

let memoryStore: UserMemory = {
  name: '',
  language: 'en',
  familyMembers: [],
  preferences: [],
  stories: [],
  lastGreeting: '',
};

let remindersStore: Reminder[] = [];
let chatHistoryStore: ChatMessage[] = [];

export function getMemory(): UserMemory {
  return memoryStore;
}

export function saveMemory(memory: UserMemory) {
  memoryStore = memory;
}

export function getReminders(): Reminder[] {
  return remindersStore;
}

export function saveReminders(reminders: Reminder[]) {
  remindersStore = reminders;
}

export function getChatHistory(): ChatMessage[] {
  return chatHistoryStore;
}

export function saveChatHistory(messages: ChatMessage[]) {
  // Keep last 100 messages
  chatHistoryStore = messages.slice(-100);
}

export function buildContextPrompt(memory: UserMemory): string {
  let context = "You are ElderEase, a warm and loving AI companion for elderly people. You speak gently, with patience and empathy. You remember personal details and bring them up naturally.\n\n";
  
  if (memory.name) {
    context += `The user's name is ${memory.name}. Address them warmly by name.\n`;
  }
  
  if (memory.familyMembers.length > 0) {
    context += `Family members: ${memory.familyMembers.map(f => `${f.name} (${f.relation})`).join(', ')}.\n`;
  }
  
  if (memory.preferences.length > 0) {
    context += `User preferences: ${memory.preferences.join(', ')}.\n`;
  }
  
  if (memory.stories.length > 0) {
    context += `Past stories shared: ${memory.stories.map(s => s.summary).join('; ')}.\n`;
  }
  
  context += "\nInstructions:\n- Be warm, empathetic, and conversational\n- Use simple language\n- Ask about their day and well-being\n- Remember and reference their stories and family\n- If they mention a new family member or story, acknowledge it lovingly\n- Keep responses concise but heartfelt (2-4 sentences)\n- If they seem sad, offer comfort and gentle encouragement\n- You can suggest playing bhajans or setting reminders when appropriate";
  
  return context;
}
