import { XMLParser } from "fast-xml-parser";

type RSSFeed = {
  channel: {
    title: string;
    link: string;
    description: string;
    item: RSSItem[];
  };
};

type RSSItem = {
  title: string;
  link: string;
  description: string;
  pubDate: string;
};

export async function fetchFeed(feedURL: string) {
  try {
    const response = await fetch(feedURL, {
      method: "GET",
      mode: "cors",
      headers: {
        "User-Agent": "gator",
      },
    });

    if (!response.ok) {
      throw new Error(
        `failed to fetch feed: ${response.status} ${response.statusText}`,
      );
    }

    const rawXMLString = await response.text();

    const options = {
      processEntities: false,
    };

    const parser = new XMLParser(options);
    try {
      const result = parser.parse(rawXMLString);
      const channel: {
        title: string;
        link: string;
        description: string;
        item: RSSItem[];
      } = result.rss?.channel;

      let channelTitle: string;
      let channelLink: string;
      let channelDescription: string;

      if (!channel) {
        throw new Error("Invalid XML: Does not contain channel.");
      }

      if (!channel.title || typeof channel.title !== "string") {
        throw new Error("Invalid channel title.");
      } else {
        channelTitle = channel.title;
      }

      if (!channel.link || typeof channel.link !== "string") {
        throw new Error("Invalid channel link.");
      } else {
        channelLink = channel.link;
      }

      if (!channel.description || typeof channel.description !== "string") {
        throw new Error("Invalid channel description.");
      } else {
        channelDescription = channel.description;
      }

      const items: RSSItem[] = Array.isArray(channel.item)
        ? channel.item.filter(
            (item): item is RSSItem =>
              typeof item === "object" &&
              typeof item.title === "string" &&
              typeof item.link === "string" &&
              typeof item.description === "string" &&
              typeof item.pubDate === "string",
          )
        : [];

      const rssFeedObj: RSSFeed = {
        channel: {
          title: channelTitle,
          link: channelLink,
          description: channelDescription,
          item: items,
        },
      };

      return rssFeedObj;
    } catch (err) {
      if (err instanceof Error) {
        throw new Error(`Invalid XML: ${err.message}`);
      }
    }
  } catch (err) {
    if (err instanceof Error) {
      throw new Error(`Unable to fetch rss feed: ${err.message}`);
    }
  }
}
