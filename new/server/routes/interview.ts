import type { Request, Response } from "express";

interface InterviewSession {
  name: string;
  jobDescription: string;
  resumeHighlights: string;
  conversations: Array<{
    q: string;
    a: string;
    eval: any;
  }>;
  currentQuestion: string;
  qaIndex: number;
  maxQuestions: number;
}

interface EvaluationRequest {
  question: string;
  answer: string;
  jobDescription?: string;
  resumeHighlights?: string;
}

interface NextQuestionRequest {
  jobDescription: string;
  resumeHighlights: string;
  conversations: Array<{
    q: string;
    a: string;
    eval: any;
  }>;
  qaIndex: number;
}

// Generate next interview question based on context
export async function generateNextQuestion(req: Request, res: Response) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "GEMINI_API_KEY not configured" });
    }

    const { jobDescription, resumeHighlights, conversations, qaIndex }: NextQuestionRequest = req.body;

    if (!jobDescription) {
      return res.status(400).json({ error: "jobDescription is required" });
    }

    // Create context from previous conversations
    const conversationHistory = conversations.map((conv, idx) => 
      `Q${idx + 1}: ${conv.q}\nA${idx + 1}: ${conv.a}`
    ).join('\n\n');

    const systemPrompt = `You are an expert technical interviewer conducting a comprehensive interview. Your goal is to generate the next interview question that:

1. Builds upon previous conversation naturally
2. Assesses different competencies progressively
3. Matches the job requirements
4. Increases in complexity as the interview progresses

Job Description:
${jobDescription}

Resume Highlights:
${resumeHighlights || 'Not provided'}

Previous Conversation History:
${conversationHistory || 'This is the first question'}

Current Question Number: ${qaIndex}

Generate a thoughtful, relevant interview question that:
- Explores a new aspect of the candidate's experience
- Is appropriate for question #${qaIndex}
- Relates to the job requirements
- Encourages specific examples and detailed responses

Return ONLY the question text, no additional formatting or explanation.`;

    const requestBody = {
      contents: [
        {
          role: "user",
          parts: [{ text: `${systemPrompt}\n\nGenerate the next interview question.` }]
        }
      ],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 200
      }
    };

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return res.status(500).json({ error: "Gemini request failed", detail: errorText });
    }

    const data = await response.json();
    const question = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "Tell me about your experience with this technology.";
    
    res.json({ question, usage: data.usage });
  } catch (error: any) {
    res.status(500).json({ error: "Question generation error", detail: String(error?.message || error) });
  }
}

// Evaluate candidate response using AI
export async function evaluateResponse(req: Request, res: Response) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "GEMINI_API_KEY not configured" });
    }

    const { question, answer, jobDescription, resumeHighlights }: EvaluationRequest = req.body;

    if (!question || !answer) {
      return res.status(400).json({ error: "question and answer are required" });
    }

    const systemPrompt = `You are an expert interview evaluator. Analyze the candidate's response and provide detailed scoring.

Job Context: ${jobDescription || 'General interview'}
Resume Context: ${resumeHighlights || 'Not provided'}

Evaluate the response on these criteria (1-10 scale):

1. **Relevance**: How well does the answer address the question?
2. **Completeness**: Does the answer cover all aspects of the question?
3. **Structure**: Is the answer well-organized and logical?
4. **Specificity**: Does the answer include specific examples and details?
5. **Impact**: Does the answer demonstrate meaningful impact or results?
6. **Professionalism**: Is the tone and language appropriate?

Additional metrics (1-100 scale):
7. **Coverage**: Percentage of key topics covered
8. **Clarity**: How clear and understandable is the response?
9. **Depth**: How thorough and detailed is the response?

Provide 2-3 specific, actionable suggestions for improvement.

Return your evaluation as a JSON object with this exact structure:
{
  "relevance": number (1-10),
  "completeness": number (1-10),
  "structure": number (1-10),
  "specificity": number (1-10),
  "impact": number (1-10),
  "professionalism": number (1-10),
  "coverage": number (1-100),
  "clarity": number (1-100),
  "depth": number (1-100),
  "suggestions": ["suggestion1", "suggestion2", "suggestion3"]
}`;

    const requestBody = {
      contents: [
        {
          role: "user",
          parts: [{ text: `${systemPrompt}\n\nQuestion: ${question}\n\nCandidate's Answer: ${answer}` }]
        }
      ],
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 500
      }
    };

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return res.status(500).json({ error: "Gemini request failed", detail: errorText });
    }

    const data = await response.json();
    const evaluationText = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    
    try {
      const evaluation = JSON.parse(evaluationText);
      res.json({ evaluation, usage: data.usage });
    } catch (parseError) {
      // Fallback evaluation if JSON parsing fails
      const fallbackEvaluation = {
        relevance: 5,
        completeness: 5,
        structure: 5,
        specificity: 5,
        impact: 5,
        professionalism: 5,
        coverage: 50,
        clarity: 50,
        depth: 50,
        suggestions: ["Provide more specific examples", "Structure your response more clearly", "Include measurable results"]
      };
      res.json({ evaluation: fallbackEvaluation, usage: data.usage, note: "Used fallback evaluation due to parsing error" });
    }
  } catch (error: any) {
    res.status(500).json({ error: "Evaluation error", detail: String(error?.message || error) });
  }
}

// Generate overall interview summary and recommendations
export async function generateInterviewSummary(req: Request, res: Response) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "GEMINI_API_KEY not configured" });
    }

    const { session }: { session: InterviewSession } = req.body;

    if (!session || !session.conversations || session.conversations.length === 0) {
      return res.status(400).json({ error: "Interview session with conversations is required" });
    }

    const conversationSummary = session.conversations.map((conv, idx) => {
      const evaluation = conv.eval;
      return `Q${idx + 1}: ${conv.q}\nA${idx + 1}: ${conv.a}\nScores: Relevance ${evaluation.relevance}/10, Clarity ${evaluation.clarity}%, Depth ${evaluation.depth}%`;
    }).join('\n\n');

    const systemPrompt = `You are an expert interview analyst. Provide a comprehensive summary of this interview session.

Candidate: ${session.name}
Job Description: ${session.jobDescription}
Resume Highlights: ${session.resumeHighlights || 'Not provided'}

Interview Conversation Summary:
${conversationSummary}

Provide a detailed analysis including:
1. Overall performance assessment
2. Key strengths demonstrated
3. Areas for improvement
4. Specific recommendations for the candidate
5. Hiring recommendation (Strong Hire, Hire, No Hire, Strong No Hire)

Format as a professional interview summary report.`;

    const requestBody = {
      contents: [
        {
          role: "user",
          parts: [{ text: `${systemPrompt}\n\nGenerate the interview summary report.` }]
        }
      ],
      generationConfig: {
        temperature: 0.5,
        maxOutputTokens: 800
      }
    };

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return res.status(500).json({ error: "Gemini request failed", detail: errorText });
    }

    const data = await response.json();
    const summary = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "Interview summary could not be generated.";
    
    res.json({ summary, usage: data.usage });
  } catch (error: any) {
    res.status(500).json({ error: "Summary generation error", detail: String(error?.message || error) });
  }
}