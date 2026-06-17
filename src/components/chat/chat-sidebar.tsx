"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/context/auth-context';
import { ChatMessage, ChatChannel } from '@/types/chat.types';
import { collection, addDoc, setDoc, doc, onSnapshot, query, where, orderBy, getDocs } from 'firebase/firestore';
import { db } from '@/config/firebase';
import { handleFirestoreError, OperationType } from '@/lib/firebase/error-handler';
import { 
  Send, 
  Hash, 
  Users, 
  MessageSquare, 
  BookmarkCheck,
  CircleDot,
  Plus,
  X
} from 'lucide-react';

const defaultChannels: ChatChannel[] = [
  { id: 'general', name: 'general-announcements', desc: 'Global board bulletins & updates', createdAt: new Date(Date.now() - 86400000).toISOString(), createdBy: 'system' },
  { id: 'tech', name: 'engineering-sprints', desc: 'Code review discussion and test logs', createdAt: new Date(Date.now() - 43200000).toISOString(), createdBy: 'system' },
  { id: 'hr', name: 'hr-training-sync', desc: 'Roster timelines and HIPAA reviews', createdAt: new Date(Date.now() - 21600000).toISOString(), createdBy: 'system' }
];

// Initial demo messages
const defaultMessages: ChatMessage[] = [
  {
    id: 'msg-1',
    senderId: 'manager_1',
    senderName: 'Sarah Connor (Manager)',
    senderPhotoURL: 'https://api.dicebear.com/7.x/avataaars/svg?seed=manager',
    text: 'Good morning engineering team. Please review the HIPAA compliance syllabus and complete the interactive security quiz by this Friday.',
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    channelId: 'general'
  },
  {
    id: 'msg-2',
    senderId: 'intern_1',
    senderName: 'Alex Mercer (Intern)',
    senderPhotoURL: 'https://api.dicebear.com/7.x/avataaars/svg?seed=intern',
    text: 'On it, Sarah! I am currently completing module #2 on Next.js hydration flows and server-side components.',
    createdAt: new Date(Date.now() - 1800000).toISOString(),
    channelId: 'tech'
  }
];

