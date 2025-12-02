
import React, { useState, useRef, useEffect } from 'react';
import type { DesignContent, DesignType, Template, FilterType, TextFormat, AnimationType, Language, SavedDesign } from '../types';
import { DesignType as DesignTypeEnum, FilterType as FilterTypeEnum, AnimationType as AnimationTypeEnum } from '../types';
import DownloadIcon from './icons/DownloadIcon';
import ExportIcon from './icons/ExportIcon';
import UndoIcon from './icons/UndoIcon';
import RedoIcon from './icons/RedoIcon';
import BoldIcon from './icons/BoldIcon';
import ItalicIcon from './icons/ItalicIcon';
import UnderlineIcon from './icons/UnderlineIcon';
import StrikethroughIcon from './icons/StrikethroughIcon';
import VideoIcon from './icons/VideoIcon';
import FadeInIcon from './icons/FadeInIcon';
import SlideUpIcon from './icons/SlideUpIcon';
import NoAnimationIcon from './icons/NoAnimationIcon';
import ShareIcon from './icons/ShareIcon';
import TwitterIcon from './icons/TwitterIcon';
import CopyIcon from './icons/CopyIcon';
import WipeInIcon from './icons/WipeInIcon';
import FlyInIcon from './icons/FlyInIcon';
import PublishIcon from './icons/PublishIcon';
import BotIcon from './icons/BotIcon';
import AudioIcon from './icons/AudioIcon';
import MagicWandIcon from './icons/MagicWandIcon';
import GrammarIcon from './icons/GrammarIcon';
import DevicePhoneIcon from './icons/DevicePhoneIcon';
import DeviceTabletIcon from './icons/DeviceTabletIcon';
import DeviceDesktopIcon from './icons/DeviceDesktopIcon';
import ResearchIcon from './icons/ResearchIcon';
import HistoryIcon from './icons/HistoryIcon';
import LayoutIcon from './icons/LayoutIcon';
import SearchIcon from './icons/SearchIcon';
import { translations } from '../translations';

interface ResearchResult {
    text: string;
    sources: { title: string; uri: string }[];
}

interface CanvasPanelProps {
  designContent: DesignContent | null;
  isLoading: boolean;
  designType: DesignType | null;
  template: Template | null;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onApplyFilter: (filter: FilterType) => void;
  onUpdateTextFormat: (element: 'headline' | 'body', formatKey: keyof TextFormat) => void;
  onUpdateAnimation: (element: 'headline' | 'body', animation: AnimationType) => void;
  onGenerateVideo: () => void;
  isGeneratingVideo: boolean;
  videoGenerationStatus: string;
  generatedVideoUrl: string | null;
  onPublish: () => void;
  onRegenerateImage: () => void;
  isGeneratingImage: boolean;
  onGenerateAudio: () => void;
  isGeneratingAudio: boolean;
  onEnrichContent: () => void;
  isEnrichingContent: boolean;
  onCorrectGrammar: () => void;
  isCorrectingGrammar: boolean;
  
  // Research props
  onResearch: (query: string, mode: 'google' | 'amazon' | 'perplexity') => void;
  isResearching: boolean;
  researchResult: ResearchResult | null;
  isResearchModalOpen: boolean;
  setIsResearchModalOpen: (isOpen: boolean) => void;
  
  // History Props
  savedDesigns: SavedDesign[];
  onLoadDesign: (design: SavedDesign) => void;
  onDeleteDesign: (id: string) => void;
  isHistoryModalOpen: boolean;
  setIsHistoryModalOpen: (isOpen: boolean) => void;
  
  // Template Switcher Props
  allTemplates: Record<DesignType, Template[]>;
  onSelectTemplate: (template: Template, type?: DesignType) => void;

  language: Language;
}

type DeviceType = 'mobile' | 'tablet' | 'desktop';

const getCssFilterValue = (filter: FilterType): string => {
  switch (filter) {
    case FilterTypeEnum.GRAYSCALE: return 'grayscale(100%)';
    case FilterTypeEnum.SEPIA: return 'sepia(100%)';
    case FilterTypeEnum.INVERT: return 'invert(100%)';
    case FilterTypeEnum.NONE:
    default:
      return 'none';
  }
};

const getTextStyles = (format: TextFormat): React.CSSProperties => {
    const decorations = [];
    if (format.underline) decorations.push('underline');
    if (format.strikethrough) decorations.push('line-through');

    return {
        fontWeight: format.bold ? 'bold' : 'normal',
        fontStyle: format.italic ? 'italic' : 'normal',
        textDecoration: decorations.join(' ') || 'none',
    };
};

const getAnimationClass = (animation: AnimationType): string => {
  switch (animation) {
    case AnimationTypeEnum.FADE_IN:
      return 'animate-fade-in';
    case AnimationTypeEnum.SLIDE_UP:
      return 'animate-fade-in-up';
    case AnimationTypeEnum.WIPE_IN:
      return 'animate-wipe-in';
    case AnimationTypeEnum.FLY_IN:
      return 'animate-fly-in';
    case AnimationTypeEnum.NONE:
    default:
      return '';
  }
};

const SkeletonLoader: React.FC = () => (
  <div className="w-full max-w-md mx-auto bg-gray-800 rounded-lg shadow-lg animate-pulse p-6">
    <div className="aspect-square bg-gray-700 rounded-md mb-4"></div>
    <div className="h-6 bg-gray-700 rounded w-3/4 mb-3"></div>
    <div className="h-4 bg-gray-700 rounded w-full mb-2"></div>
    <div className="h-4 bg-gray-700 rounded w-5/6"></div>
  </div>
);

const TextFormatControls: React.FC<{
  currentFormat: TextFormat;
  onUpdate: (formatKey: keyof TextFormat) => void;
}> = ({ currentFormat, onUpdate }) => {
  const controls: { key: keyof TextFormat, icon: React.ReactNode, title: string }[] = [
    { key: 'bold', icon: <BoldIcon className="w-4 h-4" />, title: 'Bold' },
    { key: 'italic', icon: <ItalicIcon className="w-4 h-4" />, title: 'Italic' },
    { key: 'underline', icon: <UnderlineIcon className="w-4 h-4" />, title: 'Underline' },
    { key: 'strikethrough', icon: <StrikethroughIcon className="w-4 h-4" />, title: 'Strikethrough' },
  ];
  return (
    <div className="flex items-center gap-1 p-1 bg-gray-900/80 backdrop-blur-sm border border-gray-700 rounded-md shadow-lg">
      {controls.map(({ key, icon, title }) => (
        <button
          key={key}
          onClick={() => onUpdate(key)}
          title={title}
          className={`p-2 rounded transition-colors duration-200 ${
            currentFormat[key]
              ? 'bg-indigo-600 text-white'
              : 'text-gray-300 hover:bg-gray-700'
          }`}
        >
          {icon}
        </button>
      ))}
    </div>
  );
};

