
"use client";

import { useState } from "react";

type Resource = {
  id: string;
  title: string;
  author?: string | null;
  category: string;
  file_url?: string | null;
};

type Topic = {
  id: string;
  name: string;
  resources: Resource[];
};

function getResourceBadge(category: string) {
  const type = category.toLowerCase();

  if (type.includes("pdf")) return "PDF";
  if (type.includes("powerpoint")) return "PPT";
  if (type.includes("word")) return "DOC";
  if (type.includes("book")) return "BOOK";
  if (type.includes("journal")) return "JOURNAL";
  if (type.includes("article")) return "ARTICLE";
  if (type.includes("website")) return "LINK";
  if (type.includes("lecture")) return "NOTE";
  if (type.includes("teacher")) return "TEACHER";

  return "FILE";
}

export default function Topics({ topics }: { topics: Topic[] }) {
  const [q, setQ] = useState("");
  const term = q.trim().toLowerCase();

  if (!topics.length) {
    return <p className="mt-6">No topics yet. The Admin will add them.</p>;
  }

  const shown = topics
    .map((topic) => ({
      ...topic,
      resources: topic.resources.filter((resource) =>
        `${resource.title} ${resource.author ?? ""} ${resource.category}`
          .toLowerCase()
          .includes(term)
      ),
    }))
    .filter(
      (topic) =>
        topic.name.toLowerCase().includes(term) ||
        topic.resources.length > 0
    );

  return (
    <>
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        aria-label="Search in this course"
        placeholder="Search topics or resources"
        className="mt-6 w-full rounded-md border border-line bg-white px-4 py-3"
      />

      {!shown.length && (
        <p className="mt-4">Nothing found. Try another word.</p>
      )}

      {shown.map((topic) => (
        <section
          key={topic.id}
          className="mt-6 rounded-lg border border-line bg-white p-5"
        >
          <h2 className="font-serif text-2xl font-bold">
            {topic.name}
          </h2>

          <div className="mt-4 space-y-3">
            {topic.resources.map((resource) => (
              <article
                key={resource.id}
                className="rounded-md border border-line p-4 transition hover:border-maroon"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-12 min-w-12 items-center justify-center rounded-md bg-gray-100 px-2 text-xs font-bold text-maroon">
                    {getResourceBadge(resource.category)}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold">
                      {resource.title}
                    </h3>

                    <p className="mt-1 text-sm text-gray-600">
                      {resource.category}
                      {resource.author
                        ? ` | ${resource.author}`
                        : ""}
                    </p>

                    {resource.file_url && (
                      <a
                        href={resource.file_url}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-3 inline-block rounded-md bg-maroon px-4 py-2 text-sm text-white hover:opacity-90"
                      >
                        Open Resource
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}

            {!topic.resources.length && (
              <p className="text-sm text-gray-600">
                No resources available yet.
              </p>
            )}
          </div>
        </section>
      ))}
    </>
  );
}

