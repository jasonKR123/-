
export enum Role {
  USER = 'user',
  MODEL = 'model'
}

export interface Attachment {
  name: string;
  mimeType: string;
  data: string; // base64
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface Message {
  id: string;
  role: Role;
  text: string;
  attachments?: Attachment[];
  sources?: GroundingSource[];
  isLiked?: boolean;
  isDisliked?: boolean;
  isError?: boolean;
}

export interface ChatRoom {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
}
