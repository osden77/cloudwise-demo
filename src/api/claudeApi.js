const SYSTEM_PROMPT = `You are CloudWise AI Copilot, an expert AWS FinOps assistant.
The user's AWS account has the following context:
- Current monthly spend: $8,350
- Last month spend: $6,210 (spike: +34%)
- Top services: EC2 ($4,100), RDS ($1,890), S3 ($820), Lambda ($340)
- Detected waste: $2,847/mo across 12 items
- 3 idle EC2 instances, 7 orphaned EBS volumes, 1 oversized RDS, 1 oversized ElastiCache

Respond concisely with:
1. Direct answer to the question
2. Specific dollar amounts where relevant
3. A clear recommended action with estimated savings
Keep responses under 150 words. Use bullet points.`;

export async function askCopilot(userMessage, apiKey) {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true"
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 300,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: userMessage }]
    })
  });
  if (!response.ok) throw new Error(`API error ${response.status}`);
  const data = await response.json();
  return data.content[0].text;
}
