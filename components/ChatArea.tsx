
import React, { useState, useRef, useEffect } from 'react';
import { ChatRoom, Message, Attachment } from '../types';
import MessageItem from './MessageItem';

interface ChatAreaProps {
  room?: ChatRoom;
  onSendMessage: (text: string, attachments?: Attachment[]) => void;
  onEditMessage: (id: string, text: string) => void;
  onLikeDislike: (id: string, type: 'like' | 'dislike') => void;
  useSearch: boolean;
  setUseSearch: (val: boolean) => void;
  toggleSidebar: () => void;
  isSidebarOpen: boolean;
  isDarkMode: boolean;
  isGenerating: boolean;
  onStopGeneration: () => void;
}

const EXAMPLE_PROMPTS = [
  { icon: 'fa-wand-magic-sparkles', text: '오늘의 운세는 어때?' },
  { icon: 'fa-code', text: '파이썬 뱀 게임 코드 짜줘' },
  { icon: 'fa-utensils', text: '점심 메뉴 추천해줘' },
  { icon: 'fa-newspaper', text: '주요 뉴스 요약해줘' }
];

const ChatArea: React.FC<ChatAreaProps> = ({ 
  room, onSendMessage, onEditMessage, onLikeDislike, 
  useSearch, setUseSearch, toggleSidebar, isSidebarOpen, isDarkMode,
  isGenerating, onStopGeneration
}) => {
  const [inputText, setInputText] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [room?.messages, room?.messages.length, isGenerating]);

  const handleSend = (textOverride?: string) => {
    if (isGenerating) return;
    const finalMsg = textOverride || inputText;
    if (!finalMsg.trim() && attachments.length === 0) return;
    
    onSendMessage(finalMsg, attachments);
    setInputText('');
    setAttachments([]);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newAttachments: Attachment[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve) => {
        reader.onload = () => resolve((reader.result as string).split(',')[1]);
        reader.readAsDataURL(file);
      });
      const base64 = await base64Promise;
      newAttachments.push({
        name: file.name,
        mimeType: file.type,
        data: base64
      });
    }
    setAttachments(prev => [...prev, ...newAttachments]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  if (!room) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-400 bg-white">
        <div className="text-center p-6 animate-pulse">
          <i className="fas fa-gem text-5xl mb-4 block text-gold/30"></i>
          <p className="font-bold gold-text opacity-50">아우룸 대화방을 선택해주세요</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 h-full flex flex-col relative overflow-hidden w-full bg-white dark:bg-dark-bg">
      <header className="h-16 flex items-center px-2 sm:px-4 justify-between bg-white/95 dark:bg-dark-bg/95 backdrop-blur-md shrink-0 z-10">
        <div className="flex items-center gap-1 sm:gap-3 min-w-0">
          <button 
            onClick={toggleSidebar} 
            className="p-2.5 hover:bg-gold/5 rounded-full transition-all text-gold-dark"
          >
            <i className={`fas ${isSidebarOpen ? 'fa-chevron-left' : 'fa-bars'} text-lg`}></i>
          </button>
          
          <h2 className="font-black text-base sm:text-lg truncate text-gray-800 dark:text-white">
            {room.title}
          </h2>
        </div>
        <div className="flex items-center gap-2 shrink-0">
           <span className="text-[10px] font-black text-gold-dark bg-gold/10 px-3 py-1 rounded-full uppercase tracking-widest border border-gold/20 shadow-sm">
             AURUM CORE
           </span>
        </div>
      </header>

      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 space-y-6 custom-scrollbar bg-white dark:bg-dark-bg"
      >
        <div className="max-w-4xl mx-auto space-y-6">
          {room.messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-6 sm:py-12">
              <div className="bg-gold/5 dark:bg-dark-card shadow-lg p-6 sm:p-8 rounded-full mb-8 border border-gold/20 relative">
                <i className="fas fa-crown text-4xl sm:text-5xl text-gold animate-bounce"></i>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-gold rounded-full animate-ping"></div>
              </div>
              <h3 className="text-2xl sm:text-3xl font-black text-gray-800 dark:text-white mb-3">무엇을 도와드릴까요?</h3>
              <p className="text-sm sm:text-base text-gray-400 dark:text-gray-500 mb-10 max-w-md">아우룸은 정직하고 품격 있는 황금빛 대화 경험을 약속합니다.</p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 w-full max-w-2xl px-4">
                {EXAMPLE_PROMPTS.map((p, idx) => (
                  <button 
                    key={idx}
                    onClick={() => handleSend(p.text)}
                    className="flex items-center gap-4 p-4 text-left bg-white dark:bg-dark-card border border-gold/10 dark:border-dark-border rounded-3xl hover:border-gold dark:hover:border-gold hover:shadow-xl hover:-translate-y-1 transition-all group"
                  >
                    <div className="w-10 h-10 shrink-0 bg-gold/10 dark:bg-dark-bg rounded-2xl flex items-center justify-center text-gold group-hover:scale-110 transition-transform">
                      <i className={`fas ${p.icon} text-base sm:text-lg`}></i>
                    </div>
                    <span className="text-xs sm:text-sm font-bold text-gray-700 dark:text-gray-300 truncate">{p.text}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            room.messages.map(msg => (
              <MessageItem 
                key={msg.id} 
                message={msg} 
                onEdit={(text) => onEditMessage(msg.id, text)}
                onLike={() => onLikeDislike(msg.id, 'like')}
                onDislike={() => onLikeDislike(msg.id, 'dislike')}
                isDarkMode={isDarkMode}
              />
            ))
          )}
        </div>
      </div>

      <div className="p-4 sm:p-6 bg-white dark:bg-dark-bg shrink-0">
        <div className="max-w-4xl mx-auto">
          {attachments.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {attachments.map((att, idx) => (
                <div key={idx} className="flex items-center bg-gold/5 border border-gold/20 text-gold-dark rounded-full px-4 py-2 gap-2 text-xs font-bold shadow-sm">
                  <i className="fas fa-paperclip"></i>
                  <span className="truncate max-w-[150px]">{att.name}</span>
                  <button onClick={() => removeAttachment(idx)} className="hover:text-red-500 transition-colors">
                    <i className="fas fa-times-circle"></i>
                  </button>
                </div>
              ))}
            </div>
          )}
          
          <div className="flex items-end gap-2 bg-gray-50/50 dark:bg-dark-card border border-gold/30 dark:border-dark-border rounded-4xl p-2 focus-within:ring-4 focus-within:ring-gold/10 shadow-lg transition-all">
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="p-3.5 text-gray-400 hover:text-gold rounded-full transition-all"
              disabled={isGenerating}
            >
              <i className="fas fa-circle-plus text-xl"></i>
            </button>
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" multiple />

            <button 
              onClick={() => setUseSearch(!useSearch)}
              className={`p-3.5 rounded-full transition-all flex items-center gap-2 ${
                useSearch 
                ? 'bg-gold shadow-md text-white' 
                : 'text-gray-400 hover:text-gold'
              }`}
              disabled={isGenerating}
            >
              <i className={`fas fa-globe-asia text-xl`}></i>
              {useSearch && <span className="hidden sm:inline text-[10px] font-black tracking-tighter uppercase">SEARCH</span>}
            </button>
            
            <textarea 
              rows={1}
              className="flex-1 bg-transparent border-none outline-none resize-none py-3.5 px-3 max-h-48 text-sm sm:text-base text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-600 leading-relaxed font-medium"
              placeholder={isGenerating ? "아우룸이 생각 중입니다..." : "이곳에 메시지를 입력하세요..."}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              disabled={isGenerating}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
            />
            
            <button 
              onClick={() => isGenerating ? onStopGeneration() : handleSend()}
              disabled={!isGenerating && !inputText.trim() && attachments.length === 0}
              className={`p-3 rounded-full transition-all flex items-center justify-center w-12 h-12 shadow-xl ${
                isGenerating 
                ? 'bg-red-500 hover:bg-red-600 text-white' 
                : (!inputText.trim() && attachments.length === 0) 
                  ? 'bg-gray-100 text-gray-300 dark:bg-gray-800 dark:text-gray-700 cursor-not-allowed' 
                  : 'text-white gold-gradient hover:scale-105 active:scale-95 shadow-gold/20'
              }`}
            >
              {isGenerating ? (
                <i className="fas fa-square text-lg"></i>
              ) : (
                <i className="fas fa-paper-plane text-lg ml-0.5"></i>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatArea;
