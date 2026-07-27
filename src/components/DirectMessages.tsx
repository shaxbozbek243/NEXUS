import React, { useState, useEffect } from 'react';
import { ChatMessage, User } from '../types.js';
import { useLanguage } from '../context/LanguageContext.js';
import { useAuth } from '../context/AuthContext.js';
import {
  MessageSquare,
  Send,
  Image as ImageIcon,
  Paperclip,
  CheckCheck,
  Search,
  User as UserIcon
} from 'lucide-react';

export const DirectMessages: React.FC = () => {
  const { t } = useLanguage();
  const { user: currentUser } = useAuth();

  const [usersList, setUsersList] = useState<User[]>([]);
  const [activePartner, setActivePartner] = useState<User | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');

  useEffect(() => {
    fetch('/api/admin/stats')
      .then(res => res.json())
      .then(data => {
        if (data.users && currentUser) {
          const others = data.users.filter((u: User) => u.id !== currentUser.id);
          setUsersList(others);
          if (others.length > 0) setActivePartner(others[0]);
        }
      })
      .catch(console.error);
  }, [currentUser]);

  const fetchMessagesWithPartner = async () => {
    if (!activePartner) return;
    try {
      const res = await fetch(`/api/messages?withUser=${activePartner.id}`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchMessagesWithPartner();
    const interval = setInterval(fetchMessagesWithPartner, 3000);
    return () => clearInterval(interval);
  }, [activePartner]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activePartner) return;

    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          receiverId: activePartner.id,
          content: inputText
        })
      });

      if (res.ok) {
        setInputText('');
        fetchMessagesWithPartner();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden h-[600px] flex flex-col md:flex-row animate-in fade-in duration-200">
      
      {/* Left List of Conversations */}
      <div className="w-full md:w-72 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800 p-4 space-y-3 shrink-0 flex flex-col">
        <div className="font-extrabold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-indigo-500" />
          <span>{t('directMessages')}</span>
        </div>

        <div className="space-y-1.5 flex-1 overflow-y-auto">
          {usersList.map(u => (
            <button
              key={u.id}
              onClick={() => setActivePartner(u)}
              className={`w-full flex items-center gap-3 p-2.5 rounded-2xl text-left transition-colors ${
                activePartner?.id === u.id
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/25'
                  : 'hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <div className="relative">
                <img src={u.avatar} alt="" className="w-9 h-9 rounded-full object-cover shrink-0" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900 absolute bottom-0 right-0" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold truncate">{u.displayName}</div>
                <div className={`text-[10px] truncate ${activePartner?.id === u.id ? 'text-indigo-200' : 'text-slate-400'}`}>
                  @{u.username}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Right Chat History Window */}
      {activePartner ? (
        <div className="flex-1 flex flex-col h-full bg-slate-50/50 dark:bg-slate-950/50">
          
          {/* Active Partner Header */}
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 flex items-center gap-3">
            <div className="relative">
              <img src={activePartner.avatar} alt="" className="w-9 h-9 rounded-full object-cover" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900 absolute bottom-0 right-0" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-slate-100">{activePartner.displayName}</div>
              <div className="text-[10px] font-semibold text-emerald-500">{t('onlineStatus')}</div>
            </div>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3">
            {messages.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400">
                No messages yet with {activePartner.displayName}. Send a message to start chatting!
              </div>
            ) : (
              messages.map(msg => {
                const isMine = msg.senderId === currentUser?.id;
                return (
                  <div key={msg.id} className={`flex items-end gap-2 ${isMine ? 'justify-end' : 'justify-start'}`}>
                    {!isMine && <img src={msg.senderAvatar} alt="" className="w-6 h-6 rounded-full object-cover" />}
                    <div
                      className={`max-w-xs sm:max-w-md p-3 rounded-2xl text-xs space-y-1 shadow-sm ${
                        isMine
                          ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-br-none'
                          : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-bl-none border border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <p>{msg.content}</p>
                      <div className={`text-[9px] text-right flex items-center justify-end gap-1 ${isMine ? 'text-indigo-200' : 'text-slate-400'}`}>
                        <span>{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        {isMine && <CheckCheck className="w-3 h-3 text-emerald-300" />}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Input Bar */}
          <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 flex items-center gap-2">
            <input
              type="text"
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              placeholder={t('typeMessage')}
              className="flex-1 p-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="submit"
              className="p-2.5 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-500/20"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center text-slate-400 text-xs">
          Select a user to start a private conversation.
        </div>
      )}

    </div>
  );
};