const AnimationControls: React.FC<{
  currentAnimation: AnimationType;
  onUpdate: (animation: AnimationType) => void;
}> = ({ currentAnimation, onUpdate }) => {
  const controls: { key: AnimationType, icon: React.ReactNode, title: string }[] = [
    { key: AnimationTypeEnum.NONE, icon: <NoAnimationIcon className="w-4 h-4" />, title: 'No Animation' },
    { key: AnimationTypeEnum.FADE_IN, icon: <FadeInIcon className="w-4 h-4" />, title: 'Fade In' },
    { key: AnimationTypeEnum.SLIDE_UP, icon: <SlideUpIcon className="w-4 h-4" />, title: 'Slide Up' },
    { key: AnimationTypeEnum.WIPE_IN, icon: <WipeInIcon className="w-4 h-4" />, title: 'Wipe In' },
    { key: AnimationTypeEnum.FLY_IN, icon: <FlyInIcon className="w-4 h-4" />, title: 'Fly In' },
  ];
  return (
    <div className="flex items-center gap-1 p-1 bg-gray-900/80 backdrop-blur-sm border border-gray-700 rounded-md shadow-lg">
      {controls.map(({ key, icon, title }) => (
        <button
          key={key}
          onClick={() => onUpdate(key)}
          title={title}
          className={`p-2 rounded transition-colors duration-200 ${
            currentAnimation === key
              ? 'bg-indigo-600 text-white'
              : 'text-gray-300 hover:bg-gray-700'
          }`}
        >
          {icon}
        </button>
      ))}
    </div>
  );
};

interface ContentComponentProps {
    designContent: DesignContent;
    template: Template;
    onUpdateTextFormat: (element: 'headline' | 'body', formatKey: keyof TextFormat) => void;
    onUpdateAnimation: (element: 'headline' | 'body', animation: AnimationType) => void;
    previewDevice?: DeviceType;
}

const SocialMediaPost: React.FC<ContentComponentProps> = ({ designContent, template, onUpdateTextFormat, onUpdateAnimation }) => (
    <div className="relative w-full aspect-square bg-gray-800 rounded-lg overflow-hidden shadow-2xl group">
        {designContent.imageUrl && (
        <img
            src={designContent.imageUrl}
            alt="Generated Design"
            className="absolute inset-0 w-full h-full object-cover transition-all duration-500"
            style={{ filter: getCssFilterValue(designContent.filter) }}
        />
        )}
        <div className="absolute inset-0 bg-black/40 bg-gradient-to-t from-black/80 to-transparent p-8 flex flex-col justify-end">
            <div className="relative group/headline mb-4">
                <h2
                    className={`text-3xl font-bold text-white mb-2 drop-shadow-md ${getAnimationClass(designContent.headlineAnimation)}`}
                    style={getTextStyles(designContent.headlineFormat)}
                >
                    {designContent.headline}
                </h2>
                <div className="absolute -top-12 left-0 hidden group-hover/headline:flex gap-2 z-10">
                    <TextFormatControls currentFormat={designContent.headlineFormat} onUpdate={(k) => onUpdateTextFormat('headline', k)} />
                    <AnimationControls currentAnimation={designContent.headlineAnimation} onUpdate={(k) => onUpdateAnimation('headline', k)} />
                </div>
            </div>
            <div className="relative group/body">
                <p
                    className={`text-lg text-gray-200 drop-shadow-sm ${getAnimationClass(designContent.bodyAnimation)}`}
                    style={getTextStyles(designContent.bodyFormat)}
                >
                    {designContent.body}
                </p>
                <div className="absolute -top-12 left-0 hidden group-hover/body:flex gap-2 z-10">
                    <TextFormatControls currentFormat={designContent.bodyFormat} onUpdate={(k) => onUpdateTextFormat('body', k)} />
                    <AnimationControls currentAnimation={designContent.bodyAnimation} onUpdate={(k) => onUpdateAnimation('body', k)} />
                </div>
            </div>
        </div>
    </div>
);

const PresentationSlide: React.FC<ContentComponentProps> = ({ designContent, template, onUpdateTextFormat, onUpdateAnimation }) => (
    <div className="relative w-full aspect-video bg-white rounded-lg overflow-hidden shadow-2xl p-12 flex flex-col group">
      <div className="absolute inset-0 z-0 opacity-10">
        {designContent.imageUrl && (
            <img src={designContent.imageUrl} alt="bg" className="w-full h-full object-cover" style={{ filter: getCssFilterValue(designContent.filter) }} />
        )}
      </div>
      <div className="relative z-10 h-full flex flex-col">
        <div className="relative group/headline mb-8 border-b-4 border-indigo-600 pb-4">
             <h2
                className={`text-4xl font-bold text-gray-900 ${getAnimationClass(designContent.headlineAnimation)}`}
                style={getTextStyles(designContent.headlineFormat)}
            >
                {designContent.headline}
            </h2>
            <div className="absolute top-0 right-0 hidden group-hover/headline:flex gap-2">
                 <TextFormatControls currentFormat={designContent.headlineFormat} onUpdate={(k) => onUpdateTextFormat('headline', k)} />
                 <AnimationControls currentAnimation={designContent.headlineAnimation} onUpdate={(k) => onUpdateAnimation('headline', k)} />
            </div>
        </div>
        <div className="relative group/body flex-1">
            <div
                className={`text-2xl text-gray-700 space-y-4 leading-relaxed ${getAnimationClass(designContent.bodyAnimation)}`}
                style={getTextStyles(designContent.bodyFormat)}
            >
                {designContent.body?.split('\n').map((line, i) => (
                    <div key={i} className="flex items-start">
                        <span className="mr-3 text-indigo-600">•</span>
                        <span>{line.replace(/^- /, '')}</span>
                    </div>
                ))}
            </div>
             <div className="absolute top-0 right-0 hidden group-hover/body:flex gap-2">
                 <TextFormatControls currentFormat={designContent.bodyFormat} onUpdate={(k) => onUpdateTextFormat('body', k)} />
                 <AnimationControls currentAnimation={designContent.bodyAnimation} onUpdate={(k) => onUpdateAnimation('body', k)} />
            </div>
        </div>
      </div>
    </div>
);

