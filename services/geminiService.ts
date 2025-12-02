
import { GoogleGenAI, Modality, Type } from "@google/genai";
import type { ChatMessage, BotDesignResponse, DesignType, Template, DesignContent, Language } from '../types';
import { DesignType as DesignTypeEnum } from '../types';
import { languageNames } from '../translations';


if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const textModel = 'gemini-2.5-flash';
const imageModel = 'gemini-2.5-flash-image';
const videoModel = 'veo-3.1-generate-preview';
const audioModel = 'gemini-2.5-flash-preview-tts';

export async function getDesignPlan(
    userMessage: string, 
    history: ChatMessage[], 
    designType: DesignType, 
    template: Template,
    language: Language
): Promise<BotDesignResponse | null> {
  try {
    const chatHistory = history.map(msg => `${msg.author}: ${msg.text}`).join('\n');
    const targetLangName = languageNames[language];

    const prompt = `
      You are an expert AI Editor and Creative Director committed to high journalistic and ethical standards.
      The user has chosen the "${template.name}" template. The style is described as: "${template.description}".
      The user wants to create high-quality, professional content based on their latest message.
      
      Based on the user's message, the conversation history, and the chosen template style, determine the core topic, create a professional and insightful editorial reply, and generate a detailed, descriptive prompt for an image generation model.
      
      IMPORTANT:
      - The "reply" field MUST be written in ${targetLangName}.
      - The "topic" should be a few words in ${targetLangName}.
      - The "imagePrompt" MUST remain in English to ensure best results with the image model, but reflect the style of the "${template.name}" template.

      Conversation History:
      ${chatHistory}
      
      User's latest message: "${userMessage}"
      
      Respond ONLY with a valid JSON object in the following format:
      {
        "reply": "Your professional editorial response to the user in ${targetLangName}, confirming you'll create the ${designType} in the ${template.name} style with a focus on quality and standards.",
        "imagePrompt": "A detailed, descriptive, and visually rich prompt for an image generation model based on the user's request, strictly adhering to the style described: '${template.description}'. Keep this in English.",
        "topic": "The core topic of the design, in ${targetLangName}."
      }
    `;

    const response = await ai.models.generateContent({
      model: textModel,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const jsonText = response.text.trim();
    return JSON.parse(jsonText) as BotDesignResponse;

  } catch (error) {
    console.error("Error getting design plan from Gemini:", error);
    return null;
  }
}

export async function generateImage(prompt: string): Promise<string | null> {
  try {
    const response = await ai.models.generateContent({
        model: imageModel,
        contents: {
          parts: [{ text: prompt }],
        },
        config: {
            responseModalities: [Modality.IMAGE],
        },
      });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
            const base64ImageBytes: string = part.inlineData.data;
            return `data:${part.inlineData.mimeType};base64,${base64ImageBytes}`;
        }
    }
    return null;
  } catch (error) {
    console.error("Error generating image with Gemini:", error);
    return null;
  }
}

function getCopywritingPrompt(designType: DesignType): string {
    switch (designType) {
        case DesignTypeEnum.PRESENTATION_SLIDE:
            return 'Write a concise title for the slide (headline) and 3-4 key bullet points (body). Each bullet point should be on a new line.';
        case DesignTypeEnum.EBOOK_COVER:
            return 'Write a catchy book title (headline) and an author name or short, compelling subtitle (body).';
        case DesignTypeEnum.REPORT_COVER:
            return 'Write a professional title for the report (headline) and a subtitle that provides more context, like the department or date (body).';
        case DesignTypeEnum.MARKETING_CAMPAIGN:
            return 'Write a strategic editorial campaign title (headline) and a comprehensive plan (body) that includes content pillars, ethical guidelines, fact-checking protocols, and projected impact metrics. Format the body with bullet points.';
        case DesignTypeEnum.COMPETITOR_ANALYSIS:
            return 'Write a bold, competitive advantage headline (headline) and a strategic "Battle Card" analysis (body). The body must be a bulleted list. The first few points should compare "Us vs. Them" (strengths/weaknesses). Then, provide 3 specific actionable strategies, each prefixed with "ACTION: ".';
        case DesignTypeEnum.FULL_BOOK:
            return 'Write a compelling chapter title (headline) and a few paragraphs of engaging, well-written narrative text (body) that fits the genre. Ensure high literary quality.';
        case DesignTypeEnum.SCHOLARLY_ARTICLE:
            return 'Write a formal academic article title (headline) and an abstract followed by a brief introduction (body). Ensure rigorous academic tone, proper terminology, and simulate a citation reference (e.g. [1]) within the text.';
        case DesignTypeEnum.QUICK_NOTE:
            return 'Write a concise note title (headline) and a structured list of action items, thoughts, or minutes (body).';
        case DesignTypeEnum.BLOG_POST:
            return 'Write a catchy, fact-based headline (headline) and a multi-paragraph introduction and body text (body). Ensure the tone is professional, balanced, and adheres to journalistic principles.';
        case DesignTypeEnum.SOCIAL_MEDIA_POST:
        default:
            return 'Write a catchy headline and a short body text (1-2 sentences) that elaborates on the headline and encourages meaningful engagement.';
    }
}