export const ChatSidebar: React.FC = () => {
  const { profile, isDemo } = useAuth();
  const [channels, setChannels] = useState<ChatChannel[]>([]);
  const [activeChannel, setActiveChannel] = useState('general');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Channel Creation Local States
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newChannelName, setNewChannelName] = useState('');
  const [newChannelDesc, setNewChannelDesc] = useState('');
  const [createError, setCreateError] = useState('');

  // Load/synchronize channels list
  useEffect(() => {
    if (!profile) return;

    if (isDemo) {
      const savedChannels = localStorage.getItem('chat_channels');
      if (savedChannels) {
        try {
          setChannels(JSON.parse(savedChannels));
        } catch (e) {
          setChannels(defaultChannels);
        }
      } else {
        localStorage.setItem('chat_channels', JSON.stringify(defaultChannels));
        setChannels(defaultChannels);
      }
      return;
    }

    try {
      const unsubscribe = onSnapshot(collection(db, 'channels'), (snapshot) => {
        const list: ChatChannel[] = [];
        snapshot.forEach((doc) => {
          list.push({ id: doc.id, ...doc.data() } as ChatChannel);
        });
        
        if (list.length === 0) {
          // If empty, prefill default channels dynamically
          defaultChannels.forEach(async (ch) => {
            try {
              await setDoc(doc(db, 'channels', ch.id), {
                name: ch.name,
                desc: ch.desc,
                createdAt: ch.createdAt,
                createdBy: ch.createdBy
              });
            } catch (err) {
              console.error("Error storing prefilled channel in Firestore: ", err);
            }
          });
          setChannels(defaultChannels);
        } else {
          list.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
          setChannels(list);
        }
      }, (error) => {
        console.error("Firestore onSnapshot channels error: ", error);
        setChannels(defaultChannels);
      });

      return () => unsubscribe();
    } catch (e) {
      console.error(e);
      setChannels(defaultChannels);
    }
  }, [profile, isDemo]);

  // Active messages snapshot listener
  useEffect(() => {
    if (!profile) return;

    if (isDemo) {
      const savedMsgs = localStorage.getItem(`chat_channel_${activeChannel}`);
      if (savedMsgs) {
        try { setMessages(JSON.parse(savedMsgs)); } catch (e) { setMessages([]); }
      } else {
        const initialFiltered = defaultMessages.filter(m => m.channelId === activeChannel);
        setMessages(initialFiltered);
      }
      return;
    }

    try {
      const q = query(
        collection(db, 'channels', activeChannel, 'messages'),
        orderBy('createdAt', 'asc')
      );

      const unsubscribe = onSnapshot(q, (snapshot) => {
        const list: ChatMessage[] = [];
        snapshot.forEach((doc) => {
          list.push({ id: doc.id, ...doc.data() } as ChatMessage);
        });
        if (list.length === 0) {
          setMessages(defaultMessages.filter(m => m.channelId === activeChannel));
        } else {
          setMessages(list);
        }
      }, (error) => {
        // Fallback on rules block/unauthorized
        setMessages(defaultMessages.filter(m => m.channelId === activeChannel));
      });

      return () => unsubscribe();
    } catch (e) {
      setMessages(defaultMessages.filter(m => m.channelId === activeChannel));
    }
  }, [profile, activeChannel, isDemo]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !inputText.trim()) return;

    const msgPayload: Omit<ChatMessage, 'id'> = {
      senderId: profile.uid,
      senderName: `${profile.displayName || 'Team Member'} (${profile.role})`,
      senderPhotoURL: profile.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.uid}`,
      text: inputText,
      createdAt: new Date().toISOString(),
      channelId: activeChannel
    };

    if (isDemo) {
      const created: ChatMessage = { ...msgPayload, id: `msg_${Date.now()}` };
      const updatedList = [...messages, created];
      setMessages(updatedList);
      localStorage.setItem(`chat_channel_${activeChannel}`, JSON.stringify(updatedList));
    } else {
      const path = `channels/${activeChannel}/messages`;
      try {
        await addDoc(collection(db, 'channels', activeChannel, 'messages'), msgPayload);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    }

    setInputText('');
  };

  const handleCreateChannel = async () => {
    const cleanName = newChannelName.trim().toLowerCase();
    if (!cleanName) {
      setCreateError('Please specify a valid channel name.');
      return;
    }

    if (channels.some(c => c.name === cleanName || c.id === cleanName)) {
      setCreateError('A channel with this name already exists.');
      return;
    }

    const channelPayload: ChatChannel = {
      id: cleanName,
      name: cleanName,
      desc: newChannelDesc.trim() || 'No description provided.',
      createdAt: new Date().toISOString(),
      createdBy: profile?.uid || 'unknown'
    };

    if (isDemo) {
      const updatedList = [...channels, channelPayload];
      setChannels(updatedList);
      localStorage.setItem('chat_channels', JSON.stringify(updatedList));
      setActiveChannel(cleanName);
      setShowCreateModal(false);
      setNewChannelName('');
      setNewChannelDesc('');
    } else {
      const path = `channels/${cleanName}`;
      try {
        await setDoc(doc(db, 'channels', cleanName), {
          name: cleanName,
          desc: channelPayload.desc,
          createdAt: channelPayload.createdAt,
          createdBy: channelPayload.createdBy
        });
        setActiveChannel(cleanName);
        setShowCreateModal(false);
        setNewChannelName('');
        setNewChannelDesc('');
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    }
  };

  if (!profile) return null;

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-100 pb-4 dark:border-slate-800">
        <h2 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Team Collaboration Chat</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Sync real-time communications in multi-channel workspaces.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4 min-h-[500px] border border-slate-200 bg-white rounded-xl overflow-hidden shadow-sm dark:border-slate-800 dark:bg-slate-900">
        
        {/* Channel selector side drawer */}
        <div className="lg:col-span-1 border-r border-slate-200 p-4 bg-slate-50/40 dark:border-slate-800 dark:bg-slate-900/40">
          <div className="flex items-center justify-between px-1 mb-4 text-xs font-bold text-slate-400 uppercase tracking-wider">
            <div className="flex items-center space-x-2">
              <Hash className="h-4 w-4" />
              <span>Workspace Channels</span>
            </div>
            <button
              onClick={() => {
                setShowCreateModal(true);
                setCreateError('');
              }}
              className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
              title="Create Channel"
              id="create-channel-btn"
            >
              <Plus className="h-4.5 w-4.5" />
            </button>
          </div>

          <div className="space-y-1.5 max-h-[380px] overflow-y-auto pr-1">
            {channels.map((ch) => (
              <button
                key={ch.id}
                onClick={() => setActiveChannel(ch.id)}
                className={`flex w-full flex-col text-left px-3.5 py-3 rounded-lg border transition ${
                  activeChannel === ch.id
                    ? 'border-blue-500/20 bg-blue-50/50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400'
                    : 'border-transparent text-slate-600 hover:bg-slate-100/50 dark:hover:bg-slate-800/20 dark:text-slate-400'
                }`}
              >
                <div className="flex items-center space-x-1.5">
                  <span className="font-bold text-xs">#{ch.name}</span>
                </div>
                <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 leading-snug">{ch.desc}</span>
              </button>
            ))}
          </div>

          <div className="mt-8 pt-4 border-t border-slate-150 dark:border-slate-800">
            <div className="flex items-center space-x-2 pl-1">
              <CircleDot className="h-2 w-2 text-emerald-500 animate-pulse" />
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">WORKSPACE METRICS SYNCED</span>
            </div>
          </div>
        </div>

        {/* Messaging Board Frame */}
        <div className="lg:col-span-3 flex flex-col justify-between h-[500px] bg-white dark:bg-slate-900">
          
          {/* Top Panel summary */}
          <div className="border-b border-slate-100 px-5 py-3.5 dark:border-slate-800 flex items-center justify-between">
            <div className="flex flex-col">
              <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm">
                #{channels.find(c => c.id === activeChannel)?.name || activeChannel}
              </h4>
              <p className="text-[10px] text-slate-400 dark:text-slate-500">
                {channels.find(c => c.id === activeChannel)?.desc || 'Secure team discussion'}
              </p>
            </div>
          </div>

          {/* Chronological list of posts */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-slate-400">
                <MessageSquare className="h-8 w-8 text-slate-300 dark:text-slate-600 mb-2" />
                <span className="text-xs">No entries posted. Start collaborating!</span>
              </div>
            ) : (
              messages.map((m) => {
                const isMyMessage = m.senderId === profile.uid;
                
                return (
                  <div key={m.id} className={`flex items-start space-x-3.5 ${isMyMessage ? 'flex-row-reverse space-x-reverse' : ''}`}>
                    <img
                      src={m.senderPhotoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${m.senderId}`}
                      alt="Avatar"
                      className="h-8 w-8 rounded-full border border-slate-100 dark:border-slate-800"
                    />

                    <div className="max-w-[70%]">
                      <div className={`flex items-baseline space-x-1.5 mb-1 ${isMyMessage ? 'justify-end' : ''}`}>
                        <span className="font-bold text-xs text-slate-800 dark:text-slate-200">
                          {isMyMessage ? 'Me' : m.senderName}
                        </span>
                        <span className="text-[9px] text-slate-400 font-mono">
                          {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>

                      <div className={`p-3 rounded-lg leading-normal text-xs ${
                        isMyMessage
                          ? 'bg-blue-600 text-white rounded-tr-none'
                          : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200 rounded-tl-none border border-slate-100 dark:border-slate-700/40'
                      }`}>
                        {m.text}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Form input messaging */}
          <form onSubmit={handleSendMessage} className="border-t border-slate-100 p-4 flex gap-2 dark:border-slate-800">
            <input
              type="text"
              required
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              placeholder="Post team update logs..."
              className="flex-1 rounded-md border border-slate-200 px-3.5 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
            />
            <button
              type="submit"
              className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 transition"
              id="send-message-btn"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>

        </div>

      </div>

      {/* Create Channel Modal Dialog */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm transition-all animate-fade-in">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-150 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base flex items-center gap-2">
                <Hash className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                Create Channel
              </h3>
              <button 
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                id="close-create-modal-btn"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {createError && (
              <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/20 border border-rose-150 dark:border-rose-900/40 text-xs text-rose-600 dark:text-rose-400 flex items-center gap-2">
                <span>{createError}</span>
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase">Channel Name</label>
                <input 
                  type="text"
                  required
                  placeholder="e.g. engineering-sprints"
                  value={newChannelName}
                  onChange={(e) => {
                    const val = e.target.value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9_-]/g, '');
                    setNewChannelName(val);
                  }}
                  className="w-full text-xs font-mono rounded-lg border border-slate-200 px-3.5 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                  maxLength={40}
                  id="new-channel-name-input"
                />
                <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 block leading-tight">Must be lowercase, no spaces or special chars except - or _</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase">Description</label>
                <textarea 
                  placeholder="Discuss code reviews, timelines and sprints..."
                  value={newChannelDesc}
                  onChange={(e) => setNewChannelDesc(e.target.value)}
                  className="w-full text-xs rounded-lg border border-slate-200 px-3.5 py-2 h-20 resize-none focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                  maxLength={150}
                  id="new-channel-desc-input"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-150 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreateChannel}
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition shadow-sm"
                id="submit-channel-btn"
              >
                Create Channel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
