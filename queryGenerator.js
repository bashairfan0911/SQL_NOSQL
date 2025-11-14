const https = require('https');

const SYSTEM_PROMPTS = {
  sql: `You are a SQL query generator. Convert natural language to SQL queries.
- Generate valid SQL syntax
- Use proper formatting and indentation
- Include comments for complex queries
- Return ONLY the SQL query, no explanations`,

  nosql: `You are a NoSQL query generator. Convert natural language to NoSQL queries.
- Support MongoDB, Redis, Cassandra syntax
- Use proper JSON formatting
- Include comments where helpful
- Return ONLY the query code, no explanations`
};

const DATABASE_CONTEXTS = {
  mysql: 'Generate MySQL-compatible SQL',
  postgresql: 'Generate PostgreSQL-compatible SQL',
  sqlite: 'Generate SQLite-compatible SQL',
  mongodb: 'Generate MongoDB query using JavaScript syntax',
  redis: 'Generate Redis commands',
  cassandra: 'Generate Cassandra CQL'
};

async function callGemini(prompt, systemPrompt) {
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY not configured');
  }

  const fullPrompt = `${systemPrompt}\n\n${prompt}`;

  const data = JSON.stringify({
    contents: [{
      parts: [{
        text: fullPrompt
      }]
    }],
    generationConfig: {
      temperature: 0.3,
      maxOutputTokens: 500
    }
  });

  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'generativelanguage.googleapis.com',
      path: `/v1/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': data.length
      }
    };

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          const response = JSON.parse(body);
          if (response.error) {
            reject(new Error(JSON.stringify(response.error)));
          } else if (response.candidates && response.candidates[0]) {
            const text = response.candidates[0].content.parts[0].text.trim();
            // Remove markdown code blocks if present
            const cleaned = text.replace(/```sql\n?/g, '').replace(/```json\n?/g, '').replace(/```\n?/g, '');
            resolve(cleaned);
          } else {
            reject(new Error('No response from Gemini API'));
          }
        } catch (error) {
          reject(new Error('Parse error: ' + error.message));
        }
      });
    });

    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

async function generateExplanation(query, queryType, database) {
  const prompt = `Explain this ${database} ${queryType} query in simple terms:

${query}

Provide:
1. What it does (1-2 sentences)
2. Key concepts used
3. How it works step by step`;

  return await callGemini(prompt, 'You are a database expert. Explain queries clearly and concisely.');
}

async function generate(prompt, queryType = 'sql', database = 'mysql') {
  const systemPrompt = SYSTEM_PROMPTS[queryType] || SYSTEM_PROMPTS.sql;
  const dbContext = DATABASE_CONTEXTS[database] || DATABASE_CONTEXTS.mysql;
  
  const fullPrompt = `${dbContext}\n\nUser request: ${prompt}`;
  
  try {
    const query = await callGemini(fullPrompt, systemPrompt);
    console.log('Generated query:', query);
    
    const explanation = await generateExplanation(query, queryType, database);
    console.log('Generated explanation:', explanation);
    
    return { query, explanation };
  } catch (error) {
    console.error('Error in generate:', error);
    throw error;
  }
}

module.exports = { generate };
