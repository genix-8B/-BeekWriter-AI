
import React, { useRef, useEffect, useState, useMemo } from 'react';
import type { ChatMessage, DesignType, Template, Language } from '../types';
import { MessageAuthor, DesignType as DesignTypeEnum } from '../types';
import BotIcon from './icons/BotIcon';
import UserIcon from './icons/UserIcon';
import SendIcon from './icons/SendIcon';
import SearchIcon from './icons/SearchIcon';
import { translations } from '../translations';

interface ChatPanelProps {
  messages: ChatMessage[];
  currentPrompt: string;
  setCurrentPrompt: (prompt: string) => void;
  onSendMessage: (e: React.FormEvent) => void;
  isLoading: boolean;
  designType: DesignType | null;
  onSelectDesignType: (type: DesignType) => void;
  allTemplates: Record<DesignType, Template[]>;
  selectedTemplate: Template | null;
  onSelectTemplate: (template: Template, type?: DesignType) => void;
  onTemplateHoverChange: (isHovering: boolean) => void;
  language: Language;
}

const DesignTypeSelector: React.FC<{ onSelect: (type: DesignType) => void }> = ({ onSelect }) => (
  <div className="flex flex-wrap gap-2 justify-center p-4">
    {Object.values(DesignTypeEnum).map(type => (
      <button
        key={type}
        onClick={() => onSelect(type)}
        className="px-4 py-2 bg-indigo-600 text-white font-semibold rounded-full hover:bg-indigo-500 transition-colors duration-300 text-sm"
      >
        {type}
      </button>
    ))}
  </div>
);

const TemplateSelector: React.FC<{ templates: (Template & { type?: DesignType })[], onSelect: (template: Template) => void, onHover: (template: Template | null, element: HTMLButtonElement | null) => void, emptyMessage: string }> = ({ templates, onSelect, onHover, emptyMessage }) => (
    <div className="pt-2">
        {templates.length > 0 ? (
            <div className="flex overflow-x-auto gap-3 pb-3 -mx-4 px-4">
            {templates.map(template => (
                <button
                    key={template.id}
                    onClick={() => onSelect(template)}
                    onMouseEnter={(e) => onHover(template, e.currentTarget)}
                    onMouseLeave={() => onHover(null, null)}
                    className="flex-shrink-0 w-32 text-center group relative"
                >
                    <div className="relative">
                        <img 
                            src={template.thumbnailUrl} 
                            alt={template.name} 
                            className="w-full h-20 object-cover rounded-lg border-2 border-gray-600 group-hover:border-indigo-500 transition-all duration-300"
                        />
                        {template.type && (
                            <div className="absolute top-1 left-1 bg-black/70 backdrop-blur-[2px] text-[8px] text-white px-1.5 py-0.5 rounded-sm uppercase font-bold tracking-wider">
                                {template.type}
                            </div>
                        )}
                    </div>
                    <span className="block mt-2 text-xs text-gray-400 group-hover:text-white transition-colors duration-300">{template.name}</span>
                </button>
            ))}
            </div>
        ) : (
            <div className="text-center py-4 text-gray-500 text-sm">
                {emptyMessage}
            </div>
        )}
    </div>
);

const ChatMessageItem: React.FC<{ message: ChatMessage }> = ({ message }) => {
  const isBot = message.author === MessageAuthor.BOT;
  return (
    <div className={`flex items-start gap-3 ${isBot ? '' : 'justify-end'}`}>
      {isBot && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center">
          <BotIcon className="w-5 h-5 text-white" />
        </div>
      )}
      <div
        className={`max-w-xs md:max-w-sm px-4 py-2 rounded-2xl ${
          isBot
            ? 'bg-gray-700 text-gray-200 rounded-tl-none'
            : 'bg-blue-600 text-white rounded-br-none'
        }`}
      >
        <p className="text-sm whitespace-pre-line">{message.text}</p>
      </div>
      {!isBot && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center">
          <UserIcon className="w-5 h-5 text-gray-300" />
        </div>
      )}
    </div>
  );
};

