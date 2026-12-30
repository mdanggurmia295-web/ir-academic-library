
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import AdminTopics from "@/components/AdminTopics";
type Course = {
  id: string;
  code: string;
  title: string;
  description: string;
};

export default function AdminPage() {
  const router = useRouter();

  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const [newCourse, setNewCourse] = useState({
    code: "",
    title: "",
    description: "",
  });

  useEffect(() => {
    async function checkAdmin() {
      const { data: userData } = await supabase.auth.getUser();

      if (!userData.user) {
        router.replace("/login");
        return;
      }

      const { data: admin, error } = await supabase
        .from("admin_users")
        .select("user_id")
        .eq("user_id", userData.user.id)
        .maybeSingle();

      if (error || !admin) {
        await supabase.auth.signOut();
        router.replace("/login");
        return;
      }

      const { data, error: courseError } = await supabase
        .from("courses")
        .select("*")
        .order("id");

      if (courseError) {
        setMessage(courseError.message);
      } else {
        setCourses(data ?? []);
      }

      setLoading(false);
    }

    checkAdmin();
  }, [router]);

  function updateCourse(
    id: string,
    field: keyof Course,
    value: string
  ) {
    setCourses((previous) =>
      previous.map((course) =>
        course.id === id ? { ...course, [field]: value } : course
      )
    );
  }

  async function saveCourse(course: Course) {
    setSaving(true);
    setMessage("");

    const { error } = await supabase
      .from("courses")
      .update({
        code: course.code,
        title: course.title,
        description: course.description,
      })
      .eq("id", course.id);

    if (error) {
      setMessage("Could not save: " + error.message);
    } else {
      setMessage(course.title + " saved successfully.");
    }

    setSaving(false);
  }

  async function addCourse(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    const { data, error } = await supabase
      .from("courses")
      .insert([newCourse])
      .select()
      .single();

    if (error) {
      setMessage("Could not add course: " + error.message);
    } else {
      setCourses((previous) => [...previous, data]);
      setNewCourse({ code: "", title: "", description: "" });
      setMessage("New course added successfully.");
    }

    setSaving(false);
  }

async function deleteCourse(course: Course) {
  const confirmed = window.confirm(
    `Are you sure you want to delete ${course.title}?`
  );

  if (!confirmed) return;

  setSaving(true);
  setMessage("");

  // Check whether the course has topics
  const { data: topics, error: topicError } = await supabase
    .from("topics")
    .select("id")
    .eq("course_id", course.id);

  if (topicError) {
    setMessage("Could not check topics: " + topicError.message);
    setSaving(false);
    return;
  }

  if (topics && topics.length > 0) {
    setMessage(
      "This course has topics. Delete its topics and resources first."
    );
    setSaving(false);
    return;
  }

  const { error } = await supabase
    .from("courses")
    .delete()
    .eq("id", course.id);

  if (error) {
    setMessage("Could not delete course: " + error.message);
  } else {
    setCourses((previous) =>
      previous.filter((item) => item.id !== course.id)
    );
    setMessage("Course deleted successfully.");
  }

  setSaving(false);
}

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  if (loading) {
    return <main className="p-8">Loading Admin Dashboard...</main>;
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
        <div>
          <h1 className="font-serif text-3xl font-bold">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            IR Academic Library
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="rounded-md bg-ink px-4 py-2 text-white"
        >
          Logout
        </button>
      </header>

      {message && (
        <p className="mt-5 rounded-md bg-gray-100 p-3">
          {message}
        </p>
      )}

      <section className="mt-8">
        <h2 className="font-serif text-2xl font-bold">
          Add New Course
        </h2>

        <form onSubmit={addCourse} className="mt-4 grid gap-3">
          <input
            required
            placeholder="Course Code"
            value={newCourse.code}
            onChange={(e) =>
              setNewCourse({ ...newCourse, code: e.target.value })
            }
            className="rounded-md border border-line p-3"
          />

          <input
            required
            placeholder="Course Title"
            value={newCourse.title}
            onChange={(e) =>
              setNewCourse({ ...newCourse, title: e.target.value })
            }
            className="rounded-md border border-line p-3"
          />

          <textarea
            placeholder="Course Description"
            value={newCourse.description}
            onChange={(e) =>
              setNewCourse({
                ...newCourse,
                description: e.target.value,
              })
            }
            className="rounded-md border border-line p-3"
            rows={3}
          />

          <button
            type="submit"
            disabled={saving}
            className="w-fit rounded-md bg-maroon px-5 py-3 text-white disabled:opacity-50"
          >
            {saving ? "Please wait..." : "Add Course"}
          </button>
        </form>
      </section>

      <section className="mt-12">
        <h2 className="font-serif text-2xl font-bold">
          Manage Courses
        </h2>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          {courses.map((course) => (
            <article
              key={course.id}
              className="rounded-md border border-line bg-white p-4"
            >
              <label className="text-sm font-semibold">
                Course Code
              </label>
              <input
                value={course.code ?? ""}
                onChange={(e) =>
                  updateCourse(course.id, "code", e.target.value)
                }
                className="mt-1 w-full rounded-md border border-line p-2"
              />

              <label className="mt-3 block text-sm font-semibold">
                Course Title
              </label>
              <input
                value={course.title ?? ""}
                onChange={(e) =>
                  updateCourse(course.id, "title", e.target.value)
                }
                className="mt-1 w-full rounded-md border border-line p-2"
              />

              <label className="mt-3 block text-sm font-semibold">
                Description
              </label>
              <textarea
                value={course.description ?? ""}
                onChange={(e) =>
                  updateCourse(course.id, "description", e.target.value)
                }
                rows={3}
                className="mt-1 w-full rounded-md border border-line p-2"
              />

              <button
                onClick={() => saveCourse(course)}
                disabled={saving}
                className="mt-4 rounded-md bg-ink px-4 py-2 text-white disabled:opacity-50"
              >
                Save Changes
              </button>
            
<button
  onClick={() => deleteCourse(course)}
  disabled={saving}
  className="mt-3 ml-2 rounded-md bg-red-700 px-4 py-2 text-white disabled:opacity-50"
>
  Delete Course
</button>
<AdminTopics courseId={course.id} />
</article>
          ))}
        </div>
      </section>
    </main>
  );
}