const FullBook: React.FC<ContentComponentProps> = ({ designContent, template, onUpdateTextFormat, onUpdateAnimation, previewDevice }) => {
    const isMobile = previewDevice === 'mobile';
    return (
    <div className={`relative w-full ${isMobile ? 'aspect-[9/16]' : 'aspect-[3/4]'} bg-[#fdfbf7] rounded-l-lg shadow-2xl overflow-hidden flex flex-col border-r-4 border-gray-300`}>
         <div className="p-8 md:p-16 flex-1 overflow-y-auto">
            <div className="text-center mb-12 relative group/headline">
                <p className="text-sm uppercase tracking-widest text-gray-500 mb-4">Chapter One</p>
                <h2
                    className={`text-3xl md:text-5xl font-serif text-gray-900 mb-8 ${getAnimationClass(designContent.headlineAnimation)}`}
                    style={getTextStyles(designContent.headlineFormat)}
                >
                    {designContent.headline}
                </h2>
                 <div className="absolute top-0 right-0 hidden group-hover/headline:flex gap-2">
                     <TextFormatControls currentFormat={designContent.headlineFormat} onUpdate={(k) => onUpdateTextFormat('headline', k)} />
                 </div>
            </div>

            <div className="relative group/body">
                 {designContent.imageUrl && (
                    <div className="mb-8 float-left mr-6 w-1/2 md:w-1/3">
                         <img
                            src={designContent.imageUrl}
                            alt="Illustration"
                            className="rounded shadow-sm sepia-[.3]"
                             style={{ filter: getCssFilterValue(designContent.filter) }}
                        />
                    </div>
                )}
                 <div
                    className={`text-lg md:text-xl font-serif text-gray-800 leading-loose text-justify ${getAnimationClass(designContent.bodyAnimation)}`}
                    style={getTextStyles(designContent.bodyFormat)}
                >
                    {designContent.body?.split('\n').map((para, i) => (
                        <p key={i} className="mb-6 indent-8">{para}</p>
                    ))}
                </div>
                 <div className="absolute top-0 right-0 hidden group-hover/body:flex gap-2">
                     <TextFormatControls currentFormat={designContent.bodyFormat} onUpdate={(k) => onUpdateTextFormat('body', k)} />
                </div>
            </div>
         </div>
         <div className="h-12 border-t border-gray-200 flex items-center justify-between px-8 text-gray-400 text-sm font-serif">
             <span>BeekWriter Press</span>
             <span>1</span>
         </div>
    </div>
)};

const ScholarlyArticle: React.FC<ContentComponentProps> = ({ designContent, template, onUpdateTextFormat, onUpdateAnimation, previewDevice }) => {
    const isMobile = previewDevice === 'mobile';
    const isIEEE = template.id.includes('ieee');
    
    return (
    <div className={`relative w-full ${isMobile ? 'aspect-[9/16] overflow-y-auto' : 'aspect-[8.5/11]'} bg-white shadow-2xl p-8 md:p-12 text-gray-900`}>
         {/* Header */}
        <div className={`mb-8 ${isIEEE ? 'text-center border-b-2 border-black pb-4' : 'border-b border-gray-300 pb-6'}`}>
            <div className="relative group/headline">
                 <h2
                    className={`${isIEEE ? 'text-2xl font-bold uppercase tracking-tight' : 'text-4xl font-serif font-bold text-gray-800'} mb-2 ${getAnimationClass(designContent.headlineAnimation)}`}
                    style={getTextStyles(designContent.headlineFormat)}
                >
                    {designContent.headline}
                </h2>
                 <div className="absolute -top-8 right-0 hidden group-hover/headline:flex gap-2">
                     <TextFormatControls currentFormat={designContent.headlineFormat} onUpdate={(k) => onUpdateTextFormat('headline', k)} />
                 </div>
            </div>
            <p className="text-sm text-gray-600 italic">Authored by BeekWriter AI • {new Date().toLocaleDateString()}</p>
        </div>

        {/* Content */}
        <div className={`relative group/body ${isMobile ? 'flex flex-col' : 'grid grid-cols-2 gap-8'}`}>
             <div className="col-span-2 mb-6 p-4 bg-gray-50 border-l-4 border-indigo-500 text-sm italic text-gray-700">
                 <strong>Abstract —</strong> {designContent.body?.slice(0, 150)}...
             </div>
             
             <div className={isMobile ? '' : 'col-span-1'}>
                 <div
                    className={`text-sm leading-relaxed text-justify ${isIEEE ? 'font-sans' : 'font-serif'} ${getAnimationClass(designContent.bodyAnimation)}`}
                     style={getTextStyles(designContent.bodyFormat)}
                >
                     {designContent.body?.split('\n').map((para, i) => (
                        <p key={i} className="mb-4">{para}</p>
                    ))}
                </div>
             </div>

             <div className={isMobile ? '' : 'col-span-1'}>
                 {designContent.imageUrl && (
                    <figure className="mb-4">
                        <img
                            src={designContent.imageUrl}
                            alt="Figure 1"
                            className="w-full h-auto border border-gray-200"
                             style={{ filter: getCssFilterValue(designContent.filter) }}
                        />
                        <figcaption className="text-xs text-gray-500 mt-2 font-mono">
                            <strong>Fig 1.</strong> AI generated visualization of the core concept.
                        </figcaption>
                    </figure>
                )}
                <div className="text-xs text-gray-500 mt-8 border-t pt-2">
                    <p>[1] BeekWriter AI, "Generative Design Patterns," 2024.</p>
                    <p>[2] Google Gemini, "Advanced Multimodal Capabilities," 2024.</p>
                </div>
             </div>
             
             <div className="absolute top-0 right-0 hidden group-hover/body:flex gap-2">
                 <TextFormatControls currentFormat={designContent.bodyFormat} onUpdate={(k) => onUpdateTextFormat('body', k)} />
            </div>
        </div>
    </div>
)};