const ChatPanel: React.FC<ChatPanelProps> = ({
  messages,
  currentPrompt,
  setCurrentPrompt,
  onSendMessage,
  isLoading,
  designType,
  onSelectDesignType,
  allTemplates,
  selectedTemplate,
  onSelectTemplate,
  onTemplateHoverChange,
  language,
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const t = translations[language];
  
  const [hoveredTemplateInfo, setHoveredTemplateInfo] = useState<{ template: Template; element: HTMLButtonElement } | null>(null);
  const [templateSearch, setTemplateSearch] = useState('');
  const [previewStyle, setPreviewStyle] = useState<React.CSSProperties>({
      opacity: 0,
      transform: 'translateY(10px)',
      transition: 'opacity 200ms ease-out, transform 200ms ease-out',
      pointerEvents: 'none',
      zIndex: 50,
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (hoveredTemplateInfo) {
        const rect = hoveredTemplateInfo.element.getBoundingClientRect();
        const tooltipWidth = 256; // 16rem
        const tooltipHeight = 150; // Approximate height

        const top = rect.top - tooltipHeight - 12; // 12px gap
        let left = rect.left + rect.width / 2 - tooltipWidth / 2;

        // Constrain to viewport
        if (left < 16) left = 16;
        if (left + tooltipWidth > window.innerWidth - 16) {
            left = window.innerWidth - tooltipWidth - 16;
        }
        
        setPreviewStyle(prev => ({
            ...prev,
            position: 'fixed',
            width: `${tooltipWidth}px`,
            top: `${top}px`,
            left: `${left}px`,
            opacity: 1,
            transform: 'translateY(0)',
            pointerEvents: 'auto',
        }));
    } else {
        setPreviewStyle(prev => ({
            ...prev,
            opacity: 0,
            transform: 'translateY(10px)',
            pointerEvents: 'none',
        }));
    }
  }, [hoveredTemplateInfo]);

  const handleTemplateHover = (template: Template | null, element: HTMLButtonElement | null) => {
    if (template && element) {
        setHoveredTemplateInfo({ template, element });
        onTemplateHoverChange(true);
    } else {
        setHoveredTemplateInfo(null);
        onTemplateHoverChange(false);
    }
  };

  const showDesignTypeSelector = !designType;
  const showTemplateSelector = designType && !selectedTemplate;
  const showPromptInput = designType && selectedTemplate;

  const filteredTemplates = useMemo(() => {
    if (!designType) return [];
    
    // If no search query, return templates for current design type
    if (!templateSearch.trim()) {
        return allTemplates[designType] || [];
    }

    // Global search across all categories
    const searchLower = templateSearch.toLowerCase();
    const results: (Template & { type: DesignType })[] = [];
    
    Object.entries(allTemplates).forEach(([type, list]) => {
        const matches = (list as Template[]).filter(t => 
            t.name.toLowerCase().includes(searchLower) ||
            t.description.toLowerCase().includes(searchLower)
        );
        matches.forEach(m => results.push({ ...m, type: type as DesignType }));
    });
    
    return results;
  }, [designType, allTemplates, templateSearch]);

  const handleSelectTemplateInternal = (template: Template) => {
    // Check if the template has an attached type (from global search)
    const type = (template as any).type as DesignType | undefined;
    onSelectTemplate(template, type);
  };

  return (
    <div className="relative flex flex-col h-full bg-gray-800 rounded-t-2xl md:rounded-l-2xl md:rounded-tr-none border-b md:border-b-0 md:border-r border-gray-700/50">
      <div className="flex-1 p-4 overflow-y-auto">
        <div className="space-y-4">
          {messages.map((msg, index) => (
            <ChatMessageItem key={index} message={msg} />
          ))}
          {isLoading && (
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center">
                <BotIcon className="w-5 h-5 text-white" />
              </div>
              <div className="bg-gray-700 px-4 py-3 rounded-2xl rounded-tl-none">
                <div className="flex items-center justify-center space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse [animation-delay:-0.3s]"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse [animation-delay:-0.15s]"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <div style={previewStyle} className="bg-gray-900/95 backdrop-blur-md border border-gray-700 rounded-lg shadow-2xl overflow-hidden">
        {hoveredTemplateInfo && (
            <>
                <img 
                    src={hoveredTemplateInfo.template.thumbnailUrl} 
                    alt={`${hoveredTemplateInfo.template.name} Preview`} 
                    className="w-full h-32 object-cover" 
                />
                <div className="p-3">
                    <h4 className="font-bold text-white truncate">{hoveredTemplateInfo.template.name}</h4>
                    <p className="text-xs text-gray-400 mt-1 max-h-20 overflow-y-auto">
                        {hoveredTemplateInfo.template.description}
                    </p>
                </div>
            </>
        )}
      </div>

      <div className="p-4 border-t border-gray-700/50 bg-gray-800 md:rounded-bl-2xl">
        {showDesignTypeSelector && <DesignTypeSelector onSelect={onSelectDesignType} />}
        {showTemplateSelector && (
          <div>
            <div className="relative mb-3">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                    <SearchIcon className="w-5 h-5 text-gray-400" />
                </span>
                <input
                    type="search"
                    value={templateSearch}
                    onChange={(e) => setTemplateSearch(e.target.value)}
                    placeholder={t.searchTemplates}
                    className="w-full bg-gray-700 text-white placeholder-gray-400 pl-10 pr-4 py-2 rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-shadow"
                    aria-label="Search templates"
                />
            </div>
            <TemplateSelector templates={filteredTemplates} onSelect={handleSelectTemplateInternal} onHover={handleTemplateHover} emptyMessage={t.noTemplates} />
          </div>
        )}
        {showPromptInput && (
          <form onSubmit={onSendMessage} className="flex items-center gap-3">
            <input
              type="text"
              value={currentPrompt}
              onChange={(e) => setCurrentPrompt(e.target.value)}
              placeholder={t.typeMessage}
              className="flex-1 bg-gray-700 text-white placeholder-gray-400 px-4 py-3 rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-shadow"
              disabled={isLoading}
              aria-label="Design prompt"
            />
            <button
              type="submit"
              disabled={isLoading || !currentPrompt.trim()}
              className="flex-shrink-0 w-12 h-12 bg-indigo-600 text-white rounded-full flex items-center justify-center hover:bg-indigo-500 transition-colors duration-300 disabled:bg-gray-600 disabled:cursor-not-allowed"
              aria-label="Send prompt"
            >
              <SendIcon className="w-6 h-6" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ChatPanel;
