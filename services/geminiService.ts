import { GoogleGenAI } from "@google/genai";
import { SyllabusItem, StudyMode } from '../types';

// Resilience: Retry configuration
const MAX_RETRIES = 3;
const BASE_DELAY_MS = 1000;

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function generateWithRetry(model: string, prompt: string, attempt = 1): Promise<any> {
  try {
    // Initialize client lazily to ensure process.env.API_KEY is available
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    // Attempt the API call
    return await ai.models.generateContent({
      model,
      contents: prompt,
    });
  } catch (error: any) {
    // If we've reached max retries, throw the error
    if (attempt >= MAX_RETRIES) {
      console.error(`Gemini API failed after ${MAX_RETRIES} attempts:`, error);
      throw error;
    }

    // Calculate exponential backoff delay (1s, 2s, 4s...)
    const backoffTime = BASE_DELAY_MS * Math.pow(2, attempt - 1);
    console.warn(`Attempt ${attempt} failed. Retrying in ${backoffTime}ms...`);
    
    await delay(backoffTime);
    return generateWithRetry(model, prompt, attempt + 1);
  }
}

export const generateStudyMaterial = async (item: SyllabusItem, mode: StudyMode): Promise<string> => {
  let specificInstruction = "";
  let formatInstruction = "Keep the output structured, clean, and academic. Do NOT use markdown bolding (like **text**) or italics (*text*). Do NOT use headers like ##. Use plain text only. Use simple dashes (-) for bullet points.";

  switch (mode) {
    case 'prelims_toolkit':
      specificInstruction = `
        Create a "Prelims Toolkit" for this topic. 
        Focus strictly on factual data, constitutional articles, important dates, committee names, and key terms associated with this topic.
        Format as a simple bulleted list of high-yield facts suitable for multiple-choice questions.
      `;
      break;
    case 'mains_framework':
      specificInstruction = `
        Create a "Mains Answer Writing Framework" for this topic.
        Structure the response exactly as:
        1. Introduction: A standard 30-word definition or context.
        2. Body (Key Arguments): 3-4 headings with sub-points.
        3. Data/Reports: Cite 1-2 relevant reports, indices, or court cases.
        4. Way Forward/Conclusion: A balanced concluding remark.
      `;
      break;
    case '25_point_sheet':
      specificInstruction = `
        Generate exactly 25 distinct, numbered points covering the entire scope of this topic.
        Each point should be one sentence long.
        Ensure comprehensive coverage from basic definitions to advanced implications.
      `;
      break;
    case '1_page_note':
      specificInstruction = `
        Create a concise "1-Page Summary Note" (approx 400-500 words).
        Use nested bullet points.
        Cover: Definition, Background, Key Provisions/Features, Issues/Challenges, and Solutions.
      `;
      break;
    case 'master_note':
      specificInstruction = `
        Create a comprehensive "Master Note" for deep study.
        Include detailed explanations, historical context, cross-linkages with other syllabus topics, and critical analysis.
        This should be substantial and detailed.
      `;
      break;
    case 'quiz':
      specificInstruction = `
        Create a mini-quiz with 5 Multiple Choice Questions (MCQs) based on this topic.
        Return strictly a valid JSON object with the following structure. Do NOT wrap in markdown code blocks.
        {
          "questions": [
            {
              "id": 1,
              "question": "Question text here",
              "options": ["Option A text", "Option B text", "Option C text", "Option D text"],
              "correctAnswerIndex": 0,
              "explanation": "Explanation here"
            }
          ]
        }
      `;
      formatInstruction = "Output valid JSON only. No markdown formatting, no code blocks.";
      break;
    case 'mind_map':
      specificInstruction = `
        Create a hierarchical mind map/flowchart for this topic.
        Return strictly a valid JSON object with the following structure:
        {
          "id": "root",
          "label": "${item.topic}",
          "details": "Core Concept",
          "children": [
            {
              "id": "c1",
              "label": "Subconcept Name",
              "details": "Brief explanation (5-10 words)",
              "children": [
                 { "id": "c1-1", "label": "Key Detail", "details": "Specific fact", "children": [] }
              ]
            }
          ]
        }
        Ensure about 3 levels of depth. Keep "details" short and punchy (briefing style).
      `;
      formatInstruction = "Output valid JSON only. No markdown formatting, no code blocks.";
      break;
    default:
      specificInstruction = "Provide a general summary of this topic.";
  }

  const prompt = `
    You are an expert tutor for the UPSC Civil Services Examination in India.
    
    Topic Details:
    Paper: ${item.paper}
    Block: ${item.block}
    Topic: ${item.topic}
    Sub-topic: ${item.subTopic}

    Task: ${specificInstruction}
    
    ${formatInstruction}
  `;

  try {
    // Resilience: Use the retry wrapper
    const response = await generateWithRetry('gemini-2.5-flash', prompt);
    return response.text || "No content generated.";
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    if (error.message?.includes("API Key") || error.toString().includes("API Key")) {
        return "System Error: API Key is missing or invalid. Please check your environment settings.";
    }
    return "Failed to fetch content after multiple attempts. Please check your connection and try again.";
  }
};