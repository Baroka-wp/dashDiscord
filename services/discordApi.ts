import { Member, Category, Command, AutoMessage, Channel } from '../types';

// --- MOCK DATABASE ---
// In a real application, this data would live on a server database.

let members: Member[] = [
  { id: '1', name: 'AdminUser', avatar: 'https://picsum.photos/id/1005/48/48', status: 'online', role: 'Admin' },
  { id: '2', name: 'ModBot', avatar: 'https://picsum.photos/id/1025/48/48', status: 'online', role: 'Bot' },
  { id: '3', name: 'JaneDoe', avatar: 'https://picsum.photos/id/237/48/48', status: 'idle', role: 'Member' },
  { id: '4', name: 'JohnSmith', avatar: 'https://picsum.photos/id/10/48/48', status: 'dnd', role: 'Member' },
  { id: '5', name: 'OfflineUser', avatar: 'https://picsum.photos/id/1/48/48', status: 'offline', role: 'Member' },
];

let categories: Category[] = [
    { id: 'cat1', name: 'Général', channels: [
        { id: 'chan1', name: 'bienvenue', type: 'text' },
        { id: 'chan2', name: 'annonces', type: 'text' },
    ]},
    { id: 'cat2', name: 'Discussion', channels: [
        { id: 'chan3', name: 'blabla', type: 'text' },
        { id: 'chan4', name: 'gaming', type: 'text' },
        { id: 'chan5', name: 'Vocal - Chill', type: 'voice' },
    ]},
];

let commands: Command[] = [
    { id: 'cmd1', name: '!ping', description: 'Vérifie la latence du bot.', usage: '!ping' },
    { id: 'cmd2', name: '!kick', description: 'Expulse un membre.', usage: '!kick @membre [raison]' },
];

let autoMessages: AutoMessage[] = [
    { id: 'msg1', trigger: 'bonjour', response: 'Bonjour ! Bienvenue sur le serveur !' },
];

// --- MOCK API FUNCTIONS ---
// These functions simulate network calls to a backend.

const simulateDelay = (ms: number) => new Promise(res => setTimeout(res, ms));

export const discordApi = {
  fetchServerData: async () => {
    await simulateDelay(800); // Simulate network latency
    return Promise.resolve({
      members: [...members],
      categories: [...categories],
      commands: [...commands],
      autoMessages: [...autoMessages],
    });
  },

  createCategory: async (name: string): Promise<Category> => {
    await simulateDelay(300);
    const newCategory: Category = {
      id: `cat${Date.now()}`,
      name,
      channels: []
    };
    categories = [...categories, newCategory];
    return Promise.resolve(newCategory);
  },

  deleteCategory: async (id: string): Promise<void> => {
    await simulateDelay(300);
    categories = categories.filter(c => c.id !== id);
    return Promise.resolve();
  },
  
  createChannel: async (categoryId: string, name: string, type: 'text' | 'voice'): Promise<Channel> => {
    await simulateDelay(300);
    const newChannel: Channel = {
      id: `chan${Date.now()}`,
      name,
      type
    };
    categories = categories.map(cat => 
        cat.id === categoryId ? { ...cat, channels: [...cat.channels, newChannel] } : cat
    );
    return Promise.resolve(newChannel);
  },

  deleteChannel: async (categoryId: string, channelId: string): Promise<void> => {
    await simulateDelay(300);
    categories = categories.map(cat => 
        cat.id === categoryId ? { ...cat, channels: cat.channels.filter(ch => ch.id !== channelId) } : cat
    );
    return Promise.resolve();
  },

  kickMember: async (id: string): Promise<void> => {
    await simulateDelay(400);
    members = members.filter(m => m.id !== id);
    return Promise.resolve();
  },
  
  createAutoMessage: async (trigger: string, response: string): Promise<AutoMessage> => {
    await simulateDelay(300);
    const newAutoMessage: AutoMessage = {
      id: `msg${Date.now()}`,
      trigger,
      response
    };
    autoMessages = [...autoMessages, newAutoMessage];
    return Promise.resolve(newAutoMessage);
  },
  
  deleteAutoMessage: async (id: string): Promise<void> => {
    await simulateDelay(300);
    autoMessages = autoMessages.filter(msg => msg.id !== id);
    return Promise.resolve();
  },
};
