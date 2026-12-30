
import Link from "next/link";
import { notFound } from "next/navigation";
import Topics from "@/components/Topics";
import { supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

type Resource = {
  id: string;
  title: string;
  author: string | null;
  category: string;
  file_url: string | null;
  added_at: string | null;
};

type Topic = {
  id: string;
  name: string;
  resources: Resource[];
};

type RecentResource = Resource & {
  topicName: string;
};

export default async function CoursePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const { data, error } = await supabase
    .from("courses")
    .select("*, topics(*, resources(*))")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-8">
        <Link href="/" className="text-maroon underline">
          ← Back to Library
        </Link>
        <p className="mt-6 text-red-600">
          Could not load course: {error.message}
        </p>
      </main>
    );
  }

  if (!data) notFound();

  const topics: Topic[] = (
    (data.topics ?? []) as Topic[]
  ).map((topic) => ({
    ...topic,
    resources: topic.resources ?? [],
  }));

  const recent: RecentResource[] = topics
    .flatMap((topic) =>
      topic.resources.map((resource) => ({
        ...resource,
        topicName: topic.name,
      }))
    )
    .sort((a, b) =>
      (b.added_at ?? "").localeCompare(a.added_at ?? "")
    )
    .slice(0, 5);

  const totalResources = topics.reduce(
    (total, topic) => total + topic.resources.length,
    0
  );

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <Link href="/" className="text-maroon underline">
        ← Back to Library
      </Link>

      <header className="mt-6 rounded-lg border-l-4 border-maroon bg-white p-5 shadow-sm">
        <p className="text-sm font-semibold text-maroon">
          {data.code}
        </p>

        <h1 className="mt-2 font-serif text-3xl font-bold">
          {data.title}
        </h1>

        <p className="mt-3 text-gray-600">
          {data.description}
        </p>

        <div className="mt-5 flex flex-wrap gap-5 text-sm text-gray-600">
          <span>{topics.length} Topics</span>
          <span>{totalResources} Resources</span>
        </div>
      </header>

      <section className="mt-8">
        <h2 className="font-serif text-2xl font-bold">
          Course Topics and Materials
        </h2>

        <Topics topics={topics} />
      </section>

      <section className="mt-12">
        <h2 className="border-b border-line pb-3 font-serif text-2xl font-bold">
          Recently Added
        </h2>

        {recent.length > 0 ? (
          <div className="mt-4 space-y-3">
            {recent.map((resource) => (
              <article
                key={resource.id}
                className="rounded-lg border border-line bg-white p-4"
              >
                <span className="text-xs font-bold text-maroon">
                  {resource.category}
                </span>

                <h3 className="mt-2 font-semibold">
                  {resource.title}
                </h3>

                {resource.author && (
                  <p className="mt-1 text-sm text-gray-600">
                    {resource.author}
                  </p>
                )}

                <p className="mt-2 text-xs text-gray-500">
                  Topic: {resource.topicName}
                </p>

                {resource.file_url && (
                  <a
                    href={resource.file_url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-block text-sm font-semibold text-blue-700 underline"
                  >
                    Open Resource →
                  </a>
                )}
              </article>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-sm text-gray-600">
            No materials added yet.
          </p>
        )}
      </section>

      <div className="mt-10 border-t border-line pt-5">
        <Link
          href="/"
          className="text-sm font-semibold text-maroon underline"
        >
          ← Return to All Courses
        </Link>
      </div>
    </main>
  );
}
