// This file talks to IBM watsonx.
// It runs only on the server, so the API key stays secret.

let savedToken = "";
let tokenExpiry = 0;

async function getToken(apiKey: string) {
  if (savedToken && Date.now() < tokenExpiry) return savedToken;

  const response = await fetch("https://iam.cloud.ibm.com/identity/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ibm:params:oauth:grant-type:apikey",
      apikey: apiKey,
    }),
  });

  if (!response.ok) throw new Error("IBM login failed. Check the API key.");

  const data = await response.json();
  savedToken = data.access_token;
  tokenExpiry = Date.now() + 50 * 60 * 1000; // Token is reused for 50 minutes.
  return savedToken;
}

export async function askIBM(prompt: string) {
  const apiKey = process.env.IBM_API_KEY;
  const projectId = process.env.IBM_PROJECT_ID;
  const region = process.env.IBM_REGION || "us-south";
  const modelId = process.env.IBM_MODEL_ID || "ibm/granite-3-8b-instruct";

  if (!apiKey || !projectId || apiKey.includes("your_") || projectId.includes("your_")) {
    throw new Error("IBM is not connected yet. Add IBM_API_KEY and IBM_PROJECT_ID in .env.local.");
  }

  const token = await getToken(apiKey);
  const url = `https://${region}.ml.cloud.ibm.com/ml/v1/text/generation?version=2024-05-31`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      input: prompt,
      model_id: modelId,
      project_id: projectId,
      parameters: {
        decoding_method: "greedy",
        max_new_tokens: 350,
        repetition_penalty: 1.05,
      },
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error("IBM model error:", response.status, errorText);
    throw new Error(
      `IBM model call failed (${response.status}). Check the project ID, region and model ID.`
    );
  }

  const data = await response.json();
  const answer = data.results?.[0]?.generated_text?.trim();
  if (!answer) throw new Error("IBM returned an empty answer. Please try again.");
  return answer as string;
}
