"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.runAiJudge = runAiJudge;
const env_1 = require("../config/env");
const systemPrompt = "You are an expert competitive programming judge. Compare the two code submissions. Evaluate correctness, time complexity, space complexity, optimization, readability, clean code practices, and edge case handling. Return ONLY valid JSON with keys: winner, explanation, scores, comparison.";
async function runAiJudge(teamACode, teamBCode, language) {
    const body = {
        model: "llama-3.3-70b-versatile",
        messages: [
            { role: "system", content: systemPrompt },
            {
                role: "user",
                content: JSON.stringify({
                    language,
                    teamA: teamACode,
                    teamB: teamBCode
                })
            }
        ],
        temperature: 0.2
    };
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${env_1.env.GROQ_API_KEY}`
        },
        body: JSON.stringify(body)
    });
    if (!response.ok) {
        throw new Error("Groq AI request failed");
    }
    const data = (await response.json());
    const content = data.choices?.[0]?.message?.content ?? "";
    try {
        return JSON.parse(content);
    }
    catch (error) {
        throw new Error("AI response was not valid JSON");
    }
}
