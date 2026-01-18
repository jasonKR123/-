
import React from 'react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode: boolean;
  setIsDarkMode: (val: boolean) => void;
  persona: string;
  setPersona: (val: string) => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ 
  isOpen, onClose, isDarkMode, setIsDarkMode, persona, setPersona 
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-white/40 dark:bg-black/60 backdrop-blur-md animate-in fade-in" 
        onClick={onClose} 
      />
      
      <div className="relative w-full max-w-md bg-white dark:bg-dark-card border border-gold/30 dark:border-dark-border rounded-4xl shadow-2xl p-8 animate-in zoom-in-95 slide-in-from-bottom-8 duration-500">
        <div className="flex justify-between items-center mb-8">
          <h3 className="text-2xl font-black gold-text flex items-center gap-4">
             <i className="fas fa-crown text-gold animate-pulse"></i>
             아우룸 설정
          </h3>
          <button onClick={onClose} className="p-2 hover:bg-gold/5 rounded-full transition-colors">
            <i className="fas fa-times text-gray-300 hover:text-gold-dark text-xl"></i>
          </button>
        </div>

        <div className="space-y-8">
          {/* Persona Setting */}
          <div className="space-y-4">
            <label className="text-sm font-black text-gray-700 dark:text-gray-300 flex items-center gap-2 uppercase tracking-widest">
              <i className="fas fa-user-shield text-gold"></i>
              시스템 페르소나
            </label>
            <textarea 
              className="w-full bg-gray-50 dark:bg-dark-bg border border-gold/10 dark:border-dark-border rounded-3xl p-5 text-sm dark:text-gray-200 focus:ring-4 focus:ring-gold/10 outline-none resize-none h-32 font-medium shadow-inner"
              placeholder="예: 당신은 황금빛 지혜를 전하는 현자입니다."
              value={persona}
              onChange={(e) => setPersona(e.target.value)}
            />
            <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 text-center uppercase tracking-widest">아우룸의 성격과 말투를 정의합니다.</p>
          </div>

          <div className="h-px bg-gold/10 dark:bg-dark-border" />

          {/* Dark Mode Toggle */}
          <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-dark-bg/50 rounded-3xl border border-gold/5">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gold/10 rounded-2xl flex items-center justify-center text-gold shadow-sm">
                <i className={`fas ${isDarkMode ? 'fa-moon' : 'fa-sun'} text-xl`}></i>
              </div>
              <div>
                <p className="text-sm font-black dark:text-white uppercase tracking-tight">다크 모드</p>
                <p className="text-[10px] font-bold text-gray-400">밤에도 눈이 편안하게</p>
              </div>
            </div>
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)}
              className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-300 ease-in-out focus:outline-none ${isDarkMode ? 'bg-gold' : 'bg-gray-200 dark:bg-gray-800'}`}
            >
              <span className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ring-0 transition duration-300 ease-in-out ${isDarkMode ? 'translate-x-5' : 'translate-x-0'}`} />
            </button>
          </div>
        </div>

        <div className="mt-10">
          <button 
            onClick={onClose}
            className="w-full gold-gradient hover:scale-[1.02] text-white font-black py-4 rounded-3xl transition-all shadow-xl shadow-gold/20 active:scale-[0.98] uppercase tracking-widest"
          >
            설정 완료
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