const MarketingCampaign: React.FC<ContentComponentProps> = ({ designContent, template, onUpdateTextFormat, onUpdateAnimation }) => (
    <div className="relative w-full aspect-video bg-gray-100 rounded-xl overflow-hidden shadow-2xl flex flex-col">
        {/* Dashboard Header */}
        <div className="bg-white border-b border-gray-200 p-6 flex justify-between items-center">
             <div className="relative group/headline">
                 <h2
                    className={`text-2xl font-bold text-gray-800 ${getAnimationClass(designContent.headlineAnimation)}`}
                    style={getTextStyles(designContent.headlineFormat)}
                >
                    {designContent.headline}
                </h2>
                 <div className="absolute top-0 right-0 hidden group-hover/headline:flex gap-2">
                     <TextFormatControls currentFormat={designContent.headlineFormat} onUpdate={(k) => onUpdateTextFormat('headline', k)} />
                 </div>
            </div>
            <div className="flex gap-2">
                <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">ACTIVE</span>
                <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-bold">Q3 STRATEGY</span>
            </div>
        </div>
        
        {/* Dashboard Content */}
        <div className="flex-1 p-6 grid grid-cols-3 gap-6 overflow-hidden">
            {/* Sidebar / Stats */}
            <div className="col-span-1 flex flex-col gap-4">
                 <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                     <h4 className="text-xs font-bold text-gray-400 uppercase mb-2">Editorial Quality Score</h4>
                     <div className="text-4xl font-black text-indigo-600">98/100</div>
                 </div>
                 <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 flex-1 relative overflow-hidden">
                     {designContent.imageUrl && (
                        <img
                            src={designContent.imageUrl}
                            alt="Campaign Visual"
                            className="absolute inset-0 w-full h-full object-cover opacity-90"
                            style={{ filter: getCssFilterValue(designContent.filter) }}
                        />
                     )}
                     <div className="absolute bottom-0 left-0 right-0 bg-black/60 p-2 text-white text-xs">
                         Campaign Visual Asset
                     </div>
                 </div>
            </div>
            
            {/* Main Strategy Area */}
            <div className="col-span-2 bg-white rounded-lg shadow-sm border border-gray-200 p-6 relative group/body overflow-y-auto">
                 <h3 className="text-sm font-bold text-gray-500 uppercase mb-4">AI Editorial Analysis</h3>
                 <div
                    className={`text-sm text-gray-700 space-y-3 ${getAnimationClass(designContent.bodyAnimation)}`}
                    style={getTextStyles(designContent.bodyFormat)}
                >
                     {designContent.body?.split('\n').map((line, i) => (
                        <div key={i} className="flex gap-3 pb-3 border-b border-gray-50 last:border-0">
                            <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0"></div>
                            <p>{line.replace(/^- /, '')}</p>
                        </div>
                    ))}
                </div>
                 <div className="absolute top-2 right-2 hidden group-hover/body:flex gap-2">
                     <TextFormatControls currentFormat={designContent.bodyFormat} onUpdate={(k) => onUpdateTextFormat('body', k)} />
                </div>
            </div>
        </div>
    </div>
);

const CompetitorAnalysis: React.FC<ContentComponentProps> = ({ designContent, template, onUpdateTextFormat, onUpdateAnimation }) => (
    <div className="relative w-full aspect-video bg-slate-900 rounded-xl overflow-hidden shadow-2xl text-white p-8 flex flex-col">
         <div className="flex justify-between items-start mb-8 border-b border-slate-700 pb-6">
             <div className="relative group/headline">
                 <h2
                    className={`text-3xl font-black uppercase tracking-wider text-red-500 ${getAnimationClass(designContent.headlineAnimation)}`}
                    style={getTextStyles(designContent.headlineFormat)}
                >
                    VS. {designContent.headline}
                </h2>
                 <div className="absolute top-0 right-0 hidden group-hover/headline:flex gap-2">
                     <TextFormatControls currentFormat={designContent.headlineFormat} onUpdate={(k) => onUpdateTextFormat('headline', k)} />
                 </div>
            </div>
            <div className="text-right">
                <div className="text-xs text-slate-400 uppercase tracking-widest">Win Probability</div>
                <div className="text-4xl font-bold text-green-400">87%</div>
            </div>
         </div>
         
         <div className="flex-1 grid grid-cols-2 gap-8 relative group/body">
             <div className="bg-slate-800/50 rounded-lg p-6 border border-slate-700">
                 <h3 className="text-sm font-bold text-slate-400 uppercase mb-4">Tactical Breakdown</h3>
                 <div
                    className={`space-y-4 text-sm text-slate-300 ${getAnimationClass(designContent.bodyAnimation)}`}
                     style={getTextStyles(designContent.bodyFormat)}
                >
                    {designContent.body?.split('\n').filter(l => !l.includes("ACTION:")).map((line, i) => (
                         <p key={i} className="flex gap-2">
                             <span className="text-red-500 font-mono">{'>'}</span> {line.replace(/^- /, '')}
                         </p>
                    ))}
                 </div>
             </div>
             
             <div className="flex flex-col gap-4">
                 <div className="bg-gradient-to-br from-indigo-900 to-slate-900 rounded-lg p-6 border border-indigo-500/30 flex-1 relative overflow-hidden">
                     {designContent.imageUrl && (
                         <img
                             src={designContent.imageUrl}
                             alt="Intel"
                             className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-overlay"
                             style={{ filter: getCssFilterValue(designContent.filter) }}
                         />
                     )}
                     <h3 className="text-sm font-bold text-indigo-300 uppercase mb-4 relative z-10">Strategic Actions</h3>
                     <div className="space-y-3 relative z-10">
                        {designContent.body?.split('\n').filter(l => l.includes("ACTION:")).map((line, i) => (
                             <div key={i} className="bg-indigo-600/20 border border-indigo-500/50 p-2 rounded text-xs text-indigo-200">
                                 <strong>Action:</strong> {line.replace("ACTION:", "").trim()}
                             </div>
                        ))}
                     </div>
                 </div>
             </div>
             
             <div className="absolute top-0 right-0 hidden group-hover/body:flex gap-2">
                 <TextFormatControls currentFormat={designContent.bodyFormat} onUpdate={(k) => onUpdateTextFormat('body', k)} />
            </div>
         </div>
    </div>
);

