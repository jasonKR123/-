
import React, { useState } from 'react';
import { ChatRoom } from '../types';

interface SidebarProps {
  rooms: ChatRoom[];
  activeRoomId: string | null;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  onSelectRoom: (id: string) => void;
  onCreateRoom: () => void;
  onDeleteRoom: (id: string) => void;
  onUpdateTitle: (id: string, title: string) => void;
  onOpenSettings: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  rooms, activeRoomId, isOpen, setIsOpen, 
  onSelectRoom, onCreateRoom, onDeleteRoom, onUpdateTitle, onOpenSettings
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editVal, setEditVal] = useState('');

  const startEditing = (room: ChatRoom) => {
    setEditingId(room.id);
    setEditVal(room.title);
  };

  const saveEdit = (id: string) => {
    if (editVal.trim()) onUpdateTitle(id, editVal);
    setEditingId(null);
  };

  return (
    <aside className={`
      ${isOpen ? 'w-72 translate-x-0' : 'w-0 -translate-x-full md:w-20 md:translate-x-0'} 
      fixed md:relative h-full bg-white transition-all duration-300 flex flex-col overflow-hidden whitespace-nowrap z-40 shadow-xl shrink-0 border-r border-gold/30
    `}>
      <div className={`p-4 flex items-center ${isOpen ? 'justify-between' : 'justify-center'} h-16 shrink-0`}>
        {isOpen && (
          <h1 className="text-xl font-black gold-text">Aurum</h1>
        )}
        <button 
          onClick={onCreateRoom}
          className={`flex items-center justify-center p-2.5 bg-gold/5 hover:bg-gold/10 rounded-full transition-all text-gold-dark shadow-sm border border-gold/20 ${!isOpen ? 'w-10 h-10' : ''}`}
          title="새 대화"
        >
          <i className="fas fa-plus"></i>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar overflow-x-hidden">
        {rooms.map(room => (
          <div 
            key={room.id}
            onClick={() => onSelectRoom(room.id)}
            className={`group relative flex items-center p-3.5 rounded-2xl cursor-pointer transition-all ${
              activeRoomId === room.id 
                ? 'bg-gold/10' 
                : 'hover:bg-gray-50'
            } ${!isOpen ? 'justify-center' : ''}`}
          >
            <i className={`fas fa-sparkles transition-colors shrink-0 ${activeRoomId === room.id ? 'text-gold' : 'text-gray-300 group-hover:text-gold/50'}`}></i>
            
            {isOpen && (
              <div className="flex-1 ml-3 overflow-hidden">
                {editingId === room.id ? (
                  <input 
                    autoFocus
                    className="bg-transparent border-none outline-none text-gray-800 w-full pr-12 text-sm font-medium"
                    value={editVal}
                    onChange={(e) => setEditVal(e.target.value)}
                    onBlur={() => saveEdit(room.id)}
                    onKeyDown={(e) => e.key === 'Enter' && saveEdit(room.id)}
                    onClick={(e) => e.stopPropagation()}
                  />
                ) : (
                  <span className={`text-sm font-medium truncate block ${activeRoomId === room.id ? 'text-gray-900' : 'text-gray-500'}`}>{room.title}</span>
                )}
              </div>
            )}
            
            {isOpen && (
              <div className={`absolute right-2 opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity ${editingId === room.id ? 'hidden' : ''}`}>
                <button 
                  onClick={(e) => { e.stopPropagation(); startEditing(room); }}
                  className="p-1.5 hover:text-gold-dark text-gray-400"
                >
                  <i className="fas fa-pen text-[10px]"></i>
                </button>
                <button 
                  onClick={(e) => { e.stopPropagation(); onDeleteRoom(room.id); }}
                  className="p-1.5 hover:text-red-500 text-gray-400"
                >
                  <i className="fas fa-trash text-[10px]"></i>
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="p-4 flex flex-col gap-2 shrink-0 bg-gray-50/30">
        <button 
          onClick={onOpenSettings}
          className={`w-full flex items-center p-3 rounded-2xl hover:bg-gold/10 transition-colors text-gray-500 hover:text-gold-dark ${!isOpen ? 'justify-center' : ''}`}
          title="설정"
        >
          <i className="fas fa-cog"></i>
          {isOpen && <span className="ml-3 text-sm font-bold">환경 설정</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
