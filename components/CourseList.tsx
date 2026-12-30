
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Resource = {
  id: string;
  title: string;
  author?: string;
  category: string;
  added_at: string;
};

type Topic = {
  id: string;
  name: string;
  resources: Resource[];
};

type Course = {
  id: string;
  code: string;
  title: string;
  description: string;
  topics: Topic[];
};

export default function CourseList() {
  const [q, setQ] = useState("");
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadCourses() {
      const { data, error } = await supabase
        .from("courses")
        .select("*, topics(*, resources(*))")
        .order("id");

      if (error) {
        setError(error.message);
      } else {
        setCourses((data ?? []) as Course[]);
      }

      setLoading(false);
    }

    loadCourses();
  }, []);

  const term = q.trim().toLowerCase();

  const found = courses.filter((c) =>
    [c.code, c.title, ...c.topics.map((t) => t.name)]
      .join(" ")
      .toLowerCase()
      .includes(term)
  );

  if (loading) {
    return <p className="mt-5">Loading courses...</p>;
  }

  if (error) {
    return <p className="mt-5 text-red-600">Could not load courses: {error}</p>;
  }

  return (
    <>
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        aria-label="Search courses"
        placeholder="Search courses or topics"
        className="w-full rounded-md border border-line bg-white px-4 py-3"
      />

      {!found.length && (
        <p className="mt-4">Nothing found. Try another word.</p>
      )}

      <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {found.map((c) => (
          <li key={c.id}>
            <Link
              href={`/course/${c.id}`}
              className="block h-full rounded-md border border-l-4 border-line border-l-maroon bg-white p-4"
            >
              <span className="text-sm">{c.code}</span>
              <h2 className="font-serif text-xl">{c.title}</h2>
              <p className="mt-3 text-sm">
                Topics: {c.topics.length}
                <br />
                Resources: {c.topics.reduce(
                  (n, t) => n + t.resources.length,
                  0
                )}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
