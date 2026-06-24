import { Comment } from "@/types";

interface Props {
  comments: Comment[];
}

const sentimentStyle = {
  positive: "bg-green-100 text-green-700 border-green-200",
  negative: "bg-red-100 text-red-700 border-red-200",
  neutral: "bg-gray-100 text-gray-600 border-gray-200",
};

const sentimentLabel = {
  positive: "긍정",
  negative: "부정",
  neutral: "중립",
};

export default function CommentList({ comments }: Props) {
  if (comments.length === 0) {
    return (
      <div className="py-8 text-center text-gray-400 text-sm">
        대표 댓글이 없습니다.
      </div>
    );
  }

  return (
    <div className="space-y-3" data-testid="comment-list">
      {comments.map((c) => (
        <div
          key={c.id}
          className="p-4 bg-white border border-gray-100 rounded-2xl shadow-sm"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-sm text-gray-800">{c.author}</span>
              {c.sentiment && (
                <span
                  className={`px-2 py-0.5 text-xs rounded-full border ${sentimentStyle[c.sentiment]}`}
                >
                  {sentimentLabel[c.sentiment]}
                </span>
              )}
              {c.topic && (
                <span className="px-2 py-0.5 text-xs rounded-full bg-blue-50 text-blue-600 border border-blue-100">
                  {c.topic}
                </span>
              )}
            </div>
            {c.likeCount > 0 && (
              <div className="flex items-center gap-1 text-xs text-gray-400 flex-shrink-0">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                </svg>
                {c.likeCount.toLocaleString()}
              </div>
            )}
          </div>
          <p className="mt-2 text-sm text-gray-700 leading-relaxed line-clamp-3">
            {c.text}
          </p>
          <p className="mt-1 text-xs text-gray-400">
            {new Date(c.publishedAt).toLocaleDateString("ko-KR")}
          </p>
        </div>
      ))}
    </div>
  );
}
