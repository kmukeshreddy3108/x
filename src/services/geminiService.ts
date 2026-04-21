import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface ParsedResume {
  name: string;
  email: string;
  summary: string;
  skills: string[];
  experience: {
    title: string;
    company: string;
    duration: string;
    description: string;
  }[];
  education: {
    degree: string;
    institution: string;
    year: string;
  }[];
  strengthScore: number;
  strengthAnalysis: string;
}

export async function parseResume(resumeText: string): Promise<ParsedResume> {
  const model = "gemini-3.1-pro-preview";
  
  const prompt = `
    Analyze the following resume text and extract key information in a structured JSON format.
    Provide a strength score (0-100) and a brief analysis of the resume's profile.
    
    Resume Text:
    ${resumeText}
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          email: { type: Type.STRING },
          summary: { type: Type.STRING },
          skills: { type: Type.ARRAY, items: { type: Type.STRING } },
          experience: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                company: { type: Type.STRING },
                duration: { type: Type.STRING },
                description: { type: Type.STRING },
              }
            }
          },
          education: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                degree: { type: Type.STRING },
                institution: { type: Type.STRING },
                year: { type: Type.STRING },
              }
            }
          },
          strengthScore: { type: Type.NUMBER },
          strengthAnalysis: { type: Type.STRING },
        },
        required: ["name", "email", "skills", "strengthScore"]
      }
    }
  });

  return JSON.parse(response.text);
}

export async function generateRoadmap(currentSkills: string[], targetRole: string) {
  const model = "gemini-3-flash-preview";
  
  const prompt = `
    Based on the current skills: ${currentSkills.join(", ")}
    and the target role: ${targetRole}
    
    Generate a detailed learning roadmap. Identify skill gaps and suggest specific resources (topics, areas to focus on).
    Return a JSON structure with "gaps", "roadmapSteps", and "resources".
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          gaps: { type: Type.ARRAY, items: { type: Type.STRING } },
          roadmapSteps: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                phase: { type: Type.STRING },
                topics: { type: Type.ARRAY, items: { type: Type.STRING } },
                duration: { type: Type.STRING }
              }
            }
          },
          resources: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                type: { type: Type.STRING },
                url_description: { type: Type.STRING }
              }
            }
          }
        }
      }
    }
  });

  return JSON.parse(response.text);
}

export async function rankResumeAgainstJob(resume: ParsedResume, jobDescription: string) {
  const model = "gemini-3-flash-preview";
  
  const prompt = `
    Compare the following resume against the job description.
    Calculate a match score (0-100) and identify missing critical skills.
    
    Resume Info: ${JSON.stringify(resume)}
    Job Description: ${jobDescription}
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          matchScore: { type: Type.NUMBER },
          missingSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
          justification: { type: Type.STRING }
        }
      }
    }
  });

  return JSON.parse(response.text);
}
