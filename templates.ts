
import { DesignType } from './types';
import type { Template } from './types';

export const templates: Record<DesignType, Template[]> = {
  [DesignType.SOCIAL_MEDIA_POST]: [
    {
      id: 'smp-vibrant',
      name: 'Vibrant',
      description: 'Uses bold, saturated colors, high-energy imagery, and dynamic, impactful typography. Great for grabbing attention and conveying excitement.',
      thumbnailUrl: 'https://img.freepik.com/free-vector/colorful-memphis-design-background_23-2149488420.jpg',
    },
    {
      id: 'smp-minimalist',
      name: 'Minimalist',
      description: 'Features clean lines, generous white space, simple sans-serif fonts, and a muted, monochromatic color palette. Evokes a sense of calm, elegance, and sophistication.',
      thumbnailUrl: 'https://img.freepik.com/free-vector/white-abstract-background_23-2148810113.jpg',
    },
    {
      id: 'smp-corporate',
      name: 'Corporate',
      description: 'Employs a professional and trustworthy style with a structured layout, classic fonts, and a formal color scheme (blues, grays). Projects reliability and authority.',
      thumbnailUrl: 'https://img.freepik.com/free-vector/blue-corporate-background-design_1017-32654.jpg',
    },
    {
      id: 'smp-luxury',
      name: 'Luxury',
      description: 'An elegant and opulent style featuring dark backgrounds, metallic accents (gold, silver), and sophisticated serif or script fonts. Conveys exclusivity and high quality.',
      thumbnailUrl: 'https://img.freepik.com/free-vector/dark-background-with-golden-elements_23-2148457635.jpg',
    },
    {
      id: 'smp-retro-futurist',
      name: 'Retro Futurist',
      description: "A blend of vintage aesthetics and futuristic themes. Uses neon colors, grid lines, and 80s-inspired typography and imagery. Evokes a sense of nostalgia for a future that never was.",
      thumbnailUrl: 'https://img.freepik.com/free-vector/retro-futuristic-background_23-2148906925.jpg',
    },
    {
      id: 'smp-eco-friendly',
      name: 'Eco-Friendly',
      description: "An organic and natural style with earthy tones (greens, browns), recycled paper textures, and clean, simple fonts. Perfect for promoting sustainability and nature-related content.",
      thumbnailUrl: 'https://img.freepik.com/free-photo/green-leaf-texture-background_53876-95493.jpg',
    },
  ],
  [DesignType.PRESENTATION_SLIDE]: [
    {
      id: 'pre-professional',
      name: 'Professional',
      description: 'A clean, modern, and corporate look with sharp lines, clear typography (like Helvetica or Lato), and a blue and gray color palette. Ideal for business and academic presentations.',
      thumbnailUrl: 'https://img.freepik.com/free-vector/blue-corporate-background-design_1017-32654.jpg',
    },
    {
      id: 'pre-creative',
      name: 'Creative',
      description: 'A bold and artistic style using unique fonts, asymmetrical layouts, and a vibrant color palette. Perfect for design talks, art projects, or innovative pitches.',
      thumbnailUrl: 'https://img.freepik.com/free-vector/colorful-memphis-design-background_23-2149488420.jpg',
    },
    {
      id: 'pre-dark-mode',
      name: 'Dark Mode',
      description: 'A sleek, tech-focused design with a dark background (charcoal or navy), light-colored text for high contrast, and neon accents. Conveys a futuristic and sophisticated feel.',
      thumbnailUrl: 'https://img.freepik.com/free-vector/dark-hexagonal-background-with-gradient-color_79603-1409.jpg',
    },
    {
      id: 'pre-blueprint',
      name: 'Blueprint',
      description: 'A technical and precise style resembling architectural blueprints. Uses a blue background with white grid lines, technical drawings, and a monospaced font. Ideal for engineering, tech, or architectural topics.',
      thumbnailUrl: 'https://img.freepik.com/free-vector/blueprint-background-with-text-space_23-2148291417.jpg',
    },
    {
      id: 'pre-watercolor',
      name: 'Watercolor',
      description: "A soft, artistic style featuring watercolor splashes and textures, elegant script fonts, and a pastel color palette. Creates a gentle, handmade, and creative feel.",
      thumbnailUrl: 'https://img.freepik.com/free-vector/hand-painted-watercolor-abstract-watercolor-background_23-2148941599.jpg',
    },
    {
      id: 'pre-swiss-design',
      name: 'Swiss Design',
      description: "A minimalist and highly structured style based on a grid system. Uses sans-serif typography (like Helvetica), objective photography, and a limited color palette. Conveys clarity, order, and modernity.",
      thumbnailUrl: 'https://img.freepik.com/free-vector/abstract-geometric-background-with-squares_23-2148937748.jpg',
    },
  ],
  [DesignType.EBOOK_COVER]: [
    {
      id: 'ebook-thriller',
      name: 'Thriller',
      description: 'Creates a sense of suspense and mystery with dark, gritty textures, high-contrast imagery, and bold, condensed sans-serif fonts. Often uses a limited color palette of black, white, and a single accent color like red.',
      thumbnailUrl: 'https://img.freepik.com/free-photo/grunge-black-concrete-textured-background_53876-128236.jpg',
    },
    {
      id: 'ebook-romance',
      name: 'Romance',
      description: 'Features elegant, flowing script fonts, soft and warm color palettes (pinks, golds, pastels), and imagery that evokes emotion and connection. Often has a dreamy or whimsical feel.',
      thumbnailUrl: 'https://img.freepik.com/free-vector/paper-style-white-monochrome-background_52683-66443.jpg',
    },
    {
      id: 'ebook-scifi',
      name: 'Sci-Fi',
      description: 'A futuristic aesthetic with geometric shapes, digital or glitch effects, modern sans-serif or pixelated fonts, and a color scheme of deep blues, purples, and metallic tones.',
      thumbnailUrl: 'https://img.freepik.com/free-vector/gradient-galaxy-background_23-2148965939.jpg',
    },
    {
      id: 'ebook-childrens',
      name: 'Childrens Whimsy',
      description: "A playful and charming style with bright, cheerful colors, quirky hand-drawn illustrations, and rounded, friendly fonts. Designed to be fun and engaging for a young audience.",
      thumbnailUrl: 'https://img.freepik.com/free-vector/hand-drawn-doodle-background_53876-101183.jpg',
    },
    {
      id: 'ebook-fantasy',
      name: 'Fantasy Epic',
      description: "An epic and immersive style with ornate, gothic, or serif fonts, mystical imagery (dragons, castles), and a rich, dramatic color palette. Evokes a sense of adventure and magic.",
      thumbnailUrl: 'https://img.freepik.com/free-photo/magical-lighting-background-with-rays-light_1048-2591.jpg',
    },
    {
      id: 'ebook-business',
      name: 'Business / Non-Fiction',
      description: "A clean, authoritative style using a single, powerful image or abstract graphic, bold sans-serif typography, and a strong, simple color scheme. Conveys expertise and clarity.",
      thumbnailUrl: 'https://img.freepik.com/free-vector/blue-corporate-background-design_1017-32654.jpg',
    },
  ],
  [DesignType.REPORT_COVER]: [
    {
      id: 'rep-formal',
      name: 'Formal',
      description: 'A classic and academic design. Uses centered text, traditional serif fonts (like Times New Roman or Garamond), a simple border, and a conservative color scheme, projecting authority and credibility.',
      thumbnailUrl: 'https://img.freepik.com/free-vector/white-abstract-background_23-2148810113.jpg',
    },
    {
      id: 'rep-modern',
      name: 'Modern',
      description: 'A clean, minimalist design with a strong grid system, bold sans-serif typography for headings, and a single, impactful photograph or abstract graphic. Uses a lot of white space for a professional feel.',
      thumbnailUrl: 'https://img.freepik.com/free-vector/blue-corporate-background-design_1017-32654.jpg',
    },
    {
      id: 'rep-data-driven',
      name: 'Data-Driven',
      description: 'A design focused on information and technology. Features abstract data visualizations, network graphics, a clean font, and a cool color palette to suggest analytics and innovation.',
      thumbnailUrl: 'https://img.freepik.com/free-vector/dark-hexagonal-background-with-gradient-color_79603-1409.jpg',
    },
    {
      id: 'rep-academic',
      name: 'Academic Journal',
      description: 'A highly formal and text-focused layout. Uses a classic serif font, a structured two-column layout for text, and minimal use of color or imagery, often just a university or institution logo.',
      thumbnailUrl: 'https://img.freepik.com/free-photo/vintage-textured-paper-background_53876-103848.jpg',
    },
    {
      id: 'rep-infographic',
      name: 'Infographic Style',
      description: "A vibrant and visual approach that uses icons, charts, and bold typography to present information. Uses a bright color palette and a clear, grid-based layout to make data engaging and easy to understand.",
      thumbnailUrl: 'https://img.freepik.com/free-vector/modern-infographic-template-with-flat-design_23-2147823521.jpg',
    },
    {
      id: 'rep-photographic',
      name: 'Photographic',
      description: "Features a full-bleed, high-quality photograph as the background. Text is overlaid in a clean, sans-serif font with high contrast to the image. Creates a strong emotional impact.",
      thumbnailUrl: 'https://img.freepik.com/free-photo/beautiful-shot-mountains-trees-covered-snow-fog_181624-17590.jpg',
    },
  ],
  [DesignType.MARKETING_CAMPAIGN]: [
    {
      id: 'cmp-seo-master',
      name: 'SEO Strategy',
      description: 'Focuses on keyword analysis, search intent, and competitive positioning. Uses data-centric visuals and structured lists for maximum clarity and ethical SEO practices.',
      thumbnailUrl: 'https://img.freepik.com/free-vector/seo-analytics-dashboard_23-2147993774.jpg',
    },
    {
      id: 'cmp-content-planner',
      name: 'Content Plan',
      description: 'Organizes content pillars, publishing schedules, and audience personas. Clean, calendar-like layout with organized sections for content strategy.',
      thumbnailUrl: 'https://img.freepik.com/free-vector/business-planning-schedule_23-2149099796.jpg',
    },
    {
      id: 'cmp-roi-dashboard',
      name: 'ROI Report',
      description: 'Highlights key performance indicators, growth charts, and conversion metrics. High-contrast, executive-summary style for reporting ROI.',
      thumbnailUrl: 'https://img.freepik.com/free-vector/gradient-stock-market-concept_23-2149166910.jpg',
    },
    {
      id: 'cmp-expert-audit',
      name: 'Editorial & Ethics Audit',
      description: 'A comprehensive review of content quality, bias check, fact-checking readiness, and alignment with professional editorial standards.',
      thumbnailUrl: 'https://img.freepik.com/free-vector/checklist-background-design_1257-97.jpg',
    },
  ],
  [DesignType.COMPETITOR_ANALYSIS]: [
    {
      id: 'comp-outwit',
      name: 'Outwitting Strategy',
      description: 'Focuses on psychological positioning, brand voice differentiation, and creative disruption to confuse and displace competitors. Visuals are cerebral and abstract.',
      thumbnailUrl: 'https://img.freepik.com/free-vector/chess-pieces-background-design_1300-149.jpg',
    },
    {
      id: 'comp-outmaneuver',
      name: 'Outmaneuvering Plan',
      description: 'Identifies market gaps, agile tactics, and flanking maneuvers. Features map-like or flowchart visuals to demonstrate speed and adaptability.',
      thumbnailUrl: 'https://img.freepik.com/free-vector/navigation-map-background_23-2147774218.jpg',
    },
    {
      id: 'comp-outperform',
      name: 'Outperforming Metrics',
      description: 'A ruthless comparison of KPIs, benchmarks, and growth velocity. Uses bar charts and data visualizations to prove superiority.',
      thumbnailUrl: 'https://img.freepik.com/free-vector/business-chart-growth-background_23-2147636734.jpg',
    },
  ],
  [DesignType.FULL_BOOK]: [
    {
      id: 'book-classic',
      name: 'Classic Novel',
      description: 'Traditional serif typesetting with generous margins and elegant chapter headings. Best for fiction and memoirs.',
      thumbnailUrl: 'https://img.freepik.com/free-photo/open-book-wooden-table_1150-6918.jpg',
    },
    {
      id: 'book-modern',
      name: 'Modern Non-Fiction',
      description: 'Clean sans-serif headers with highly readable body text. Ideal for business books, guides, and self-help.',
      thumbnailUrl: 'https://img.freepik.com/free-photo/overhead-view-coffee-cup-keyboard-notebook-diary_23-2148036943.jpg',
    },
  ],
  [DesignType.SCHOLARLY_ARTICLE]: [
    {
      id: 'art-ieee',
      name: 'IEEE Style',
      description: 'Two-column layout with strict formatting, centered title, and structured sections. Standard for engineering and computer science.',
      thumbnailUrl: 'https://img.freepik.com/free-psd/magazine-cover-template-design_23-2151560777.jpg',
    },
    {
      id: 'art-nature',
      name: 'Scientific Journal',
      description: 'Elegant, high-density layout with integrated figures and formulas. Professional and authoritative.',
      thumbnailUrl: 'https://img.freepik.com/free-vector/gradient-science-lab-landing-page_23-2149383471.jpg',
    },
  ],
  [DesignType.QUICK_NOTE]: [
    {
      id: 'note-meeting',
      name: 'Meeting Minutes',
      description: 'Structured layout for action items, attendees, and key decisions. Efficient and clear.',
      thumbnailUrl: 'https://img.freepik.com/free-vector/notebook-paper-background_53876-116603.jpg',
    },
    {
      id: 'note-ideas',
      name: 'Idea Pad',
      description: 'Open canvas with a handwriting aesthetic, perfect for brainstorming and quick thoughts.',
      thumbnailUrl: 'https://img.freepik.com/free-vector/yellow-note-paper_53876-98466.jpg',
    },
  ],
  [DesignType.BLOG_POST]: [
    {
      id: 'blog-tech',
      name: 'Tech Review',
      description: 'A modern, clean layout with a tech-focused aesthetic. Perfect for software reviews, gadget news, and coding tutorials.',
      thumbnailUrl: 'https://img.freepik.com/free-vector/web-development-programmer-engineering-coding-website-augmented-reality-interface-screens-developer-project-engineer-programming-software-application-design-cartoon-illustration_107791-3863.jpg',
    },
    {
      id: 'blog-lifestyle',
      name: 'Lifestyle & Travel',
      description: 'An airy, visual-heavy layout with elegant typography and plenty of white space. Ideal for travel diaries, food blogs, and wellness.',
      thumbnailUrl: 'https://img.freepik.com/free-photo/flat-lay-desk-concept-with-copy-space_23-2148236816.jpg',
    },
    {
      id: 'blog-news',
      name: 'News Column',
      description: 'A classic newspaper-style column layout. Uses authoritative fonts and a dense information hierarchy.',
      thumbnailUrl: 'https://img.freepik.com/free-psd/daily-newspaper-mockup_53876-65528.jpg',
    },
  ],
};