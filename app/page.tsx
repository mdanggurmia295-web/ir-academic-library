
import Link from "next/link";
import CourseList from "@/components/CourseList";
import { supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { data: recentResources, error } = await supabase
    .from("resources")
    .select("id, title, author, category, added_at, file_url, topics(name, course_id)")
    .order("added_at", { ascending: false })
    .limit(6);

  return (
    <>
      <header className="border-b-4 border-maroon bg-ink px-4 py-12 text-center text-white">
        <h1 className="font-serif text-4xl font-bold sm:text-5xl">
          IR Academic Library
        </h1>
        <p className="mt-4 font-serif text-xl">
          Department of International Relations
        </p>
        <p className="font-serif text-xl">
          Jahangirnagar University
        </p>
        <p className="mt-4">52 Batch | Fourth Year</p>
        <p className="mt-1 text-sm text-white/80">
          Resource Center by ANGGUR
        </p>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        <section className="mb-8">
          <h2 className="font-serif text-2xl font-bold">
            Welcome to IR Academic Library
          </h2>
          <p className="mt-2 text-gray-600">
            Find your study materials, books, research articles,
            lecture notes and other academic resources by course and topic.
          </p>
        </section>

        <section>
          <h2 className="mb-4 font-serif text-2xl font-bold">
            Browse Courses
          </h2>
          <CourseList />
        </section>

        <section className="mt-12">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
            <h2 className="font-serif text-2xl font-bold">
              Recently Added Resources
            </h2>
            <span className="text-sm text-gray-500">
              Latest 6 resources
            </span>
          </div>

          {error ? (
            <p className="mt-4 text-sm text-red-600">
              Could not load recent resources.
            </p>
          ) : recentResources && recentResources.length > 0 ? (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {recentResources.map((resource) => {
                const topic = Array.isArray(resource.topics)
                  ? resource.topics[0]
                  : resource.topics;

                return (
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
                      Topic: {topic?.name ?? "Academic Resource"}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-3 text-sm">
                      {topic?.course_id && (
                        <Link
                          href={`/course/${topic.course_id}`}
                          className="font-semibold text-maroon underline"
                        >
                          View Course
                        </Link>
                      )}

                      {resource.file_url && (
                        <a
                          href={resource.file_url}
                          target="_blank"
                          rel="noreferrer"
                          className="font-semibold text-blue-700 underline"
                        >
                          Open Resource
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <p className="mt-4 text-sm text-gray-600">
              No resources added yet.
            </p>
          )}
        </section>

        <footer className="mt-14 border-t border-line py-6 text-center text-sm text-gray-500">
          IR Academic Library | Department of International Relations
          <br />
          Jahangirnagar University | 52 Batch
        </footer>
      </main>
    </>
  );
}
