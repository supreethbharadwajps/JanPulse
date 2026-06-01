const OpenAI = require('openai');

let openaiClient = null;
if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY.trim() !== '') {
  openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

const POSITIVE_WORDS = [
  'good', 'great', 'excellent', 'outstanding', 'praised', 'commended', 'appreciated',
  'support', 'win', 'victory', 'success', 'development', 'progress', 'inaugurate',
  'launch', 'award', 'honour', 'achievement', 'initiative', 'welfare', 'helped',
  'benefit', 'improved', 'congratulations', 'proud', 'thank', 'brilliant', 'best',
  'well done', 'effective', 'efficient', 'popular', 'loved', 'respect', 'honest',
  'transparent', 'deliver', 'promise kept', 'fund', 'sanctioned', 'approved'
];

const NEGATIVE_WORDS = [
  'bad', 'worst', 'corrupt', 'corruption', 'scam', 'fraud', 'fail', 'failure',
  'useless', 'incompetent', 'arrested', 'case', 'accused', 'controversy', 'protest',
  'demand', 'angry', 'outrage', 'criticized', 'blame', 'negligent', 'delay',
  'pothole', 'flood', 'garbage', 'waste', 'shame', 'liar', 'cheat', 'steal',
  'resign', 'opposition', 'attack', 'problem', 'issue', 'complaint', 'poor',
  'pathetic', 'disgusting', 'terrible', 'horrible', 'disaster', 'crisis'
];

const keywordSentiment = (text) => {
  const lower = text.toLowerCase();
  let positiveCount = POSITIVE_WORDS.filter(w => lower.includes(w)).length;
  let negativeCount = NEGATIVE_WORDS.filter(w => lower.includes(w)).length;

  if (positiveCount === 0 && negativeCount === 0) {
    return { sentiment: 'neutral', score: 0.50, topics: [] };
  }

  const total = positiveCount + negativeCount;
  const score = positiveCount / total;

  if (score > 0.6) return { sentiment: 'positive', score: Math.min(0.95, 0.6 + score * 0.3), topics: [] };
  if (score < 0.4) return { sentiment: 'negative', score: Math.max(0.05, score * 0.6), topics: [] };
  return { sentiment: 'neutral', score: 0.45 + score * 0.1, topics: [] };
};

const analyzeSentiment = async (text) => {
  // Use OpenAI if available
  if (openaiClient) {
    try {
      const response = await openaiClient.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: `You are a political sentiment analyzer for Indian politics. Analyze sentiment and respond ONLY with JSON: {"sentiment": "positive|negative|neutral", "score": 0.0-1.0, "topics": ["topic1", "topic2"]}. Score: 0.0=most negative, 1.0=most positive.`
          },
          { role: 'user', content: text.substring(0, 500) }
        ],
        max_tokens: 100,
        temperature: 0.1
      });

      const result = JSON.parse(response.choices[0].message.content);
      return result;
    } catch (err) {
      console.error('OpenAI sentiment error:', err.message);
    }
  }

  // Fallback to keyword-based
  return keywordSentiment(text);
};

module.exports = { analyzeSentiment };