export async function generatePostCopy(
    topic: string, 
    imagePrompt: string, 
    designType: DesignType, 
    template: Template,
    language: Language
): Promise<{ headline: string, body: string } | null> {
  try {
    const copywritingInstruction = getCopywritingPrompt(designType);
    const targetLangName = languageNames[language];

    const prompt = `
      You are an expert copywriter and editor creating content for a "${designType}".
      The design is for the topic "${topic}" and uses the "${template.name}" template style, described as: "${template.description}".
      The image for the design was generated with the prompt: "${imagePrompt}".
      
      Your copy MUST match the tone and style of the chosen template and adhere to high editorial and ethical standards.
      Based on this, ${copywritingInstruction}
      
      CRITICAL: Write the headline and body text in ${targetLangName}.
      
      Respond ONLY with a valid JSON object in the following format:
      {
        "headline": "The generated headline/title in ${targetLangName}, matching the '${template.name}' style.",
        "body": "The generated body/subtitle/bullet points/text in ${targetLangName}, matching the '${template.name}' style."
      }
    `;

    const response = await ai.models.generateContent({
      model: textModel,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });
    
    const jsonText = response.text.trim();
    return JSON.parse(jsonText);

  } catch (error) {
    console.error("Error generating post copy from Gemini:", error);
    return null;
  }
}

export async function enrichContent(
    currentHeadline: string, 
    currentBody: string, 
    designType: DesignType, 
    template: Template,
    language: Language
): Promise<{ headline: string, body: string } | null> {
    try {
        const targetLangName = languageNames[language];
        const prompt = `
          You are a world-class editor and writer. 
          Your task is to "Enrich" the following content for a "${designType}" in the style of "${template.name}" (${template.description}).
          
          "Enrich" means:
          1. Improve vocabulary, flow, and tone to be more professional, evocative, or engaging (depending on the style).
          2. Expand slightly on the ideas to add depth, context, or value.
          3. Fix any grammatical awkwardness.
          4. Ensure it maintains high ethical and editorial standards.
          5. Keep the same format (e.g., if it's bullet points, keep it as bullet points; if it's narrative, keep it narrative).
          
          CRITICAL: Output the result in ${targetLangName}.
          
          Current Headline: "${currentHeadline}"
          Current Body: "${currentBody}"
          
          Respond ONLY with a valid JSON object:
          {
            "headline": "The enriched headline in ${targetLangName}",
            "body": "The enriched body text in ${targetLangName}"
          }
        `;

        const response = await ai.models.generateContent({
          model: textModel,
          contents: prompt,
          config: {
            responseMimeType: "application/json",
          },
        });
        
        const jsonText = response.text.trim();
        return JSON.parse(jsonText);
    } catch (error) {
        console.error("Error enriching content:", error);
        return null;
    }
}

export async function correctGrammar(
    currentHeadline: string, 
    currentBody: string, 
): Promise<{ headline: string, body: string } | null> {
    try {
        const prompt = `
          You are a Multilingual AI Grammar, Spelling, and Punctuation Expert.
          You support over 30 languages including English, French, Spanish, German, Chinese, Japanese, and regional dialects.
          
          Your task is to strictly correct any grammar, spelling, punctuation, or syntax errors in the provided content.
          
          RULES:
          1. Detect the language of the input text automatically.
          2. Correct errors while STRICTLY PRESERVING the original meaning, tone, style, and formatting.
          3. Do not rewrite or "improve" the content unless it is grammatically incorrect (this is not an enrichment task, it is a correction task).
          4. Return the corrected text in the SAME language as the input.
          
          Current Headline: "${currentHeadline}"
          Current Body: "${currentBody}"
          
          Respond ONLY with a valid JSON object:
          {
            "headline": "The grammatically corrected headline",
            "body": "The grammatically corrected body text"
          }
        `;

        const response = await ai.models.generateContent({
          model: textModel,
          contents: prompt,
          config: {
            responseMimeType: "application/json",
          },
        });
        
        const jsonText = response.text.trim();
        return JSON.parse(jsonText);
    } catch (error) {
        console.error("Error correcting grammar:", error);
        return null;
    }
}

