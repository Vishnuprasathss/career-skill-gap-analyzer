// Simulating backend delay
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const api = {
    login: async (email, password) => {
        await delay(1000);
        if (email && password) {
            return { user: { email, name: 'User' }, token: 'mock-jwt-token' };
        }
        throw new Error('Invalid credentials');
    },

    generateOTP: async (mobile) => {
        await delay(1000);
        console.log(`OTP generated for ${mobile}: 1234`);
        return true;
    },

    verifyOTP: async (otp) => {
        await delay(1000);
        return otp === '1234';
    },

    // Helper to get API Key
    getApiKey: () => localStorage.getItem('gemini_api_key'),

    // Helper to read file text (Frontend Only)
    readFileAsText: (file) => {
        return new Promise((resolve, reject) => {
            if (!file) resolve(null);
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = (e) => reject(e);
            reader.readAsText(file);
        });
    },

    uploadResume: async (file, roleId = 'frontend') => {
        await delay(1500);

        // 1. Try to read REAL file content
        let resumeText = "";
        try {
            resumeText = await api.readFileAsText(file);
            console.log("Read File Content:", resumeText?.slice(0, 50) + "...");
        } catch (e) {
            console.warn("File read failed", e);
        }

        // 2. Fallback if empty/unread (e.g. binary PDF in simple reader)
        if (!resumeText || resumeText.length < 50) {
            console.log("Using Mock Text (File was empty or unreadable)");
            const isSenior = Math.random() > 0.5;
            resumeText = isSenior
                ? `Senior Software Engineer with 8 years of experience. Expert in React, Node.js, System Design, and Cloud Architecture. Led team of 5. Proficient in AWS, Documentation, and CI/CD.`
                : `Junior Front End Developer. Recent graduate. Knows HTML, CSS, JavaScript and basic React. Eager to learn Backend. Basic documentation skills.`;
        }

        const apiKey = api.getApiKey();

        if (apiKey) {
            try {
                // REAL DEEP ANALYSIS VIA GEMINI
                const prompt = `
                Analyze this resume text for the role of ${roleId}.
                
                RESUME TEXT START:
                "${resumeText}"
                RESUME TEXT END
                
                CRITICAL INSTRUCTION: 
                1. Base your analysis **STRICTLY** on the text provided above. 
                2. Do not hallucinate skills not present. 
                3. If the text is brief, infer potential level but tag missing critical skills.
                4. For "missingKeywords", list specific terms standard for ${roleId} that are ABSENT from the text.
                
                Return ONLY a JSON object with this structure:
                {
                    "extracted": [
                        {"name": "SkillName", "type": "technical", "id": "t_1"},
                        {"name": "SkillName", "type": "soft", "id": "s_1"},
                        {"name": "SkillName", "type": "professional", "id": "p_1"}
                    ],
                    "criticalGaps": [
                        { "skill": "Skill Name", "reason": "Found missing in text", "learningUrl": "URL to OFFICIAL documentation", "sourceName": "Source Name" }
                    ],
                    "roadmap": [
                        { "title": "Phase 1: Immediate Actions", "duration": "1-2 Weeks", "tasks": ["Specific Task to learn missing skill", "Project idea"] },
                        { "title": "Phase 2: Advanced Topics", "duration": "2-4 Weeks", "tasks": ["Deep dive task", "Architecture pattern"] }
                    ],
                    "resumeFeedback": {
                        "score": 0-100,
                        "strengths": ["Specific strength from text"],
                        "summary": "Specific feedback on this candidate.",
                        "missingKeywords": ["Keyword1", "Keyword2"], 
                        "actionableFeedback": [
                             {"type": "content", "tip": "Specific advice based on analyzing the text provided"},
                             {"type": "format", "tip": "Formatting suggestion"}
                        ]
                    },
                    "readinessLevel": "Junior/Mid/Senior",
                    "gapSummary": "Assessment of gap between resume and ${roleId} requirements."
                }
                `;

                const response = await import('./geminiAi').then(m => m.geminiService.generateContent(prompt, apiKey));
                // Clean response to strictly JSON
                const jsonStr = response.replace(/```json/g, '').replace(/```/g, '').trim();
                return JSON.parse(jsonStr);

            } catch (error) {
                console.warn("Gemini Analysis Failed, falling back to simulation", error);
            }
        }

        // FALLBACK SIMULATION (Enhanced for Backend Engineer & 3 Categories)
        const roleSkills = {
            'frontend': {
                tech: ['React', 'JavaScript', 'CSS', 'TypeScript'],
                soft: ['Communication', 'Teamwork'],
                prof: ['Agile Methodology', 'Code Review']
            },
            'backend': {
                tech: ['Node.js', 'Python', 'SQL', 'Docker', 'System Design'],
                soft: ['Problem Solving', 'Adaptability'],
                prof: ['API Documentation', 'Scalability Analysis', 'Legacy Refactoring']
            },
            'custom': { tech: ['General Tech'], soft: ['Communication'], prof: ['Project Management'] }
        };

        const targetProfile = roleSkills[roleId] || roleSkills['backend']; // Default to backend if not found/custom

        // Simulate extraction (Tech + Soft + Professional)
        const extracted = [
            ...targetProfile.tech.slice(0, 3).map((s, i) => ({ name: s, id: `t${i}`, type: 'technical' })),
            ...targetProfile.soft.slice(0, 2).map((s, i) => ({ name: s, id: `s${i}`, type: 'soft' })),
            ...targetProfile.prof.slice(0, 1).map((s, i) => ({ name: s, id: `p${i}`, type: 'professional' }))
        ];

        // Simulate Missing
        const missing = [
            ...targetProfile.tech.slice(3).map((s, i) => ({ name: s, id: `mt${i}`, type: 'technical' })),
            ...targetProfile.prof.slice(1).map((s, i) => ({ name: s, id: `mp${i}`, type: 'professional' }))
        ];

        // DYNAMIC SIMULATION RESULT
        const score = 65 + Math.floor(Math.random() * 25); // 65-90
        const level = score > 85 ? "Senior" : score > 70 ? "Mid-Level" : "Junior";

        // Generate Gap Summary based on missing skills
        const missingTech = targetProfile.tech.slice(3); // Mock missing the last few
        const gapText = missingTech.length > 0
            ? `Strong potential, but lacks proven experience in ${missingTech[0]} and ${missingTech[1] || 'Modern Frameworks'}.`
            : "Excellent profile with a well-rounded skill set.";

        return {
            extracted,
            missing,
            readinessLevel: level,
            resumeFeedback: {
                score: score - 5, // Resume health slightly lower than skill score usually
                strengths: extracted.slice(0, 3).map(s => `${s.name} Proficiency`),
                summary: gapText,
                missingKeywords: missing.slice(0, 3).map(s => s.name),
                actionableFeedback: [
                    { type: "content", tip: `Add a dedicated 'Projects' section featuring a ${missingTech[0] || 'Complex'} case study.` },
                    { type: "format", tip: "Use bullet points for your 'Experience' section to improve readability." },
                    { type: "content", tip: `Quantify achievements: 'Improved ${targetProfile.tech[0]} performance by 20%'.` }
                ]
            },
            roadmap: [
                {
                    title: `Phase 1: Master ${missingTech[0] || 'Core Fundamentals'}`,
                    duration: "2 Weeks",
                    tasks: [
                        `Complete verified course on ${missingTech[0] || 'Advanced Concepts'}`,
                        "Build a small proof-of-concept module",
                        "contribute to open source documentation"
                    ]
                },
                {
                    title: `Phase 2: Build a ${targetProfile.tech[0]} Project`,
                    duration: "3 Weeks",
                    tasks: [
                        `Develop a full-stack application using ${targetProfile.tech[0]}`,
                        "Implement authentication and database integration",
                        "Deploy to a cloud provider (AWS/Vercel)"
                    ]
                },
                {
                    title: `Phase 3: ${targetProfile.prof[1] || 'System Design Mastery'}`,
                    duration: "4 Weeks",
                    tasks: [
                        "Design a scalable architecture for 1M+ users",
                        "Implement caching strategies (Redis/Memcached)",
                        "Conduct load testing and performance optimization"
                    ]
                }
            ],
            gapSummary: gapText
        };
    },

    getQuestions: async (skills) => {
        await delay(1500);
        const apiKey = api.getApiKey();

        if (apiKey) {
            try {
                // REAL GENRATION VIA GEMINI
                const skillNames = skills.map(s => s.name).join(', ');
                const prompt = `
                Generate a technical skills assessment for a user with these specific skills: ${skillNames}.
                Create exactly 2 multiple-choice questions per skill.
                Questions must test DEPTH of knowledge, not just definitions.
                
                Return ONLY a JSON object where keys are skill names and values are arrays of questions:
                {
                    "React": [
                        {
                            "id": "q1",
                            "text": "Question text...",
                            "options": ["A", "B", "C", "D"],
                            "correct": 0, // index of correct answer
                            "codeSnippet": "Optional code block"
                        }
                    ]
                }
                `;

                const response = await import('./geminiAi').then(m => m.geminiService.generateContent(prompt, apiKey));
                const jsonStr = response.replace(/```json/g, '').replace(/```/g, '').trim();
                return JSON.parse(jsonStr);

            } catch (error) {
                console.warn("Gemini Question Gen Failed, falling back to simulation", error);
            }
        }

        // FALLBACK SIMULATION
        const questions = {};
        skills.forEach(skill => {
            questions[skill.name] = [
                {
                    id: `${skill.id}_1`,
                    text: `What is a key optimization technique for ${skill.name}?`,
                    options: ['Caching', 'Loop unrolling', 'Magic', 'Guessing'],
                    correct: 0,
                    codeSnippet: null
                },
                {
                    id: `${skill.id}_2`,
                    text: `In ${skill.name}, how do you handle errors?`,
                    options: ['Try/Catch', 'Ignore them', 'Print to console', 'Panic'],
                    correct: 0,
                    codeSnippet: null
                }
            ];
        });
        return questions;
    },

    submitTest: async (answers, extractedSkills, targetRole = 'frontend') => {
        // 1. Prepare Data for AI Grading
        const apiKey = api.getApiKey();

        if (apiKey) {
            try {
                const skillsList = extractedSkills.map(s => s.name).join(', ');
                const answersStr = JSON.stringify(answers);

                // PROMPT: ask Gemini to GRADE the quiz and analyze the resume together
                const prompt = `
                Act as a Strict Technical Interviewer & Career Coach.
                Role: ${targetRole}
                Candidate Skills: ${skillsList}
                Quiz Answers (QuestionID: OptionIndex): ${answersStr}
                
                Task:
                1. EVALUATE the candidate's quiz performance (assume standard technical questions for these skills).
                2. If Answer Index is 0, treat as Correct. If 1, 2, or 3, treat as Incorrect (Simulation Rule).
                3. Calculate an EXACT Score (0-100) based on this logical grading.
                4. Cross-reference this score with the Resume Skills to determine the "Current Level".
                5. Identify "Topics to Master" (Critical Gaps).

                Return ONLY a JSON object with this EXACT structure:
                {
                    "overallScore": <Calculated Integer>,
                    "readinessLevel": "Junior/Mid/Senior",
                    "skillGapSummary": "Specific summary based on the quiz results.",
                    "skillScores": { "SkillName": <Integer Score> },
                    "criticalGaps": [
                        { "skill": "Skill Name", "reason": "Failed quiz questions on this topic", "learningUrl": "URL to OFFICIAL documentation", "sourceName": "Source Name" }
                    ],
                    "performanceGaps": [
                        { "skill": "Skill Name", "reason": "Weak grasp", "learningUrl": "URL", "sourceName": "Source" }
                    ],
                    "roadmap": [
                        { "title": "Phase 1: Fix Gaps", "duration": "2 Weeks", "tasks": ["Specific Task 1", "Specific Task 2"] }
                    ],
                    "resumeFeedback": {
                        "score": <Integer>,
                        "strengths": ["Item 1"],
                        "improvements": ["Item 1"]
                    }
                }
                `;

                const response = await import('./geminiAi').then(m => m.geminiService.generateContent(prompt, apiKey));
                const jsonStr = response.replace(/```json/g, '').replace(/```/g, '').trim();
                return JSON.parse(jsonStr); // Return the AI's Direct Calculation

            } catch (err) {
                console.warn("Gemini Grading Failed", err);
            }
        }

        // --- FALLBACK (Strict Deterministic, NO Random) ---
        // If AI fails, use a strict mathematical fallback

        // 1. Calculate Score (Assuming Option 0 is correct for simulation)
        let totalQuestions = 0;
        let correctAnswers = 0;
        const skillScores = {};

        Object.entries(answers).forEach(([qId, ansIdx]) => {
            const skillName = qId.split('_')[0] || "General";
            if (!skillScores[skillName]) skillScores[skillName] = { total: 0, correct: 0 };

            skillScores[skillName].total++;
            totalQuestions++;

            if (ansIdx === 0) { // Deterministic Rule: Option 0 is correct
                skillScores[skillName].correct++;
                correctAnswers++;
            }
        });

        const overallScore = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;

        // Flatten skill scores to percentages
        const finalSkillScores = {};
        Object.keys(skillScores).forEach(skill => {
            const data = skillScores[skill];
            finalSkillScores[skill] = Math.round((data.correct / data.total) * 100);
        });

        // Identify Gaps Deterministically
        const criticalGaps = [];
        Object.entries(finalSkillScores).forEach(([skill, score]) => {
            if (score < 60) {
                criticalGaps.push({
                    skill,
                    reason: "Failed Assessment Questions",
                    learningUrl: `https://google.com/search?q=${skill}+documentation`, // Fallback
                    sourceName: "Docs"
                });
            }
        });

        return {
            overallScore,
            skillScores: finalSkillScores,
            criticalGaps,
            performanceGaps: [],
            roadmap: [{ title: "Recovery Plan", duration: "1 Week", tasks: ["Review invalid answers"] }],
            readinessLevel: overallScore > 80 ? "Senior Ready" : overallScore > 50 ? "Mid-Level" : "Junior",
            skillGapSummary: "Based on precise quiz responses.",
            resumeFeedback: { score: 70, strengths: ["Profile Detected"], improvements: ["Enable AI for deep audit"] }
        };
    },



    chatWithAssistant: async (message) => {
        await delay(1000 + Math.random() * 1000); // Natural thinking delay

        const msg = message.toLowerCase();

        // 1. GREETINGS & PERSONALITY
        if (msg.match(/\b(hi|hello|hey|start|begin)\b/)) {
            return `**Hello!** 👋 I'm your **Gemini-powered Career Coach**. Use me to:
*   ✨ **Analyze your resume** against job descriptions
*   🧠 **Practice interview questions** for your target role
*   🚀 **Get learning roadmaps** for missing skills

How can I help you accelerate your career today?`;
        }

        // 2. RESUME HELP
        if (msg.match(/\b(resume|cv|upload|scan)\b/)) {
            return `### 📄 Resume Analysis
To get started, navigate to the **Analyze** page. 

**Pro Tip:** Ensure your resume is in **PDF format** for the best results. I scan for:
*   🔑 Key technical skills (React, Python, SQL)
*   🗣️ Soft skills (Leadership, Communication)
*   📉 Quantifiable achievements

*Shall I take you to the upload page?*`;
        }

        // 3. SKILL SPECIFIC ADVICE
        if (msg.includes('react')) {
            return `### ⚛️ Mastering React
React is all about **components** and **state**.
1.  **Hooks**: Master \`useEffect\` and \`useContext\`.
2.  **Performance**: Learn about \`useMemo\` and \`React.memo\`.
3.  **Ecosystem**: Get comfortable with Next.js for server-side rendering.

\`\`\`javascript
// Example Hook
function useUser(id) {
  const [user, setUser] = useState(null);
  useEffect(() => {
    fetchUser(id).then(setUser);
  }, [id]);
  return user;
}
\`\`\`
Check the **Results Page** for curated tutorials!`;
        }

        if (msg.includes('python')) {
            return `### 🐍 Python Tips
Python is versatile. Focus on:
*   **Data Structures**: List comprehensions are powerful.
*   **Libraries**: Pandas for data, Flask/Django for web.
*   **Virtual Envs**: Always use \`venv\` or \`conda\`.

> "Python is a language that lets you work more quickly and integrate systems more effectively."`;
        }

        // 4. INTERVIEW PREP
        if (msg.match(/\b(interview|question|prep)\b/)) {
            return `### 🎤 Interview Preparation
I can generate **custom mock interviews** based on your target role. 

**Common Questions:**
1.  *Tell me about a time you failed.*
2.  *Explain a complex technical concept to a non-technical person.*
3.  *System Design: Design a URL shortener.*

Go to the **Analyze Page** to start a full mock assessment!`;
        }

        // 5. JAVA & OTHER LANGUAGES
        if (msg.includes('java')) {
            return `### ☕ Java Essentials
Java is robust and object-oriented.
*   **Core**: Understand OOP principles (Inheritance, Polymorphism).
*   **Streams API**: Learn functional programming with Streams.
*   **Spring Boot**: The industry standard for microservices.

\`\`\`java
// Stream Example
List<String> names = list.stream()
    .filter(n -> n.startsWith("A"))
    .collect(Collectors.toList());
\`\`\`
`;
        }

        // 6. GENERATIVE FALLBACK (Simulate Real AI)
        // If no specific keyword matches, give a generic but useful "AI" response
        return `### 🧠 Analysis for "${message}"
        
As a **Gemini-powered Assistant**, I can certainly explore **${message}**.

Here are some key perspectives:
1.  **Context**: Understanding the potential impact in a modern dev environment.
2.  **Application**: How this applies to your current career role.
3.  **Next Steps**: Consider building a small proof-of-concept project.

*Would you like me to generate a specific learning roadmap for this?*`;
    },

    analyzeGap: async (currentSkills, targetRole) => {
        await delay(1500);
        return {
            score: 75,
            gaps: ['Advanced Typescript'],
            recommendations: ['Practice more'],
            roadmap: []
        };
    }
};
