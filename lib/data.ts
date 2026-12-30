// Stage 1 sample data. Stage 2 replaces this with Supabase.
export type Resource = { id: string; title: string; author?: string; category: string; addedAt: string };
export type Topic = { id: string; name: string; resources: Resource[] };
export type Course = { id: string; code: string; title: string; description: string; topics: Topic[] };

export const courses: Course[] = Array.from({ length: 8 }, (_, i) => ({
  id: String(i + 1), code: "Code not set", title: `Course ${i + 1}`,
  description: "The course description will be added by the Admin.", topics: [],
}));

export const resourceCount = (c: Course) => c.topics.reduce((n, t) => n + t.resources.length, 0);
