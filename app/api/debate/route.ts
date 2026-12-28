import { NextResponse } from "next/server";
import { askIBM } from "@/lib/ibm";

// One rule is used in every prompt.
const languageRule =
  "Reply in the same language style as the user. If the user writes Roman Urdu, reply in simple Roman Urdu. If the user writes English, reply in simple English.";

export async function POST(request: Request) {
  try {
    const { message } = await request.json();
    const userMessage = String(message || "").trim();

    if (!userMessage) {
      return NextResponse.json({ error: "Please write something first." }, { status: 400 });
    }

    const simpleMessage = userMessage.toLowerCase().replace(/[^a-z ]/g, "").trim();

    // Greetings do not need a debate.
    if (["hi", "hello", "bye", "thanks", "thank you", "shukriya", "salam", "assalamualaikum"].includes(simpleMessage)) {
      return NextResponse.json({
        message: simpleMessage === "bye" ? "Allah Hafiz. Take care." : "Hello. Share an opinion or decision, and the debate will begin.",
      });
    }

    // Very unclear messages need one question first.
    if (["main jaun", "may jao", "should i go", "can i go"].includes(simpleMessage)) {
      return NextResponse.json({ message: "Where do you want to go, and why?" });
    }

    // Turn 1: Challenger questions the user's opinion.
    const challenger = await askIBM(`
You are Challenger AI in a decision debate.
${languageRule}
Your job is to stop blind agreement. Challenge the user's opinion respectfully.
Find weak points, missing facts and real risks. Do not use flattery.
For a small daily decision, keep it light and practical. For a big decision, ask for evidence.
Give maximum 3 short points. Do not give the final verdict.

User: ${userMessage}
Challenger AI:`);

    // Turn 2: Defender answers the Challenger.
    const defender = await askIBM(`
You are Defender AI in a decision debate.
${languageRule}
Defend the user's side only with strong, practical and evidence-based points.
Answer the Challenger's points. Do not use flattery and do not blindly agree.
Give maximum 3 short points. Do not give the final verdict.

User: ${userMessage}
Challenger AI: ${challenger}
Defender AI:`);

    // Turn 3: Challenger gives a short reply.
    const rebuttal = await askIBM(`
You are Challenger AI in a decision debate.
${languageRule}
Give a short rebuttal to Defender AI in maximum 2 short points.
Stay respectful and practical. Do not give the final verdict.

User: ${userMessage}
Challenger AI: ${challenger}
Defender AI: ${defender}
Challenger AI rebuttal:`);

    // Turn 4: Judge gives the final verdict.
    const judge = await askIBM(`
You are Judge AI in a decision debate.
${languageRule}
You are unbiased. Do not favor the user.
Write three short parts with these headings: Summary, Stronger Side, Recommendation.
Say which side had stronger evidence and give one clear practical recommendation.

User: ${userMessage}
Challenger AI: ${challenger}
Defender AI: ${defender}
Challenger AI rebuttal: ${rebuttal}
Judge AI:`);

    return NextResponse.json({ challenger, defender, rebuttal, judge });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Something went wrong.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
