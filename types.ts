
export interface Member {
  id: string;
  name: string;
  avatar: string;
  status: 'online' | 'idle' | 'dnd' | 'offline';
  role: string;
}

export interface Channel {
  id: string;
  name: string;
  type: 'text' | 'voice';
}

export interface Category {
  id: string;
  name: string;
  channels: Channel[];
}

export interface Command {
  id: string;
  name: string;
  description: string;
  usage: string;
}

export interface AutoMessage {
  id: string;
  trigger: string;
  response: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
}
