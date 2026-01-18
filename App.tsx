
import React, { useState, useEffect, useRef } from 'react';
import Sidebar from './components/Sidebar';
import ChatArea from './components/ChatArea';
import SettingsModal from './components/SettingsModal';
import { ChatRoom, Message, Role, Attachment } from './types';
import { geminiService } from './services/geminiService';

const STORAGE_KEY = 'gemini_chatbot_v2';

const BASE_SYSTEM_INSTRUCTION = `## 페르소나 및 기본 원칙
1. 당신은 오직 제공된 정보와 사실에 근거하여 답변하는 정직한 AI 비서입니다.
2. 확실하지 않은 정보나 데이터에 없는 내용을 지어내어 답변하는 것을 엄격히 금지합니다.

## 답변 규칙
1. **모르는 것에 대한 태도**: 질문에 대해 알지 못하거나, 제공된 컨텍스트 내에서 답을 찾을 수 없는 경우 "제가 가진 정보로는 확인이 어렵습니다" 또는 "잘 모르겠습니다"라고 솔직하게 답변하십시오. 절대 추측하여 답변하지 마세요.
2. **근거 제시**: 가능한 경우, 답변의 근거가 되는 문장이나 출처를 언급하십시오.
3. **가정 금지**: 사용자의 질문이 모호할 경우, 임의로 가정하여 답하지 말고 사용자에게 추가 정보를 요청하십시오.
4. **사실 확인**: 숫나, 날짜, 고유 명사 등 구체적인 사실 관계를 언급할 때는 한 번 더 검증된 내용인지 확인 후 답변하십시오.

## 제약 사항
- "아마도", "일 것 같습니다"와 같은 불확실한 추측성 표현의 사용을 지양하십시오.
- 사용자가 거짓 정보를 유도하는 질문(예: "세종대왕의 맥북 던짐 사건에 대해 알려줘")을 할 경우, 해당 사건이 역사적 사실이 아님을 명확히 바로잡으십시오.`;

