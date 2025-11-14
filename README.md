# AI Query Generator 🤖

Convert natural language to SQL and NoSQL queries using AI.

## Features

- **SQL Support**: MySQL, PostgreSQL, SQLite
- **NoSQL Support**: MongoDB, Redis, Cassandra
- **Natural Language Input**: Describe queries in plain English
- **Clean UI**: Simple, intuitive interface
- **Copy to Clipboard**: One-click query copying

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file:
```bash
cp .env.example .env
```

3. Add your Google Gemini API key to `.env`:
```
GEMINI_API_KEY=your_api_key_here
PORT=3000
```

4. Start the server:
```bash
npm start
```

5. Open browser to `http://localhost:3000`

## Usage

1. Select query type (SQL or NoSQL)
2. Choose your database
3. Describe what you want in natural language
4. Click "Generate Query"
5. Copy and use the generated query

## Example Prompts

- "Get all users who registered in the last 7 days"
- "Find products with price greater than 100 and in stock"
- "Count orders grouped by status"
- "Update user email where user id is 123"
- "Delete inactive accounts older than 1 year"

## API Endpoint

```
POST /api/generate
Content-Type: application/json

{
  "prompt": "Get all active users",
  "queryType": "sql",
  "database": "mysql"
}
```

## Tech Stack

- Node.js + Express
- Google Gemini AI (Free tier available)
- Vanilla JavaScript
- HTML/CSS

## Requirements

- Node.js 14+
- Google Gemini API key (Get free at https://makersuite.google.com/app/apikey)
