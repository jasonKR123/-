
import React, { useState } from 'react';
import { Message, Role } from '../types';

interface CodeBlockProps {
  code: string;
  language: string;
  isDarkMode: boolean;
}

const CodeBlock: React.FC<CodeBlockProps> = ({ code, language, isDarkMode }) => {
  const [copyFeedback, setCopyFeedback] = useState(false);
  const [output, setOutput] = useState<string | null>(null);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopyFeedback(true);
    setTimeout(() => setCopyFeedback(false), 2000);
  };

  const handleExecute = () => {
    if (language.toLowerCase() === 'javascript' || language.toLowerCase() === 'js') {
      const logs: any[] = [];
      const originalLog = console.log;
      console.log = (...args: any[]) => logs.push(args.map(a => String(a)).join(' '));
      
      try {
        // eslint-disable-next-line no-new-func
        const result = new Function(code)();
        if (result !== undefined) logs.push(`=> ${result}`);
        setOutput(logs.join('\n') || '실행 성공 (출력 없음)');
      } catch (err: any) {
        setOutput(`Error: ${err.message}`);
      } finally {
        console.log = originalLog;
      }
    } else {
      alert('JavaScript 코드만 아우룸에서 실행 가능합니다.');
    }
  };

  return (
    <div className="my-5 rounded-3xl overflow-hidden border border-gold/20 dark:border-dark-border shadow-md w-full max-w-full bg-gray-900">
      <div className="flex items-center justify-between px-5 py-2.5 bg-gray-800/50 border-b border-white/5 flex-nowrap min-w-0">
        <span className="text-[10px] font-black text-gold uppercase truncate mr-2 shrink tracking-widest">{language || 'code'}</span>
        <div className="flex items-center gap-2 shrink-0">
          {(language.toLowerCase() === 'javascript' || language.toLowerCase() === 'js') && (
            <button 
              onClick={handleExecute}
              className="text-[10px] font-black text-green-400 hover:text-green-300 flex items-center gap-1.5 transition-colors px-3 py-1.5 bg-green-400/10 rounded-full"
              title="코드 실행"
            >
              <i className="fas fa-play text-[8px]"></i>
              <span className="hidden xs:inline">RUN</span>
            </button>
          )}
          <button 
            onClick={handleCopy}
            className="text-[10px] font-black text-gold hover:text-gold-light flex items-center gap-1.5 transition-colors px-3 py-1.5 bg-gold/10 rounded-full"
          >
            <i className={`fas ${copyFeedback ? 'fa-check' : 'fa-copy'} text-[8px]`}></i>
            <span className="hidden xs:inline">{copyFeedback ? 'COPIED' : 'COPY'}</span>
          </button>
        </div>
      </div>
      <div className="relative">
        <pre className="p-5 text-gray-100 font-mono text-xs sm:text-sm overflow-x-auto custom-scrollbar leading-relaxed">
          <code>{code}</code>
        </pre>
      </div>
      {output && (
        <div className="p-4 bg-black/50 text-gold-light font-mono text-xs border-t border-white/5 animate-in slide-in-from-top-1">
          <div className="flex justify-between items-center mb-2 opacity-60">
            <span className="text-[10px] font-bold">CONSOLE OUTPUT</span>
            <button onClick={() => setOutput(null)} className="hover:text-white"><i className="fas fa-times"></i></button>
          </div>
          <pre className="whitespace-pre-wrap">{output}</pre>
        </div>
      )}
    </div>
  );
};

interface MessageItemProps {
  message: Message;
  onEdit: (text: string) => void;
  onLike: () => void;
  onDislike: () => void;
  isDarkMode: boolean;
}