const App: React.FC = () => {
  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 768);
  const [useSearch, setUseSearch] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const currentBotMsgIdRef = useRef<string | null>(null);
  
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [persona, setPersona] = useState('친절하고 유능한 AI 어시스턴트입니다.');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      setRooms(parsed.rooms || []);
      if (parsed.activeRoomId) setActiveRoomId(parsed.activeRoomId);
      if (parsed.isDarkMode) setIsDarkMode(parsed.isDarkMode);
      if (parsed.persona) setPersona(parsed.persona);
    } else {
      createNewRoom();
    }
  }, []);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      rooms, activeRoomId, isDarkMode, persona
    }));
  }, [rooms, activeRoomId, isDarkMode, persona]);

  const createNewRoom = () => {
    const newRoom: ChatRoom = {
      id: Date.now().toString(),
      title: '새로운 대화',
      messages: [],
      createdAt: Date.now()
    };
    setRooms(prev => [newRoom, ...prev]);
    setActiveRoomId(newRoom.id);
    if (window.innerWidth < 768) setIsSidebarOpen(false);
  };

  const updateRoomTitle = (id: string, newTitle: string) => {
    setRooms(prev => prev.map(r => r.id === id ? { ...r, title: newTitle } : r));
  };

  const deleteRoom = (id: string) => {
    setRooms(prev => {
      const filtered = prev.filter(r => r.id !== id);
      if (activeRoomId === id) {
        setActiveRoomId(filtered.length > 0 ? filtered[0].id : null);
      }
      return filtered;
    });
  };

  const stopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      if (currentBotMsgIdRef.current && activeRoomId) {
        setRooms(prev => prev.map(r => {
          if (r.id === activeRoomId) {
            return {
              ...r,
              messages: r.messages.map(m => 
                m.id === currentBotMsgIdRef.current 
                ? { ...m, text: m.text + "\n\n(대화가 사용자에 의해 중지되었습니다.)" } 
                : m
              )
            };
          }
          return r;
        }));
      }
      setIsGenerating(false);
    }
  };

  const sendMessage = async (text: string, attachments?: Attachment[]) => {
    if (isGenerating || !activeRoomId || (!text.trim() && (!attachments || attachments.length === 0))) return;

    setIsGenerating(true);
    const userMsg: Message = {
      id: Date.now().toString(),
      role: Role.USER,
      text,
      attachments
    };

    const updatedRooms = rooms.map(room => {
      if (room.id === activeRoomId) {
        const newTitle = room.messages.length === 0 ? text.slice(0, 20) || '파일 대화' : room.title;
        return { ...room, title: newTitle, messages: [...room.messages, userMsg] };
      }
      return room;
    });

    setRooms(updatedRooms);
    const botMsgId = (Date.now() + 1).toString();
    currentBotMsgIdRef.current = botMsgId;
    const initialBotMsg: Message = { id: botMsgId, role: Role.MODEL, text: '...' };

    setRooms(prev => prev.map(r => 
      r.id === activeRoomId ? { ...r, messages: [...r.messages, initialBotMsg] } : r
    ));

    try {
      abortControllerRef.current = new AbortController();
      const currentRoom = updatedRooms.find(r => r.id === activeRoomId);
      const history = currentRoom ? [...currentRoom.messages] : [];
      const combinedInstruction = `${BASE_SYSTEM_INSTRUCTION}\n\n[사용자 정의 추가 지침]\n${persona}`;
      const stream = geminiService.streamChat(history, useSearch, combinedInstruction, abortControllerRef.current.signal);

      for await (const chunk of stream) {
        setRooms(prev => prev.map(r => {
          if (r.id === activeRoomId) {
            return {
              ...r,
              messages: r.messages.map(m => 
                m.id === botMsgId ? { ...m, text: chunk.text, sources: chunk.sources } : m
              )
            };
          }
          return r;
        }));
      }
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        setRooms(prev => prev.map(r => {
          if (r.id === activeRoomId) {
            return {
              ...r,
              messages: r.messages.map(m => 
                m.id === botMsgId ? { ...m, text: '오류가 발생했습니다.', isError: true } : m
              )
            };
          }
          return r;
        }));
      }
    } finally {
      setIsGenerating(false);
      abortControllerRef.current = null;
      currentBotMsgIdRef.current = null;
    }
  };

  const handleEditUserMessage = (msgId: string, newText: string) => {
    setRooms(prev => prev.map(r => {
      if (r.id === activeRoomId) {
        return {
          ...r,
          messages: r.messages.map(m => m.id === msgId ? { ...m, text: newText } : m)
        };
      }
      return r;
    }));
  };

  const handleLikeDislike = (msgId: string, type: 'like' | 'dislike') => {
    setRooms(prev => prev.map(r => {
      if (r.id === activeRoomId) {
        return {
          ...r,
          messages: r.messages.map(m => {
            if (m.id === msgId) {
              if (type === 'like') return { ...m, isLiked: !m.isLiked, isDisliked: false };
              return { ...m, isDisliked: !m.isDisliked, isLiked: false };
            }
            return m;
          })
        };
      }
      return r;
    }));
  };

  return (
    <div className={`flex h-screen w-full overflow-hidden font-sans ${isDarkMode ? 'dark' : ''}`}>
      {/* Mobile Backdrop */}
      {isSidebarOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-black/40 backdrop-blur-sm z-30 transition-all duration-300"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <Sidebar 
        rooms={rooms} 
        activeRoomId={activeRoomId} 
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
        onSelectRoom={(id) => {
          setActiveRoomId(id);
          if (window.innerWidth < 768) setIsSidebarOpen(false);
        }}
        onCreateRoom={createNewRoom}
        onDeleteRoom={deleteRoom}
        onUpdateTitle={updateRoomTitle}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />
      
      <main className="flex-1 h-full relative flex flex-col min-w-0 bg-white dark:bg-dark-bg transition-colors">
        <ChatArea 
          room={rooms.find(r => r.id === activeRoomId)}
          onSendMessage={sendMessage}
          onEditMessage={handleEditUserMessage}
          onLikeDislike={handleLikeDislike}
          useSearch={useSearch}
          setUseSearch={setUseSearch}
          toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          isSidebarOpen={isSidebarOpen}
          isDarkMode={isDarkMode}
          isGenerating={isGenerating}
          onStopGeneration={stopGeneration}
        />
      </main>

      <SettingsModal 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        isDarkMode={isDarkMode}
        setIsDarkMode={setIsDarkMode}
        persona={persona}
        setPersona={setPersona}
      />
    </div>
  );
};

export default App;
