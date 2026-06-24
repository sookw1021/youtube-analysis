import { Channel, Video, Comment } from "@/types";

const API_KEY = process.env.YOUTUBE_API_KEY!;
const BASE_URL = "https://www.googleapis.com/youtube/v3";

async function ytFetch(endpoint: string, params: Record<string, string>) {
  const url = new URL(`${BASE_URL}/${endpoint}`);
  url.searchParams.set("key", API_KEY);
  for (const [k, v] of Object.entries(params)) {
    url.searchParams.set(k, v);
  }
  const res = await fetch(url.toString());
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `YouTube API error: ${res.status}`);
  }
  return res.json();
}

export async function searchChannels(query: string): Promise<Channel[]> {
  // URL or handle → resolve directly
  const directId = extractChannelId(query);
  if (directId) {
    const channel = await getChannelById(directId);
    return channel ? [channel] : [];
  }

  // Handle (@name)
  if (query.startsWith("@")) {
    const channel = await getChannelByHandle(query);
    return channel ? [channel] : [];
  }

  // Search by keyword
  const data = await ytFetch("search", {
    part: "snippet",
    type: "channel",
    q: query,
    maxResults: "5",
  });

  const channelIds: string[] = (data.items || []).map(
    (item: { id: { channelId: string } }) => item.id.channelId
  );
  if (channelIds.length === 0) return [];

  return getChannelsByIds(channelIds);
}

function extractChannelId(input: string): string | null {
  const patterns = [
    /youtube\.com\/channel\/([UC][\w-]{21}[AQgw])/,
    /^([UC][\w-]{21}[AQgw])$/,
  ];
  for (const p of patterns) {
    const m = input.match(p);
    if (m) return m[1];
  }
  return null;
}

async function getChannelByHandle(handle: string): Promise<Channel | null> {
  try {
    const data = await ytFetch("channels", {
      part: "snippet,statistics,contentDetails",
      forHandle: handle.replace(/^@/, ""),
    });
    return parseChannelItem(data.items?.[0]);
  } catch {
    return null;
  }
}

export async function getChannelById(id: string): Promise<Channel | null> {
  const data = await ytFetch("channels", {
    part: "snippet,statistics,contentDetails",
    id,
  });
  return parseChannelItem(data.items?.[0]);
}

async function getChannelsByIds(ids: string[]): Promise<Channel[]> {
  const data = await ytFetch("channels", {
    part: "snippet,statistics,contentDetails",
    id: ids.join(","),
  });
  return (data.items || [])
    .map(parseChannelItem)
    .filter(Boolean) as Channel[];
}

function parseChannelItem(item: {
  id: string;
  snippet: {
    title: string;
    thumbnails: { high?: { url: string }; default?: { url: string } };
    description: string;
    publishedAt: string;
  };
  statistics: {
    subscriberCount?: string;
    viewCount?: string;
    videoCount?: string;
    hiddenSubscriberCount?: boolean;
  };
  contentDetails: { relatedPlaylists: { uploads: string } };
} | null | undefined): Channel | null {
  if (!item) return null;
  return {
    id: item.id,
    title: item.snippet.title,
    thumbnail:
      item.snippet.thumbnails.high?.url ||
      item.snippet.thumbnails.default?.url ||
      "",
    description: item.snippet.description || "",
    subscriberCount: item.statistics.hiddenSubscriberCount
      ? -1
      : parseInt(item.statistics.subscriberCount || "0", 10),
    viewCount: parseInt(item.statistics.viewCount || "0", 10),
    videoCount: parseInt(item.statistics.videoCount || "0", 10),
    publishedAt: item.snippet.publishedAt,
    uploadsPlaylistId: item.contentDetails.relatedPlaylists.uploads,
  };
}

export async function getVideos(
  playlistId: string,
  maxVideos = 50,
  pageToken?: string
): Promise<{ videos: Video[]; nextPageToken?: string }> {
  const params: Record<string, string> = {
    part: "snippet",
    playlistId,
    maxResults: "50",
  };
  if (pageToken) params.pageToken = pageToken;

  const listData = await ytFetch("playlistItems", params);
  const items = listData.items || [];

  const videoIds: string[] = items.map(
    (item: { snippet: { resourceId: { videoId: string } } }) =>
      item.snippet.resourceId.videoId
  );

  if (videoIds.length === 0) {
    return { videos: [], nextPageToken: listData.nextPageToken };
  }

  // Batch fetch video statistics + duration
  const statsData = await ytFetch("videos", {
    part: "snippet,statistics,contentDetails",
    id: videoIds.join(","),
  });

  const videoInfoMap = new Map<
    string,
    {
      statistics: { viewCount?: string; likeCount?: string; commentCount?: string };
      contentDetails: { duration?: string };
    }
  >();
  for (const v of statsData.items || []) {
    videoInfoMap.set(v.id, {
      statistics: v.statistics || {},
      contentDetails: v.contentDetails || {},
    });
  }

  const videos: Video[] = items
    .map(
      (item: {
        snippet: {
          resourceId: { videoId: string };
          title: string;
          thumbnails: { high?: { url: string }; medium?: { url: string }; default?: { url: string } };
          publishedAt: string;
        };
      }) => {
        const id = item.snippet.resourceId.videoId;
        const info = videoInfoMap.get(id);
        if (!info) return null;
        const { statistics: stats, contentDetails } = info;
        const durationSeconds = parseIsoDuration(contentDetails.duration || "PT0S");
        return {
          id,
          title: item.snippet.title,
          thumbnail:
            item.snippet.thumbnails.high?.url ||
            item.snippet.thumbnails.medium?.url ||
            item.snippet.thumbnails.default?.url ||
            "",
          publishedAt: item.snippet.publishedAt,
          viewCount: parseInt(stats.viewCount || "0", 10),
          likeCount: parseInt(stats.likeCount || "0", 10),
          commentCount: parseInt(stats.commentCount || "0", 10),
          commentsDisabled: stats.commentCount === undefined,
          durationSeconds,
          isShorts: durationSeconds > 0 && durationSeconds <= 60,
        } as Video;
      }
    )
    .filter(Boolean) as Video[];

  return {
    videos: videos.slice(0, maxVideos),
    nextPageToken: listData.nextPageToken,
  };
}

/** ISO 8601 duration → 초 변환 (예: PT1M30S → 90) */
function parseIsoDuration(iso: string): number {
  const m = iso.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
  if (!m) return 0;
  const h = parseInt(m[1] || "0", 10);
  const min = parseInt(m[2] || "0", 10);
  const sec = parseInt(m[3] || "0", 10);
  return h * 3600 + min * 60 + sec;
}

export async function getComments(
  videoId: string,
  maxComments = 200
): Promise<Comment[]> {
  const comments: Comment[] = [];
  let pageToken: string | undefined;

  while (comments.length < maxComments) {
    const params: Record<string, string> = {
      part: "snippet",
      videoId,
      maxResults: "100",
      order: "relevance",
    };
    if (pageToken) params.pageToken = pageToken;

    let data;
    try {
      data = await ytFetch("commentThreads", params);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : String(e);
      if (message.includes("403") || message.includes("disabled")) break;
      throw e;
    }

    for (const item of data.items || []) {
      const top = item.snippet.topLevelComment.snippet;
      comments.push({
        id: item.id,
        videoId,
        author: top.authorDisplayName,
        text: top.textDisplay,
        likeCount: top.likeCount || 0,
        publishedAt: top.publishedAt,
      });
    }

    pageToken = data.nextPageToken;
    if (!pageToken) break;
  }

  return comments.slice(0, maxComments);
}