const MessageItem: React.FC<MessageItemProps> = ({ message, onEdit, onLike, onDislike, isDarkMode }) => {
  const isUser = message.role === Role.USER;
  const [isEditing, setIsEditing] = useState(false);
  const [editVal, setEditVal] = useState(message.text);
  const [showCopyFeedback, setShowCopyFeedback] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(message.text);
    setShowCopyFeedback(true);
    setTimeout(() => setShowCopyFeedback(false), 2000);
  };

  const handleSaveEdit = () => {
    onEdit(editVal);
    setIsEditing(false);
  };

  const renderContent = (content: string) => {
    const parts = content.split(/(```[\s\S]*?```)/g);
    return parts.map((part, index) => {
      if (part.startsWith('```')) {
        const match = part.match(/```(\w*)\n?([\s\S]*?)```/);
        const language = match?.[1] || '';
        const code = match?.[2] || '';
        return <CodeBlock key={index} language={language} code={code.trim()} isDarkMode={isDarkMode} />;
      }
      return <div key={index} className="whitespace-pre-wrap break-words">{part}</div>;
    });
  };

  return (
    <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-3 duration-500`}>
      <div className={`flex flex-col w-full ${isUser ? 'items-end' : 'items-start'} max-w-[95%] sm:max-w-[85%] md:max-w-[80%]`}>
        
        <div className={`flex items-center gap-2 mb-1.5 px-2 text-[10px] font-black text-gold-dark uppercase tracking-widest`}>
          {isUser ? (
            <><span>User</span><i className="fas fa-user-circle"></i></>
          ) : (
            <><div className="w-5 h-5 gold-gradient rounded-full flex items-center justify-center text-white shadow-sm"><i className="fas fa-crown text-[10px]"></i></div><span>Aurum</span></>
          )}
        </div>

        <div 
          className={`relative group px-5 py-4 rounded-3xl text-sm leading-relaxed transition-all shadow-md w-full border ${
            isUser 
            ? 'bg-gold text-white border-gold rounded-tr-none' 
            : 'bg-white dark:bg-dark-card border-gold/30 dark:border-dark-border text-gray-800 dark:text-gray-200 rounded-tl-none'
          } ${message.isError ? 'border-red-400 bg-red-50 text-red-700' : ''}`}
        >
          {isEditing ? (
            <div className="flex flex-col gap-3 min-w-full">
              <textarea 
                className="w-full bg-white dark:bg-dark-bg text-gray-900 dark:text-white border border-gold/20 rounded-2xl p-4 text-sm focus:ring-4 focus:ring-gold/10 outline-none resize-none h-32 font-medium"
                value={editVal}
                onChange={(e) => setEditVal(e.target.value)}
                autoFocus
              />
              <div className="flex justify-end gap-2">
                <button onClick={() => setIsEditing(false)} className="text-xs text-gray-400 px-4 py-2 hover:bg-gray-100 rounded-full font-bold">취소</button>
                <button onClick={handleSaveEdit} className="text-xs bg-gold text-white px-5 py-2 rounded-full font-black shadow-lg">수정 적용</button>
              </div>
            </div>
          ) : (
            <div className="overflow-x-visible font-medium">{renderContent(message.text)}</div>
          )}

          {message.attachments && message.attachments.length > 0 && (
            <div className="mt-4 flex flex-col gap-2">
              {message.attachments.map((att, idx) => (
                <div key={idx} className={`flex items-center gap-3 text-xs p-2.5 rounded-2xl border ${isUser ? 'bg-white/20 border-white/30 text-white' : 'bg-gold/5 border-gold/20 text-gold-dark font-bold'}`}>
                   <i className={`fas ${att.mimeType.startsWith('image') ? 'fa-image' : 'fa-file-lines'} shrink-0 text-base`}></i>
                   <span className="truncate">{att.name}</span>
                </div>
              ))}
            </div>
          )}

          {!isUser && message.sources && message.sources.length > 0 && (
            <div className="mt-5 pt-4 border-t border-gold/10">
              <p className="text-[10px] font-black text-gold-dark mb-2 tracking-tighter">정보 출처</p>
              <div className="flex flex-wrap gap-2">
                {message.sources.map((source, idx) => (
                  <a key={idx} href={source.uri} target="_blank" rel="noopener" className="flex items-center gap-2 px-3 py-1.5 bg-gold/5 hover:bg-gold/10 border border-gold/20 rounded-full text-[10px] font-bold text-gold-dark transition-all max-w-full truncate shadow-sm">
                    <i className="fas fa-link text-[8px] shrink-0"></i>
                    <span className="truncate">{source.title}</span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        {!isEditing && (
          <div className={`flex items-center gap-5 mt-2.5 px-2 transition-opacity ${isUser ? 'justify-end' : 'justify-start'}`}>
            <button 
              onClick={handleCopy}
              className="text-gray-400 hover:text-gold text-[10px] font-bold flex items-center gap-1.5 transition-colors"
            >
              <i className={`fas ${showCopyFeedback ? 'fa-check-double text-green-500' : 'fa-copy'}`}></i>
              {showCopyFeedback ? '복사 완료' : '복사'}
            </button>
            
            {isUser ? (
              <button onClick={() => setIsEditing(true)} className="text-gray-400 hover:text-gold text-[10px] font-bold flex items-center gap-1.5">
                <i className="fas fa-edit"></i>수정
              </button>
            ) : (
              <div className="flex items-center gap-4">
                <button onClick={onLike} className={`${message.isLiked ? 'text-gold' : 'text-gray-300'} hover:text-gold text-sm transition-all hover:scale-125`}>
                  <i className={`fas fa-thumbs-up ${message.isLiked ? 'animate-bounce' : ''}`}></i>
                </button>
                <button onClick={onDislike} className={`${message.isDisliked ? 'text-gray-600' : 'text-gray-300'} hover:text-gray-600 text-sm transition-all hover:scale-125`}>
                  <i className="fas fa-thumbs-down"></i>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MessageItem;
