import OpenAI from "openai";
import { Comment, ChannelInsight, VideoAnalysis } from "@/types";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

interface ClassifiedComment {
  id: string;
  sentiment: "positive" | "negative" | "neutral";
  topic: string;
  is_spam: boolean;
}

export async function classifyComments(
  comments: Comment[]
): Promise<Comment[]> {
  if (comments.length === 0) return [];

  const BATCH_SIZE = 40;
  const results: Comment[] = [];

  for (let i = 0; i < comments.length; i += BATCH_SIZE) {
    const batch = comments.slice(i, i + BATCH_SIZE);
    const classified = await classifyBatch(batch);
    results.push(...classified);
  }

  return results;
}

async function classifyBatch(comments: Comment[]): Promise<Comment[]> {
  const input = comments.map((c) => ({ id: c.id, text: c.text }));

  const prompt = `You are a YouTube comment analyzer. Classify each comment in the JSON array below.
For each comment return EXACTLY this JSON structure (no other text):
[{"id": "<id>", "sentiment": "positive"|"negative"|"neutral", "topic": "<short topic tag in Korean>", "is_spam": true|false}]

Rules:
- sentiment: overall tone of the comment
- topic: short Korean tag (e.g. 영상 품질, 정보 유용, 감사, 비판, 스팸 등)
- is_spam: true if promotional/repetitive/unrelated

Comments:
${JSON.stringify(input)}`;

  try {
    const response = await client.chat.completions.create({
      model: "gpt-5.5",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    });

    const raw = response.choices[0].message.content || "{}";
    let parsed: ClassifiedComment[];

    // Handle both array and wrapped object responses
    const attempt = JSON.parse(raw);
    if (Array.isArray(attempt)) {
      parsed = attempt;
    } else {
      const key = Object.keys(attempt)[0];
      parsed = attempt[key];
    }

    const map = new Map<string, ClassifiedComment>();
    for (const item of parsed) {
      map.set(item.id, item);
    }

    return comments.map((c) => {
      const cls = map.get(c.id);
      if (!cls) return c;
      return {
        ...c,
        sentiment: cls.sentiment,
        topic: cls.topic,
        isSpam: cls.is_spam,
      };
    });
  } catch (e) {
    console.error("[classifyBatch] OpenAI error:", e instanceof Error ? e.message : e);
    return comments;
  }
}

export async function generateInsight(
  videoAnalyses: VideoAnalysis[],
  sampleComments: Comment[]
): Promise<ChannelInsight> {
  const statsText = videoAnalyses
    .map(
      (v) =>
        `영상: ${v.videoTitle}\n` +
        `  긍정 ${v.sentimentBreakdown.positive}개, 부정 ${v.sentimentBreakdown.negative}개, 중립 ${v.sentimentBreakdown.neutral}개\n` +
        `  주요 주제: ${v.topicDistribution
          .slice(0, 5)
          .map((t) => `${t.topic}(${t.count})`)
          .join(", ")}`
    )
    .join("\n\n");

  const sampleText = sampleComments
    .slice(0, 30)
    .map((c) => `- ${c.text}`)
    .join("\n");

  const prompt = `당신은 YouTube 채널 분석 전문가입니다. 아래 댓글 분석 데이터를 보고 채널 인사이트를 JSON으로 작성하세요.

분석 데이터:
${statsText}

대표 댓글 샘플:
${sampleText}

다음 JSON 형식으로만 응답하세요 (다른 텍스트 금지):
{
  "summary": "시청자 반응 종합 요약 (3-4문장)",
  "topPraises": ["주요 칭찬 포인트 1", "칭찬 2", "칭찬 3"],
  "topComplaints": ["주요 불만 1", "불만 2", "불만 3"],
  "suggestions": ["콘텐츠 개선 제안 1", "제안 2", "제안 3"]
}`;

  try {
    const response = await client.chat.completions.create({
      model: "gpt-5.5",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    });

    const raw = response.choices[0].message.content || "{}";
    return JSON.parse(raw) as ChannelInsight;
  } catch (e) {
    console.error("[generateInsight] OpenAI error:", e instanceof Error ? e.message : e);
    return {
      summary: "인사이트 생성에 실패했습니다.",
      topPraises: [],
      topComplaints: [],
      suggestions: [],
    };
  }
}
