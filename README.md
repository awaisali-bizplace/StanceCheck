# StanceCheck

StanceCheck is a simple web application where two AI agents debate both sides of a user's opinion or decision, and a Judge AI gives the final verdict.

The main purpose is to stop AI from blindly agreeing with the user. The Challenger AI questions weak points, the Defender AI answers with strong points, and the Judge AI gives an unbiased recommendation.

## Technology

- Next.js and React
- TypeScript, HTML and CSS
- IBM watsonx Granite model through an API
- No login and no database

## How it works

1. The user writes an opinion or decision.
2. The frontend sends it to the backend API.
3. The backend calls one IBM watsonx model four times with different prompts.
4. Challenger AI speaks first.
5. Defender AI replies.
6. Challenger AI gives a short rebuttal.
7. Judge AI gives the summary, stronger side and recommendation.

## Run locally

Install packages:

```bash
npm install
```

Create `.env.local` from `.env.example` and add your own IBM values:

```env
IBM_API_KEY=your_ibm_api_key_here
IBM_PROJECT_ID=your_ibm_project_id_here
IBM_REGION=us-south
IBM_MODEL_ID=ibm/granite-3-8b-instruct
```

Never put the real API key in code or share it with anyone.

Start the project:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```