function parseDataUrl(dataUrl: string): { base64: string; mimeType: string } | null {
    const match = dataUrl.match(/^data:(.+);base64,(.+)$/);
    if (!match) return null;
    return { mimeType: match[1], base64: match[2] };
}

export async function generateVideo(
    design: DesignContent, 
    designType: DesignType, 
    template: Template,
    onStatusUpdate: (status: string) => void
): Promise<string | null> {
    if (!design.imageUrl || !design.headline) {
        console.error("Video generation requires an image and headline.");
        return null;
    }

    const imageInfo = parseDataUrl(design.imageUrl);
    if (!imageInfo) {
        console.error("Could not parse image data URL for video generation.");
        return null;
    }

    onStatusUpdate("videoStatus.init");

    const videoPrompt = `Create a short, high-quality video based on this image. The theme is "${design.headline}". The overall style should be "${template.name}: ${template.description}". ${design.body || ''}`;
    
    const getAspectRatio = (type: DesignType) => {
        switch (type) {
            case DesignTypeEnum.SOCIAL_MEDIA_POST:
                return '1:1';
            case DesignTypeEnum.PRESENTATION_SLIDE:
            case DesignTypeEnum.MARKETING_CAMPAIGN:
            case DesignTypeEnum.COMPETITOR_ANALYSIS:
            case DesignTypeEnum.BLOG_POST:
                return '16:9';
            case DesignTypeEnum.EBOOK_COVER:
            case DesignTypeEnum.REPORT_COVER:
            case DesignTypeEnum.FULL_BOOK:
            case DesignTypeEnum.SCHOLARLY_ARTICLE:
            case DesignTypeEnum.QUICK_NOTE:
                return '9:16';
            default:
                return '16:9';
        }
    };
    
    // Create a new instance for each call to ensure the latest API key is used
    const videoAi = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    try {
        let operation = await videoAi.models.generateVideos({
            model: videoModel,
            prompt: videoPrompt,
            image: {
                imageBytes: imageInfo.base64,
                mimeType: imageInfo.mimeType,
            },
            config: {
                numberOfVideos: 1,
                resolution: '1080p',
                aspectRatio: getAspectRatio(designType),
            }
        });

        let pollCount = 0;
        const processingKeys = [
            "videoStatus.frames",
            "videoStatus.scene",
            "videoStatus.effects",
            "videoStatus.wait",
            "videoStatus.polish",
        ];
        
        onStatusUpdate(processingKeys[0]);

        while (!operation.done) {
            await new Promise(resolve => setTimeout(resolve, 8000)); // Longer wait for higher quality model
            pollCount++;
            onStatusUpdate(processingKeys[pollCount % processingKeys.length]);
            operation = await videoAi.operations.getVideosOperation({ operation: operation });
        }

        onStatusUpdate("videoStatus.finalize");

        const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;

        if (!downloadLink) {
            throw new Error("Video generation completed, but no download link was found.");
        }

        onStatusUpdate("videoStatus.download");
        const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
        if (!videoResponse.ok) {
            throw new Error(`Failed to download video file: ${videoResponse.statusText}`);
        }

        const videoBlob = await videoResponse.blob();
        return URL.createObjectURL(videoBlob);

    } catch (error) {
        console.error("Error generating video:", error);
        return null;
    }
}

