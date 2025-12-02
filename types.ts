
export enum MessageAuthor {
  USER = 'user',
  BOT = 'bot',
}

export enum DesignType {
  SOCIAL_MEDIA_POST = 'Social Media Post',
  PRESENTATION_SLIDE = 'Presentation Slide',
  EBOOK_COVER = 'Ebook Cover',
  REPORT_COVER = 'Report Cover',
  MARKETING_CAMPAIGN = 'Marketing Campaign',
  COMPETITOR_ANALYSIS = 'Competitor Analysis',
  FULL_BOOK = 'Full-Length Book',
  SCHOLARLY_ARTICLE = 'Scholarly Article',
  QUICK_NOTE = 'Quick Note',
  BLOG_POST = 'Blog Post',
}

export enum FilterType {
  NONE = 'none',
  GRAYSCALE = 'grayscale',
  SEPIA = 'sepia',
  INVERT = 'invert',
}

export enum AnimationType {
  NONE = 'none',
  FADE_IN = 'fadeIn',
  SLIDE_UP = 'slideUp',
  WIPE_IN = 'wipeIn',
  FLY_IN = 'flyIn',
}

export interface ChatMessage {
  author: MessageAuthor;
  text: string;
}

export interface TextFormat {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strikethrough: boolean;
}

export interface DesignContent {
  imageUrl: string | null;
  headline: string | null;
  body: string | null;
  filter: FilterType;
  headlineFormat: TextFormat;
  bodyFormat: TextFormat;
  headlineAnimation: AnimationType;
  bodyAnimation: AnimationType;
  imagePrompt?: string;
  audioUrl?: string;
}

export interface BotDesignResponse {
  reply: string;
  imagePrompt: string;
  topic: string;
}

export interface Template {
    id: string;
    name: string;
    description: string;
    thumbnailUrl: string;
}

export type Language = 'en' | 'es' | 'fr' | 'de' | 'ja' | 'zh';

export interface SavedDesign {
  id: string;
  timestamp: number;
  lastModified: number;
  designType: DesignType;
  template: Template;
  content: DesignContent;
  messages: ChatMessage[];
}