const BlogPost: React.FC<ContentComponentProps> = ({ designContent, template, onUpdateTextFormat, onUpdateAnimation, previewDevice }) => {
    const isMobile = previewDevice === 'mobile';
    
    return (
    <div className={`relative w-full ${isMobile ? 'aspect-[9/16]' : 'aspect-video'} bg-white rounded-lg shadow-2xl overflow-y-auto`}>
         {designContent.imageUrl && (
             <div className="w-full h-64 relative">
                 <img
                    src={designContent.imageUrl}
                    alt="Hero"
                    className="w-full h-full object-cover"
                    style={{ filter: getCssFilterValue(designContent.filter) }}
                 />
                 <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end p-8">
                     <div className="relative group/headline w-full">
                        <h2
                            className={`text-3xl font-bold text-white ${getAnimationClass(designContent.headlineAnimation)}`}
                            style={getTextStyles(designContent.headlineFormat)}
                        >
                            {designContent.headline}
                        </h2>
                         <div className="absolute bottom-full right-0 hidden group-hover/headline:flex gap-2 mb-2">
                             <TextFormatControls currentFormat={designContent.headlineFormat} onUpdate={(k) => onUpdateTextFormat('headline', k)} />
                         </div>
                     </div>
                 </div>
             </div>
         )}
         
         <div className={`p-8 md:p-12 ${isMobile ? '' : 'grid grid-cols-3 gap-8'}`}>
             <div className={`${isMobile ? '' : 'col-span-2'} relative group/body`}>
                  <div
                    className={`prose prose-lg text-gray-700 ${getAnimationClass(designContent.bodyAnimation)}`}
                    style={getTextStyles(designContent.bodyFormat)}
                >
                     {designContent.body?.split('\n').map((para, i) => (
                        <p key={i} className="mb-4">{para}</p>
                     ))}
                  </div>
                  <div className="absolute top-0 right-0 hidden group-hover/body:flex gap-2">
                     <TextFormatControls currentFormat={designContent.bodyFormat} onUpdate={(k) => onUpdateTextFormat('body', k)} />
                 </div>
             </div>
             
             <div className={`${isMobile ? 'mt-8 pt-8 border-t' : 'col-span-1 border-l pl-8'} border-gray-200`}>
                 <h4 className="font-bold text-gray-900 mb-4 uppercase text-xs tracking-wider">About the Author</h4>
                 <div className="flex items-center gap-3 mb-6">
                     <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">BW</div>
                     <div className="text-sm">
                         <p className="font-bold text-gray-900">BeekWriter AI</p>
                         <p className="text-gray-500">Editor-in-Chief</p>
                     </div>
                 </div>
                 <h4 className="font-bold text-gray-900 mb-4 uppercase text-xs tracking-wider">Related Topics</h4>
                 <ul className="text-sm text-gray-600 space-y-2">
                     <li>• Content Strategy</li>
                     <li>• AI in Publishing</li>
                     <li>• Future Trends</li>
                 </ul>
             </div>
         </div>
    </div>
)};

const QuickNote: React.FC<ContentComponentProps> = ({ designContent, template, onUpdateTextFormat, onUpdateAnimation }) => (
    <div className="relative w-full aspect-[3/4] bg-yellow-50 rounded shadow-md p-8 font-mono text-gray-800" style={{ backgroundImage: 'linear-gradient(#e5e7eb 1px, transparent 1px)', backgroundSize: '100% 2rem' }}>
         <div className="mb-6 relative group/headline border-b-2 border-red-300 pb-2">
             <h2
                className={`text-xl font-bold ${getAnimationClass(designContent.headlineAnimation)}`}
                style={getTextStyles(designContent.headlineFormat)}
            >
                {designContent.headline}
            </h2>
             <div className="absolute top-0 right-0 hidden group-hover/headline:flex gap-2">
                 <TextFormatControls currentFormat={designContent.headlineFormat} onUpdate={(k) => onUpdateTextFormat('headline', k)} />
             </div>
         </div>
         <div className="relative group/body leading-8">
             <div
                className={`${getAnimationClass(designContent.bodyAnimation)}`}
                style={getTextStyles(designContent.bodyFormat)}
            >
                 {designContent.body}
            </div>
             <div className="absolute top-0 right-0 hidden group-hover/body:flex gap-2">
                 <TextFormatControls currentFormat={designContent.bodyFormat} onUpdate={(k) => onUpdateTextFormat('body', k)} />
            </div>
         </div>
    </div>
);

