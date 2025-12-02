
import React, { useState, useCallback, useEffect } from 'react';
import ChatPanel from './components/ChatPanel';
import CanvasPanel from './components/CanvasPanel';
import { getDesignPlan, generateImage, generatePostCopy, generateVideo, generateAudiobook, enrichContent, performResearch, correctGrammar } from './services/geminiService';
import type { ChatMessage, DesignContent, DesignType, Template, FilterType, TextFormat, AnimationType, Language, SavedDesign } from './types';
import { MessageAuthor, FilterType as FilterTypeEnum, AnimationType as AnimationTypeEnum } from './types';
import { templates } from './templates';
import { translations, languageNames } from './translations';
import HomeIcon from './components/icons/HomeIcon';

interface ResearchResult {
    text: string;
    sources: { title: string; uri: string }[];
}

const App: React.FC = () => {
  // Initialize language from local storage or default to English
  const [language, setLanguage] = useState<Language>(() => {
    return (localStorage.getItem('beekwriter_language') as Language) || 'en';
  });

  // Persist language selection
  useEffect(() => {
    localStorage.setItem('beekwriter_language', language);
  }, [language]);

  const t = translations[language];

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  // Initialize greeting when language changes or on mount
  useEffect(() => {
    // Only set initial message if empty
    if (messages.length === 0) {
        setMessages([{
            author: MessageAuthor.BOT,
            text: t.initialGreeting
        }]);
    }
  }, [language, t.initialGreeting]);

  const [currentPrompt, setCurrentPrompt] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [designType, setDesignType] = useState<DesignType | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [isTemplatePreviewActive, setIsTemplatePreviewActive] = useState<boolean>(false);
  
  // Video generation state
  const [isGeneratingVideo, setIsGeneratingVideo] = useState<boolean>(false);
  const [videoGenerationStatus, setVideoGenerationStatus] = useState<string>('');
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
  const [apiKeySelected, setApiKeySelected] = useState<boolean>(false);

  // Image generation state (AI Agent)
  const [isGeneratingImage, setIsGeneratingImage] = useState<boolean>(false);

  // Audio generation state
  const [isGeneratingAudio, setIsGeneratingAudio] = useState<boolean>(false);

  // Content enrichment state
  const [isEnrichingContent, setIsEnrichingContent] = useState<boolean>(false);

  // Grammar correction state
  const [isCorrectingGrammar, setIsCorrectingGrammar] = useState<boolean>(false);
  
  // Research State
  const [isResearchModalOpen, setIsResearchModalOpen] = useState<boolean>(false);
  const [isResearching, setIsResearching] = useState<boolean>(false);
  const [researchResult, setResearchResult] = useState<ResearchResult | null>(null);
  
  // History / Saved Designs
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState<boolean>(false);
  const [savedDesigns, setSavedDesigns] = useState<SavedDesign[]>(() => {
    const saved = localStorage.getItem('beekwriter_history');
    return saved ? JSON.parse(saved) : [];
  });
  const [currentDesignId, setCurrentDesignId] = useState<string | null>(null);

  // History state for Undo/Redo
  const [history, setHistory] = useState<DesignContent[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);

  const currentDesign = history[historyIndex] ?? null;

  useEffect(() => {
    // Check for API key on initial load
    if (window.aistudio) {
      window.aistudio.hasSelectedApiKey().then(setApiKeySelected);
    }
  }, []);
  
  // Persist history to localStorage
  useEffect(() => {
    localStorage.setItem('beekwriter_history', JSON.stringify(savedDesigns));
  }, [savedDesigns]);

  // Autosave current design to history list
  useEffect(() => {
    if (currentDesign && designType && selectedTemplate) {
        setSavedDesigns(prev => {
            const now = Date.now();
            if (currentDesignId) {
                // Update existing session
                return prev.map(d => d.id === currentDesignId ? {
                    ...d,
                    lastModified: now,
                    content: currentDesign,
                    messages: messages,
                    designType,
                    template: selectedTemplate
                } : d);
            } else {
                return prev;
            }
        });
    }
  }, [currentDesign, messages, designType, selectedTemplate, currentDesignId]);

  const handleHome = useCallback(() => {
    // Refresh the application to reset all state
    window.location.reload();
  }, []);

  const handleSendMessage = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPrompt.trim() || isLoading || !designType || !selectedTemplate) return;

    const userMessage: ChatMessage = { author: MessageAuthor.USER, text: currentPrompt };
    setMessages(prev => [...prev, userMessage]);
    setCurrentPrompt('');
    setIsLoading(true);
    setGeneratedVideoUrl(null); // Reset video on new design

    try {
      const designPlan = await getDesignPlan(currentPrompt, messages, designType, selectedTemplate, language);
      if (!designPlan) {
        throw new Error("Failed to get a design plan.");
      }
      
      const botReply: ChatMessage = { author: MessageAuthor.BOT, text: designPlan.reply };
      setMessages(prev => [...prev, botReply]);
      
      const imageUrl = await generateImage(designPlan.imagePrompt);
      const postCopy = await generatePostCopy(designPlan.topic, designPlan.imagePrompt, designType, selectedTemplate, language);

      if (!imageUrl || !postCopy) {
        throw new Error("Failed to generate complete design content.");
      }

      const newDesignContent: DesignContent = {
        imageUrl,
        headline: postCopy.headline,
        body: postCopy.body,
        filter: FilterTypeEnum.NONE,
        headlineFormat: { bold: false, italic: false, underline: false, strikethrough: false },
        bodyFormat: { bold: false, italic: false, underline: false, strikethrough: false },
        headlineAnimation: AnimationTypeEnum.SLIDE_UP,
        bodyAnimation: AnimationTypeEnum.SLIDE_UP,
        imagePrompt: designPlan.imagePrompt,
        audioUrl: undefined,
      };

      const newHistory = [...history.slice(0, historyIndex + 1), newDesignContent];
      setHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);
      
      // Setup session ID if not exists
      if (!currentDesignId) {
          const newId = crypto.randomUUID();
          setCurrentDesignId(newId);
          setSavedDesigns(prev => [{
              id: newId,
              timestamp: Date.now(),
              lastModified: Date.now(),
              designType,
              template: selectedTemplate,
              content: newDesignContent,
              messages: [...messages, userMessage, botReply]
          }, ...prev]);
      }

    } catch (error) {
      console.error("Design flow error:", error);
      const errorMessage: ChatMessage = {
        author: MessageAuthor.BOT,
        text: t.errorDesign
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [currentPrompt, isLoading, messages, designType, selectedTemplate, history, historyIndex, language, t, currentDesignId]);

  const handleRegenerateImage = useCallback(async () => {
    if (!currentDesign?.imagePrompt || isGeneratingImage) return;

    setIsGeneratingImage(true);
    try {
        const newImageUrl = await generateImage(currentDesign.imagePrompt);
        if (newImageUrl) {
            const newDesign = { ...currentDesign, imageUrl: newImageUrl };
            const newHistory = [...history.slice(0, historyIndex + 1), newDesign];
            setHistory(newHistory);
            setHistoryIndex(newHistory.length - 1);
            setGeneratedVideoUrl(null); // Invalidate video if image changes
        }
    } catch (error) {
        console.error("Error regenerating image:", error);
        setMessages(prev => [...prev, {
            author: MessageAuthor.BOT,
            text: t.errorRegenerate
        }]);
    } finally {
        setIsGeneratingImage(false);
    }
  }, [currentDesign, isGeneratingImage, history, historyIndex, t]);

  const handleEnrichContent = useCallback(async () => {
      if (!currentDesign?.headline || !currentDesign?.body || !designType || !selectedTemplate || isEnrichingContent) return;

      setIsEnrichingContent(true);
      try {
          const enriched = await enrichContent(currentDesign.headline, currentDesign.body, designType, selectedTemplate, language);
          if (enriched) {
              const newDesign = { ...currentDesign, headline: enriched.headline, body: enriched.body };
              const newHistory = [...history.slice(0, historyIndex + 1), newDesign];
              setHistory(newHistory);
              setHistoryIndex(newHistory.length - 1);
          } else {
             throw new Error("Enrichment returned null");
          }
      } catch (error) {
           console.error("Error enriching content:", error);
           setMessages(prev => [...prev, {
              author: MessageAuthor.BOT,
              text: t.errorEnrich
          }]);
      } finally {
          setIsEnrichingContent(false);
      }
  }, [currentDesign, isEnrichingContent, designType, selectedTemplate, history, historyIndex, language, t]);

  const handleCorrectGrammar = useCallback(async () => {
      if (!currentDesign?.headline || !currentDesign?.body || isCorrectingGrammar) return;

      setIsCorrectingGrammar(true);
      try {
          const corrected = await correctGrammar(currentDesign.headline, currentDesign.body);
          if (corrected) {
              const newDesign = { ...currentDesign, headline: corrected.headline, body: corrected.body };
              const newHistory = [...history.slice(0, historyIndex + 1), newDesign];
              setHistory(newHistory);
              setHistoryIndex(newHistory.length - 1);
          } else {
             throw new Error("Grammar correction returned null");
          }
      } catch (error) {
           console.error("Error correcting grammar:", error);
           setMessages(prev => [...prev, {
              author: MessageAuthor.BOT,
              text: t.errorGrammar
          }]);
      } finally {
          setIsCorrectingGrammar(false);
      }
  }, [currentDesign, isCorrectingGrammar, history, historyIndex, t]);

  const handleGenerateAudio = useCallback(async () => {
      if (!currentDesign?.headline || !currentDesign?.body || isGeneratingAudio) return;
      
      setIsGeneratingAudio(true);
      try {
          const audioUrl = await generateAudiobook(currentDesign.headline, currentDesign.body);
          if (audioUrl) {
              const newDesign = { ...currentDesign, audioUrl };
              const newHistory = [...history.slice(0, historyIndex + 1), newDesign];
              setHistory(newHistory);
              setHistoryIndex(newHistory.length - 1);
          } else {
              throw new Error("Failed to generate audio URL");
          }
      } catch(error) {
          console.error("Error generating audiobook:", error);
           setMessages(prev => [...prev, {
            author: MessageAuthor.BOT,
            text: t.errorAudio
        }]);
      } finally {
          setIsGeneratingAudio(false);
      }
  }, [currentDesign, isGeneratingAudio, history, historyIndex, t]);

  const handleGenerateVideo = useCallback(async () => {
    if (!currentDesign || isGeneratingVideo || !designType || !selectedTemplate) {
        if (!designType || !selectedTemplate) {
            setMessages(prev => [...prev, { author: MessageAuthor.BOT, text: "Cannot generate a video without a selected design type and template." }]);
        }
        return;
    }

    try {
        if (window.aistudio && !apiKeySelected) {
            await window.aistudio.openSelectKey();
            // Assume success to avoid race conditions
            setApiKeySelected(true); 
        }

        setIsGeneratingVideo(true);
        setGeneratedVideoUrl(null);

        const videoUrl = await generateVideo(currentDesign, designType, selectedTemplate, setVideoGenerationStatus);

        if (videoUrl) {
            setGeneratedVideoUrl(videoUrl);
        } else {
            throw new Error("Video generation returned no URL.");
        }

    } catch (error) {
        console.error("Video generation failed:", error);
        let errorMessage = t.errorVideo;
        if (error instanceof Error && error.message.includes("Requested entity was not found")) {
            errorMessage = t.errorKey;
            setApiKeySelected(false); // Reset key state to re-trigger selection
        }
        setMessages(prev => [...prev, { author: MessageAuthor.BOT, text: errorMessage }]);
    } finally {
        setIsGeneratingVideo(false);
        setVideoGenerationStatus('');
    }
  }, [currentDesign, isGeneratingVideo, apiKeySelected, designType, selectedTemplate, t]);
  
  const handleResearch = useCallback(async (query: string, mode: 'google' | 'amazon' | 'perplexity') => {
      setIsResearching(true);
      setResearchResult(null);
      try {
          // Check for API Key for research (needs search tool)
          if (window.aistudio && !apiKeySelected) {
            await window.aistudio.openSelectKey();
            setApiKeySelected(true);
          }

          const result = await performResearch(query, mode, language);
          if (result) {
              setResearchResult(result);
          } else {
              throw new Error("No research result returned");
          }
      } catch(error) {
          console.error("Research error:", error);
          setResearchResult({ text: t.errorResearch, sources: [] });
      } finally {
          setIsResearching(false);
      }
  }, [apiKeySelected, language, t]);

  const handleSelectDesignType = (type: DesignType) => {
    setDesignType(type);
    setSelectedTemplate(null);
    setHistory([]);
    setHistoryIndex(-1);
    setGeneratedVideoUrl(null);
    setCurrentDesignId(null); // Reset session ID for new flow
    setMessages(prev => [...prev, {
      author: MessageAuthor.BOT,
      text: t.selectDesignType.replace('{type}', type)
    }]);
  };
  
  const handleSelectTemplate = (template: Template, type?: DesignType) => {
    if (type && type !== designType) {
        setDesignType(type);
        // We do not clear history here to preserve content when switching templates across types
    }
    setSelectedTemplate(template);
    
    // Only send chat message if starting fresh
    if (history.length === 0) {
        setMessages(prev => [...prev, {
            author: MessageAuthor.BOT,
            text: t.selectTemplate.replace('{template}', template.name)
        }]);
    }
  }
  
  const handleLoadDesign = (design: SavedDesign) => {
      setDesignType(design.designType);
      setSelectedTemplate(design.template);
      setHistory([design.content]);
      setHistoryIndex(0);
      setMessages(design.messages);
      setCurrentDesignId(design.id);
      setIsHistoryModalOpen(false);
      setGeneratedVideoUrl(null);
  };
  
  const handleDeleteDesign = (id: string) => {
      setSavedDesigns(prev => prev.filter(d => d.id !== id));
      if (currentDesignId === id) {
          setCurrentDesignId(null); // Detach if we deleted current
      }
  };

  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setGeneratedVideoUrl(null);
    }
  }, [historyIndex]);

  const handleRedo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setGeneratedVideoUrl(null);
    }
  }, [historyIndex, history.length]);

  const handleApplyFilter = useCallback((filter: FilterType) => {
    if (historyIndex < 0) return;
    const newHistory = [...history];
    const currentDesign = newHistory[historyIndex];
    if (currentDesign) {
      const newDesign = { ...currentDesign, filter };
      const updatedHistory = [...newHistory.slice(0, historyIndex), newDesign];
      setHistory(updatedHistory);
    }
  }, [history, historyIndex]);


  const handleUpdateTextFormat = useCallback((
    element: 'headline' | 'body',
    formatKey: keyof TextFormat
  ) => {
    if (historyIndex < 0) return;
    const newHistory = [...history];
    const currentDesign = newHistory[historyIndex];
    if (currentDesign) {
      const formatProp = element === 'headline' ? 'headlineFormat' : 'bodyFormat';
      const currentFormat = currentDesign[formatProp];
      const newFormat = {
        ...currentFormat,
        [formatKey]: !currentFormat[formatKey],
      };
      const newDesign = { ...currentDesign, [formatProp]: newFormat };
      const updatedHistory = [...newHistory.slice(0, historyIndex), newDesign];
      setHistory(updatedHistory);
    }
  }, [history, historyIndex]);

  const handleUpdateAnimation = useCallback((
    element: 'headline' | 'body',
    animation: AnimationType
  ) => {
    if (historyIndex < 0) return;
    const newHistory = [...history];
    const currentDesign = newHistory[historyIndex];
    if (currentDesign) {
      const animationProp = element === 'headline' ? 'headlineAnimation' : 'bodyAnimation';
      const newDesign = { ...currentDesign, [animationProp]: animation };
      const updatedHistory = [...newHistory.slice(0, historyIndex), newDesign];
      setHistory(updatedHistory);
    }
  }, [history, historyIndex]);
  
  const handlePublishDesign = useCallback(() => {
    if (currentDesign) {
      console.log('Publishing design:', JSON.stringify(currentDesign, null, 2));
      setMessages(prev => [...prev, {
        author: MessageAuthor.BOT,
        text: t.publishing
      }]);
    }
  }, [currentDesign, t]);

  return (
    <div className="h-dvh w-screen bg-black flex flex-col overflow-hidden">
        {/* Header Bar for Controls */}
        <header className="flex justify-between items-center p-3 shrink-0 z-50 bg-black/20 backdrop-blur-sm border-b border-white/5">
            <button 
                onClick={handleHome}
                className="flex items-center gap-2 text-white hover:text-indigo-400 transition-colors group"
                title={t.goHome}
            >
                <div className="p-2 rounded-lg bg-gray-800 group-hover:bg-gray-700 transition-colors">
                    <HomeIcon className="w-5 h-5" />
                </div>
                <span className="font-bold text-lg tracking-tight hidden md:block">BeekWriter AI</span>
            </button>

            <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as Language)}
                className="bg-gray-800 text-white text-sm border border-gray-600 rounded-lg px-3 py-1 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            >
                {Object.entries(languageNames).map(([code, name]) => (
                    <option key={code} value={code}>{name}</option>
                ))}
            </select>
        </header>

        <main className={`flex-1 w-full max-w-7xl mx-auto flex flex-col md:flex-row bg-gray-900/50 backdrop-blur-xl border border-gray-700/50 shadow-2xl shadow-indigo-500/10 rounded-2xl transition-all duration-300 mb-4 md:mb-8 overflow-hidden mx-4 md:mx-auto`}>
          <div className="w-full md:w-1/2 lg:w-2/5 h-1/2 md:h-full flex flex-col">
            <ChatPanel
              messages={messages}
              currentPrompt={currentPrompt}
              setCurrentPrompt={setCurrentPrompt}
              onSendMessage={handleSendMessage}
              isLoading={isLoading}
              designType={designType}
              onSelectDesignType={handleSelectDesignType}
              allTemplates={templates}
              selectedTemplate={selectedTemplate}
              onSelectTemplate={handleSelectTemplate}
              onTemplateHoverChange={setIsTemplatePreviewActive}
              language={language}
            />
          </div>
          <div className="w-full md:w-1/2 lg:w-3/5 h-1/2 md:h-full flex flex-col">
            <CanvasPanel
              designContent={currentDesign}
              isLoading={isLoading}
              designType={designType}
              template={selectedTemplate}
              onUndo={handleUndo}
              onRedo={handleRedo}
              canUndo={historyIndex > 0}
              canRedo={historyIndex < history.length - 1}
              onApplyFilter={handleApplyFilter}
              onUpdateTextFormat={handleUpdateTextFormat}
              onUpdateAnimation={handleUpdateAnimation}
              onGenerateVideo={handleGenerateVideo}
              isGeneratingVideo={isGeneratingVideo}
              videoGenerationStatus={videoGenerationStatus}
              generatedVideoUrl={generatedVideoUrl}
              onPublish={handlePublishDesign}
              onRegenerateImage={handleRegenerateImage}
              isGeneratingImage={isGeneratingImage}
              onGenerateAudio={handleGenerateAudio}
              isGeneratingAudio={isGeneratingAudio}
              onEnrichContent={handleEnrichContent}
              isEnrichingContent={isEnrichingContent}
              onCorrectGrammar={handleCorrectGrammar}
              isCorrectingGrammar={isCorrectingGrammar}
              // Research Props
              onResearch={handleResearch}
              isResearching={isResearching}
              researchResult={researchResult}
              isResearchModalOpen={isResearchModalOpen}
              setIsResearchModalOpen={setIsResearchModalOpen}
              // History Props
              savedDesigns={savedDesigns}
              onLoadDesign={handleLoadDesign}
              onDeleteDesign={handleDeleteDesign}
              isHistoryModalOpen={isHistoryModalOpen}
              setIsHistoryModalOpen={setIsHistoryModalOpen}
              // Template Props
              allTemplates={templates} // Pass all templates for global search
              onSelectTemplate={handleSelectTemplate}
              language={language}
            />
          </div>
        </main>
    </div>
  );
};

export default App;