// WAV Header Construction
function createWavHeader(dataLength: number, sampleRate: number, numChannels: number, bitsPerSample: number): Uint8Array {
  const header = new ArrayBuffer(44);
  const view = new DataView(header);

  // RIFF identifier
  writeString(view, 0, 'RIFF');
  // file length
  view.setUint32(4, 36 + dataLength, true);
  // RIFF type
  writeString(view, 8, 'WAVE');
  // format chunk identifier
  writeString(view, 12, 'fmt ');
  // format chunk length
  view.setUint32(16, 16, true);
  // sample format (raw)
  view.setUint16(20, 1, true);
  // channel count
  view.setUint16(22, numChannels, true);
  // sample rate
  view.setUint32(24, sampleRate, true);
  // byte rate (sample rate * block align)
  view.setUint32(28, sampleRate * numChannels * (bitsPerSample / 8), true);
  // block align (channel count * bytes per sample)
  view.setUint16(32, numChannels * (bitsPerSample / 8), true);
  // bits per sample
  view.setUint16(34, bitsPerSample, true);
  // data chunk identifier
  writeString(view, 36, 'data');
  // data chunk length
  view.setUint32(40, dataLength, true);

  return new Uint8Array(header);
}

function writeString(view: DataView, offset: number, string: string) {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}

function base64ToUint8Array(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export async function generateAudiobook(headline: string, body: string): Promise<string | null> {
    try {
        const text = `Title: ${headline}.\n\n${body}`;
        const response = await ai.models.generateContent({
             model: audioModel,
             contents: { parts: [{ text }] },
             config: {
                 responseModalities: [Modality.AUDIO],
                 speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName: 'Kore' }
                    }
                 }
             }
        });

        const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (!base64Audio) {
            console.error("No audio data returned from generation.");
            return null;
        }

        const pcmData = base64ToUint8Array(base64Audio);
        // PCM from this model is 24kHz, 1 channel (mono), 16-bit
        const wavHeader = createWavHeader(pcmData.length, 24000, 1, 16);
        const wavBlob = new Blob([wavHeader, pcmData], { type: 'audio/wav' });
        return URL.createObjectURL(wavBlob);
    } catch (e) {
        console.error("Error generating audiobook:", e);
        return null;
    }
}

export type ResearchMode = 'google' | 'amazon' | 'perplexity';

export interface ResearchResult {
    text: string;
    sources: { title: string; uri: string }[];
}

export async function performResearch(
    query: string, 
    mode: ResearchMode,
    language: Language
): Promise<ResearchResult | null> {
    try {
        const targetLangName = languageNames[language];
        let prompt = "";
        
        if (mode === 'amazon') {
            prompt = `
                You are a Book Market Analyst.
                Perform a search to analyze the Amazon book market for the following topic: "${query}".
                Focus on:
                1. Best-selling titles and authors in this niche.
                2. Common tropes or themes in successful book covers and descriptions.
                3. Reader sentiment (what are reviewers saying?).
                4. Pricing trends.
                
                Search broadly for "Amazon bestsellers ${query}", "book reviews ${query}", and "popular books ${query}".
                Summarize your findings in a professional market report format.
                
                CRITICAL: The summary must be in ${targetLangName}.
            `;
        } else if (mode === 'perplexity') {
            prompt = `
                You are a Deep Research Assistant (Perplexity style).
                Provide a comprehensive, deep-dive answer to the following query: "${query}".
                
                Your goal is to synthesize information from multiple high-quality sources.
                Structure your answer with:
                1. A direct, detailed summary.
                2. Key perspectives or arguments.
                3. Data points or evidence.
                4. Potential counter-arguments or nuances.
                
                Use the search tool to find diverse and credible sources.
                
                CRITICAL: The answer must be in ${targetLangName}.
            `;
        } else {
            prompt = `
                Perform a Google Search to answer the following: "${query}".
                Provide a clear, concise, and up-to-date answer based on the search results.
                
                CRITICAL: The answer must be in ${targetLangName}.
            `;
        }

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                tools: [{ googleSearch: {} }],
                responseMimeType: "text/plain", // Keep plain text to handle markdown
            }
        });

        const text = response.text;
        
        // Extract grounding chunks for sources
        const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
        const sources: { title: string; uri: string }[] = [];
        
        groundingChunks.forEach((chunk: any) => {
            if (chunk.web?.uri && chunk.web?.title) {
                // simple dedup based on URI
                if (!sources.some(s => s.uri === chunk.web.uri)) {
                    sources.push({ title: chunk.web.title, uri: chunk.web.uri });
                }
            }
        });

        return { text, sources };

    } catch (error) {
        console.error("Error performing research:", error);
        return null;
    }
}