const CanvasPanel: React.FC<CanvasPanelProps> = ({
  designContent,
  isLoading,
  designType,
  template,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  onApplyFilter,
  onUpdateTextFormat,
  onUpdateAnimation,
  onGenerateVideo,
  isGeneratingVideo,
  videoGenerationStatus,
  generatedVideoUrl,
  onPublish,
  onRegenerateImage,
  isGeneratingImage,
  onGenerateAudio,
  isGeneratingAudio,
  onEnrichContent,
  isEnrichingContent,
  onCorrectGrammar,
  isCorrectingGrammar,
  onResearch,
  isResearching,
  researchResult,
  isResearchModalOpen,
  setIsResearchModalOpen,
  savedDesigns,
  onLoadDesign,
  onDeleteDesign,
  isHistoryModalOpen,
  setIsHistoryModalOpen,
  allTemplates,
  onSelectTemplate,
  language
}) => {
  const t = translations[language];
  const [previewDevice, setPreviewDevice] = useState<DeviceType>('desktop');
  
  // Research state local
  const [researchQuery, setResearchQuery] = useState('');
  const [researchMode, setResearchMode] = useState<'google' | 'amazon' | 'perplexity'>('google');
  
  // Template Switcher state
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [templateSearch, setTemplateSearch] = useState('');

  const designRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (designContent?.audioUrl && audioRef.current) {
        audioRef.current.load();
    }
  }, [designContent?.audioUrl]);

  const handleDownload = async () => {
    if (!designRef.current) return;
    try {
      const html2canvas = (await import('html2canvas')).default;
      const canvas = await html2canvas(designRef.current, {
        useCORS: true,
        backgroundColor: null,
        scale: 2, // High res
      });
      const link = document.createElement('a');
      link.download = `beekwriter-design-${Date.now()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (error) {
      console.error('Download failed:', error);
    }
  };

  const handleDownloadVideo = async () => {
      if (generatedVideoUrl) {
          const link = document.createElement('a');
          link.href = generatedVideoUrl;
          link.download = `beekwriter-video-${Date.now()}.mp4`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
      }
  };

  const handleExport = () => {
      if (!designContent) return;
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(designContent, null, 2));
      const downloadAnchorNode = document.createElement('a');
      downloadAnchorNode.setAttribute("href", dataStr);
      downloadAnchorNode.setAttribute("download", `beekwriter-export-${Date.now()}.json`);
      document.body.appendChild(downloadAnchorNode);
      downloadAnchorNode.click();
      downloadAnchorNode.remove();
  };
  
  const copyShareText = () => {
      const text = `${designContent?.headline} - Created with BeekWriter AI`;
      navigator.clipboard.writeText(text);
      alert(t.reminder);
  }

  const renderContent = () => {
    if (!designContent || !template) return null;
    
    const props = { designContent, template, onUpdateTextFormat, onUpdateAnimation, previewDevice };

    switch (designType) {
        case DesignTypeEnum.SOCIAL_MEDIA_POST: return <SocialMediaPost {...props} />;
        case DesignTypeEnum.PRESENTATION_SLIDE: return <PresentationSlide {...props} />;
        case DesignTypeEnum.EBOOK_COVER: 
        case DesignTypeEnum.REPORT_COVER: return <SocialMediaPost {...props} />; // Reuse simple layout for now or create specific
        case DesignTypeEnum.FULL_BOOK: return <FullBook {...props} />;
        case DesignTypeEnum.SCHOLARLY_ARTICLE: return <ScholarlyArticle {...props} />;
        case DesignTypeEnum.MARKETING_CAMPAIGN: return <MarketingCampaign {...props} />;
        case DesignTypeEnum.COMPETITOR_ANALYSIS: return <CompetitorAnalysis {...props} />;
        case DesignTypeEnum.BLOG_POST: return <BlogPost {...props} />;
        case DesignTypeEnum.QUICK_NOTE: return <QuickNote {...props} />;
        default: return <SocialMediaPost {...props} />;
    }
  };
  
  // Flatten templates for search
  const flattenedTemplates = Object.entries(allTemplates).flatMap(([type, templates]) => 
    (templates as Template[]).map(tmpl => ({ ...tmpl, type: type as DesignType }))
  );
  
  const filteredTemplates = flattenedTemplates.filter(tmpl => 
    tmpl.name.toLowerCase().includes(templateSearch.toLowerCase()) || 
    tmpl.description.toLowerCase().includes(templateSearch.toLowerCase()) ||
    tmpl.type.toLowerCase().includes(templateSearch.toLowerCase())
  );

  return (
    <div className="relative flex-1 bg-gray-900 md:rounded-r-2xl md:rounded-bl-none overflow-hidden flex flex-col h-full rounded-b-2xl">
      {/* Top Toolbar */}
      <div className="bg-gray-800 border-b border-gray-700 p-3 flex justify-between items-center gap-4 flex-wrap z-20 shadow-md">
        <div className="flex items-center gap-2">
            <button onClick={onUndo} disabled={!canUndo} className="p-2 text-gray-400 hover:text-white disabled:opacity-30 transition-colors" title={t.undo}>
                <UndoIcon className="w-5 h-5" />
            </button>
            <button onClick={onRedo} disabled={!canRedo} className="p-2 text-gray-400 hover:text-white disabled:opacity-30 transition-colors" title={t.redo}>
                <RedoIcon className="w-5 h-5" />
            </button>
            <div className="w-px h-6 bg-gray-700 mx-1" />
            
             {/* Device Switcher */}
            <div className="flex bg-gray-900 rounded-lg p-1">
                <button onClick={() => setPreviewDevice('mobile')} className={`p-1.5 rounded ${previewDevice === 'mobile' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-gray-200'}`}>
                    <DevicePhoneIcon className="w-4 h-4" />
                </button>
                <button onClick={() => setPreviewDevice('tablet')} className={`p-1.5 rounded ${previewDevice === 'tablet' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-gray-200'}`}>
                    <DeviceTabletIcon className="w-4 h-4" />
                </button>
                <button onClick={() => setPreviewDevice('desktop')} className={`p-1.5 rounded ${previewDevice === 'desktop' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-gray-200'}`}>
                    <DeviceDesktopIcon className="w-4 h-4" />
                </button>
            </div>
            
            <div className="w-px h-6 bg-gray-700 mx-1" />
            
            <button onClick={() => setIsHistoryModalOpen(true)} className="p-2 text-gray-400 hover:text-white transition-colors" title={t.history}>
                <HistoryIcon className="w-5 h-5" />
            </button>
            
            <button onClick={() => setIsResearchModalOpen(true)} className="p-2 text-gray-400 hover:text-white transition-colors" title={t.research}>
                <ResearchIcon className="w-5 h-5" />
            </button>
            
            <button onClick={() => setIsTemplateModalOpen(true)} className="p-2 text-gray-400 hover:text-white transition-colors" title={t.changeTemplate}>
                 <LayoutIcon className="w-5 h-5" />
            </button>
        </div>

        <div className="flex items-center gap-2">
           {/* Filters */}
          <select 
            value={designContent?.filter || FilterTypeEnum.NONE}
            onChange={(e) => onApplyFilter(e.target.value as FilterType)}
            className="bg-gray-700 text-white text-xs rounded-md px-2 py-1.5 border-none focus:ring-1 focus:ring-indigo-500"
            disabled={isLoading || !designContent}
          >
            {Object.values(FilterTypeEnum).map(f => (
              <option key={f} value={f}>{f.charAt(0).toUpperCase() + f.slice(1)}</option>
            ))}
          </select>
          
           <div className="w-px h-6 bg-gray-700 mx-1" />

          {/* Action Buttons */}
          <button onClick={onRegenerateImage} disabled={isGeneratingImage || !designContent} className={`p-2 rounded-full transition-colors ${isGeneratingImage ? 'bg-indigo-600 animate-pulse' : 'text-indigo-400 hover:bg-gray-700'}`} title={t.visualAgent}>
             <BotIcon className="w-5 h-5" />
          </button>
          
          <button onClick={onEnrichContent} disabled={isEnrichingContent || !designContent} className={`p-2 rounded-full transition-colors ${isEnrichingContent ? 'bg-purple-600 animate-pulse' : 'text-purple-400 hover:bg-gray-700'}`} title={t.enrichContent}>
             <MagicWandIcon className="w-5 h-5" />
          </button>

          <button onClick={onCorrectGrammar} disabled={isCorrectingGrammar || !designContent} className={`p-2 rounded-full transition-colors ${isCorrectingGrammar ? 'bg-emerald-600 animate-pulse' : 'text-emerald-400 hover:bg-gray-700'}`} title={t.grammarCorrection}>
             <GrammarIcon className="w-5 h-5" />
          </button>

          <button onClick={onGenerateAudio} disabled={isGeneratingAudio || !designContent} className={`p-2 rounded-full transition-colors ${isGeneratingAudio ? 'bg-pink-600 animate-pulse' : 'text-pink-400 hover:bg-gray-700'}`} title={t.generateAudio}>
             <AudioIcon className="w-5 h-5" />
          </button>
          
          <button onClick={onGenerateVideo} disabled={isGeneratingVideo || !designContent} className={`p-2 rounded-full transition-colors ${isGeneratingVideo ? 'bg-red-600 animate-pulse' : 'text-red-400 hover:bg-gray-700'}`} title={t.generateVideo}>
            <VideoIcon className="w-5 h-5" />
          </button>

          <button onClick={handleDownload} disabled={!designContent} className="p-2 text-gray-400 hover:text-white transition-colors" title={t.downloadImage}>
             <DownloadIcon className="w-5 h-5" />
          </button>
          
          <div className="relative group">
               <button className="p-2 text-gray-400 hover:text-white transition-colors" title={t.share}>
                    <ShareIcon className="w-5 h-5" />
               </button>
               <div className="absolute right-0 top-full mt-2 w-48 bg-gray-800 rounded-lg shadow-xl border border-gray-700 p-2 hidden group-hover:block z-50">
                    <button onClick={copyShareText} className="flex items-center gap-2 w-full px-3 py-2 text-sm text-gray-300 hover:bg-gray-700 rounded text-left">
                        <CopyIcon className="w-4 h-4" /> {t.copyText}
                    </button>
                     <a 
                        href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(designContent?.headline || '')}`} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 w-full px-3 py-2 text-sm text-gray-300 hover:bg-gray-700 rounded text-left"
                    >
                        <TwitterIcon className="w-4 h-4" /> {t.shareTwitter}
                    </a>
               </div>
          </div>
          
          <button onClick={handleExport} disabled={!designContent} className="p-2 text-gray-400 hover:text-white transition-colors" title={t.exportDesign}>
            <ExportIcon className="w-5 h-5" />
          </button>

          <button
            onClick={onPublish}
            disabled={!designContent}
            className="flex items-center gap-1 bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded-full text-xs font-bold transition-colors shadow-lg shadow-indigo-500/20"
          >
             <PublishIcon className="w-3 h-3" /> {t.publish}
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-auto p-4 md:p-8 flex flex-col items-center bg-gray-900 relative">
        {/* Device Frame Constraint */}
        <div 
            className={`transition-all duration-300 ease-in-out ${
                previewDevice === 'mobile' ? 'max-w-[375px]' : 
                previewDevice === 'tablet' ? 'max-w-[768px]' : 
                'max-w-full'
            } w-full`}
        >
            {isLoading ? (
              <SkeletonLoader />
            ) : designContent && template ? (
              <div ref={designRef} className="w-full transition-all duration-300">
                {renderContent()}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-gray-500 opacity-50 mt-20">
                 <div className="w-24 h-24 rounded-full bg-gray-800 flex items-center justify-center mb-4">
                     <MagicWandIcon className="w-10 h-10" />
                 </div>
                 <h3 className="text-xl font-bold mb-2">{t.generatedTitle}</h3>
                 <p>{t.generatedSubtitle}</p>
              </div>
            )}
        </div>
      </div>

      {/* Video Generation Status Overlay */}
      {isGeneratingVideo && (
        <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-40 flex items-center justify-center p-8">
            <div className="text-center max-w-md w-full">
                <div className="mb-6 relative w-20 h-20 mx-auto">
                    <div className="absolute inset-0 border-4 border-gray-700 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-t-indigo-500 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
                    <VideoIcon className="absolute inset-0 m-auto w-8 h-8 text-indigo-400 animate-pulse" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">{t.videoStatus[videoGenerationStatus.split('.')[1] as keyof typeof t.videoStatus] || videoGenerationStatus}</h3>
                <p className="text-gray-400 text-sm">Powered by Veo</p>
            </div>
        </div>
      )}

      {/* Generated Video Overlay (Success) */}
      {generatedVideoUrl && !isGeneratingVideo && (
         <div className="absolute bottom-6 right-6 z-30 w-80 bg-gray-900 rounded-lg shadow-2xl border border-gray-700 overflow-hidden animate-slide-up">
            <div className="flex justify-between items-center p-3 bg-gray-800 border-b border-gray-700">
                <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <VideoIcon className="w-3 h-3 text-green-400" /> Generated Video
                </span>
                <button onClick={() => {/* Close handler if needed in parent */}} className="text-gray-400 hover:text-white">&times;</button>
            </div>
            <video 
                src={generatedVideoUrl} 
                controls 
                className="w-full aspect-video bg-black"
                autoPlay
                loop
            />
            <div className="p-3">
                <button onClick={handleDownloadVideo} className="w-full bg-green-600 hover:bg-green-500 text-white text-xs font-bold py-2 rounded flex items-center justify-center gap-2 transition-colors">
                    <DownloadIcon className="w-3 h-3" /> {t.downloadVideo}
                </button>
            </div>
         </div>
      )}
      
      {/* Audio Player Overlay */}
      {designContent?.audioUrl && (
          <div className="absolute bottom-6 left-6 z-30 w-72 bg-gray-900 rounded-full shadow-2xl border border-gray-700 p-2 flex items-center gap-3 animate-slide-up pr-4">
              <div className="w-10 h-10 rounded-full bg-pink-600 flex items-center justify-center shrink-0">
                  <AudioIcon className="w-5 h-5 text-white" />
              </div>
              <audio ref={audioRef} controls src={designContent.audioUrl} className="h-8 w-full mr-2 accent-pink-500" />
          </div>
      )}

      {/* Research Modal */}
      {isResearchModalOpen && (
        <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-md flex items-center justify-center p-4">
             <div className="bg-gray-800 w-full max-w-2xl rounded-2xl shadow-2xl border border-gray-700 flex flex-col max-h-[80vh]">
                 <div className="p-6 border-b border-gray-700 flex justify-between items-center">
                     <h2 className="text-xl font-bold text-white flex items-center gap-2">
                         <ResearchIcon className="w-6 h-6 text-indigo-400" /> {t.researchTitle}
                     </h2>
                     <button onClick={() => setIsResearchModalOpen(false)} className="text-gray-400 hover:text-white text-2xl">&times;</button>
                 </div>
                 
                 <div className="p-6 flex-1 overflow-y-auto">
                     <div className="flex gap-2 mb-4">
                         <button onClick={() => setResearchMode('google')} className={`px-4 py-2 rounded-full text-sm font-bold border transition-colors ${researchMode === 'google' ? 'bg-white text-black border-white' : 'border-gray-600 text-gray-400 hover:border-gray-400'}`}>{t.googleSearch}</button>
                         <button onClick={() => setResearchMode('amazon')} className={`px-4 py-2 rounded-full text-sm font-bold border transition-colors ${researchMode === 'amazon' ? 'bg-[#FF9900] text-black border-[#FF9900]' : 'border-gray-600 text-gray-400 hover:border-gray-400'}`}>{t.amazonAnalysis}</button>
                         <button onClick={() => setResearchMode('perplexity')} className={`px-4 py-2 rounded-full text-sm font-bold border transition-colors ${researchMode === 'perplexity' ? 'bg-[#22bfa0] text-black border-[#22bfa0]' : 'border-gray-600 text-gray-400 hover:border-gray-400'}`}>{t.deepDive}</button>
                     </div>
                     
                     <div className="flex gap-2 mb-8">
                         <input 
                            type="text" 
                            value={researchQuery}
                            onChange={(e) => setResearchQuery(e.target.value)}
                            placeholder={t.enterTopic}
                            className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                            onKeyDown={(e) => e.key === 'Enter' && onResearch(researchQuery, researchMode)}
                         />
                         <button 
                            onClick={() => onResearch(researchQuery, researchMode)}
                            disabled={isResearching || !researchQuery.trim()}
                            className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white px-6 py-3 rounded-lg font-bold transition-colors flex items-center gap-2"
                         >
                             {isResearching ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/> : <SearchIcon className="w-5 h-5" />}
                             {t.searchButton}
                         </button>
                     </div>
                     
                     {researchResult ? (
                         <div className="space-y-6 animate-fade-in">
                             <div>
                                 <h3 className="text-sm font-bold text-gray-500 uppercase mb-2">{t.resultsTitle}</h3>
                                 <div className="prose prose-invert prose-sm max-w-none text-gray-300">
                                     {researchResult.text.split('\n').map((line, i) => <p key={i}>{line}</p>)}
                                 </div>
                             </div>
                             
                             {researchResult.sources.length > 0 && (
                                 <div className="bg-gray-900/50 p-4 rounded-lg">
                                     <h3 className="text-xs font-bold text-gray-500 uppercase mb-3">{t.sourcesTitle}</h3>
                                     <ul className="space-y-2">
                                         {researchResult.sources.map((source, i) => (
                                             <li key={i}>
                                                 <a href={source.uri} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-indigo-400 hover:underline text-sm truncate">
                                                     <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
                                                     {source.title}
                                                 </a>
                                             </li>
                                         ))}
                                     </ul>
                                 </div>
                             )}
                         </div>
                     ) : (
                         <div className="text-center text-gray-500 py-12">
                             {t.emptyResearch}
                         </div>
                     )}
                 </div>
             </div>
        </div>
      )}
      
      {/* History Modal */}
      {isHistoryModalOpen && (
          <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-md flex items-center justify-center p-4">
              <div className="bg-gray-800 w-full max-w-3xl rounded-2xl shadow-2xl border border-gray-700 flex flex-col max-h-[80vh]">
                 <div className="p-6 border-b border-gray-700 flex justify-between items-center">
                     <h2 className="text-xl font-bold text-white flex items-center gap-2">
                         <HistoryIcon className="w-6 h-6 text-gray-400" /> {t.historyTitle}
                     </h2>
                     <button onClick={() => setIsHistoryModalOpen(false)} className="text-gray-400 hover:text-white text-2xl">&times;</button>
                 </div>
                 <div className="p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-4">
                     {savedDesigns.length > 0 ? (
                         savedDesigns.map(design => (
                             <div key={design.id} className="bg-gray-900 border border-gray-700 rounded-lg p-4 flex gap-4 hover:border-indigo-500 transition-colors group">
                                 <div className="w-24 h-24 bg-gray-800 rounded flex-shrink-0 overflow-hidden">
                                     {design.content.imageUrl ? (
                                         <img src={design.content.imageUrl} alt="" className="w-full h-full object-cover" />
                                     ) : (
                                         <div className="w-full h-full flex items-center justify-center text-gray-600"><MagicWandIcon className="w-6 h-6"/></div>
                                     )}
                                 </div>
                                 <div className="flex-1 min-w-0">
                                     <div className="flex justify-between items-start">
                                         <h3 className="text-white font-bold truncate pr-2">{design.content.headline || "Untitled"}</h3>
                                         <span className="text-xs text-indigo-400 bg-indigo-400/10 px-2 py-0.5 rounded">{design.designType}</span>
                                     </div>
                                     <p className="text-xs text-gray-500 mt-1">{t.lastEdited} {new Date(design.lastModified).toLocaleDateString()}</p>
                                     <p className="text-xs text-gray-400 mt-2 line-clamp-2">{design.content.body}</p>
                                     
                                     <div className="mt-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                         <button onClick={() => onLoadDesign(design)} className="text-xs bg-white text-black px-3 py-1.5 rounded font-bold hover:bg-gray-200">{t.load}</button>
                                         <button onClick={() => onDeleteDesign(design.id)} className="text-xs bg-red-900/30 text-red-400 px-3 py-1.5 rounded font-bold hover:bg-red-900/50">{t.delete}</button>
                                     </div>
                                 </div>
                             </div>
                         ))
                     ) : (
                         <div className="col-span-full text-center text-gray-500 py-12">
                             {t.emptyHistory}
                         </div>
                     )}
                 </div>
              </div>
          </div>
      )}

      {/* Template Switcher Modal */}
      {isTemplateModalOpen && (
          <div className="absolute inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
              <div className="bg-gray-800 w-full max-w-4xl rounded-2xl shadow-2xl border border-gray-700 flex flex-col max-h-[85vh]">
                 <div className="p-6 border-b border-gray-700 flex justify-between items-center">
                     <div className="flex items-center gap-4">
                        <h2 className="text-xl font-bold text-white flex items-center gap-2">
                             <LayoutIcon className="w-6 h-6 text-indigo-400" /> {t.changeTemplate}
                        </h2>
                        <div className="relative">
                            <SearchIcon className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                            <input 
                                type="text" 
                                placeholder={t.searchTemplates} 
                                value={templateSearch}
                                onChange={(e) => setTemplateSearch(e.target.value)}
                                className="bg-gray-900 border border-gray-600 rounded-full py-1.5 pl-9 pr-4 text-sm text-white focus:ring-1 focus:ring-indigo-500 outline-none w-64"
                            />
                        </div>
                     </div>
                     <button onClick={() => setIsTemplateModalOpen(false)} className="text-gray-400 hover:text-white text-2xl">&times;</button>
                 </div>
                 
                 <div className="p-6 overflow-y-auto">
                    {filteredTemplates.length > 0 ? (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {filteredTemplates.map((tmpl) => (
                                <button 
                                    key={tmpl.id}
                                    onClick={() => {
                                        onSelectTemplate(tmpl, tmpl.type);
                                        setIsTemplateModalOpen(false);
                                    }}
                                    className={`group text-left border rounded-lg overflow-hidden transition-all duration-300 ${template?.id === tmpl.id ? 'border-indigo-500 ring-2 ring-indigo-500/50' : 'border-gray-700 hover:border-gray-500'}`}
                                >
                                    <div className="aspect-video relative overflow-hidden">
                                        <img src={tmpl.thumbnailUrl} alt={tmpl.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                        <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-sm text-white text-[10px] px-2 py-1 rounded font-bold uppercase tracking-wider">
                                            {tmpl.type}
                                        </div>
                                    </div>
                                    <div className="p-3 bg-gray-900 group-hover:bg-gray-800 transition-colors">
                                        <h3 className="font-bold text-gray-200 text-sm">{tmpl.name}</h3>
                                        <p className="text-xs text-gray-500 mt-1 line-clamp-2">{tmpl.description}</p>
                                    </div>
                                </button>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center text-gray-500 py-12">
                            {t.noTemplatesMatch}
                        </div>
                    )}
                 </div>
              </div>
          </div>
      )}

    </div>
  );
};

export default CanvasPanel;
