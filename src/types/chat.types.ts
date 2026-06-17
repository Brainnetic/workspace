export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderPhotoURL?: string | null;
  text: string;
  createdAt: string;
  channelId: string; // "general", "tech", "hr" etc
}

export interface ChatChannel {
  id: string;
  name: string;
  desc: string;
  createdAt: string;
  createdBy: string;
}
