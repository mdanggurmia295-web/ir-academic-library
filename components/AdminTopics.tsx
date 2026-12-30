
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import AdminResources from "@/components/AdminResources";
type Topic = {
  id: string;
  course_id: string;
  name: string;
};

export default function AdminTopics({ courseId }: { courseId: string }) {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  async function loadTopics() {
    const { data, error } = await supabase
      .from("topics")
      .select("*")
      .eq("course_id", courseId)
      .order("created_at");

    if (error) {
      setMessage(error.message);
    } else {
      setTopics(data ?? []);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadTopics();
  }, [courseId]);

  async function addTopic(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!name.trim()) return;

    const { data, error } = await supabase
      .from("topics")
      .insert({
        course_id: courseId,
        name: name.trim(),
      })
      .select()
      .single();

    if (error) {
      setMessage("Could not add topic: " + error.message);
    } else {
      setTopics((previous) => [...previous, data]);
      setName("");
      setMessage("Topic added successfully.");
    }
  }

  async function renameTopic(topic: Topic) {
    const newName = window.prompt("Enter the new topic name:", topic.name);

    if (!newName?.trim() || newName.trim() === topic.name) return;

    const { error } = await supabase
      .from("topics")
      .update({ name: newName.trim() })
      .eq("id", topic.id);

    if (error) {
      setMessage("Could not rename topic: " + error.message);
    } else {
      setTopics((previous) =>
        previous.map((item) =>
          item.id === topic.id
            ? { ...item, name: newName.trim() }
            : item
        )
      );
      setMessage("Topic renamed successfully.");
    }
  }

  async function deleteTopic(topic: Topic) {
    const confirmed = window.confirm(
      `Delete "${topic.name}" and all its resources?`
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from("topics")
      .delete()
      .eq("id", topic.id);

    if (error) {
      setMessage("Could not delete topic: " + error.message);
    } else {
      setTopics((previous) =>
        previous.filter((item) => item.id !== topic.id)
      );
      setMessage("Topic deleted successfully.");
    }
  }

  if (loading) return <p>Loading topics...</p>;

  return (
    <section className="mt-6 rounded-md border border-line bg-gray-50 p-4">
      <h3 className="font-serif text-xl font-bold">Manage Topics</h3>

      <form onSubmit={addTopic} className="mt-4 flex flex-wrap gap-2">
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter topic name"
          className="min-w-0 flex-1 rounded-md border border-line bg-white p-3"
        />

        <button
          type="submit"
          className="rounded-md bg-maroon px-4 py-2 text-white"
        >
          Add Topic
        </button>
      </form>

      {message && <p className="mt-3 text-sm">{message}</p>}

      <div className="mt-4 space-y-2">
        {topics.map((topic) => (
          <div
            key={topic.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-line bg-white p-3"
          >
            <span className="font-medium">{topic.name}</span>

            <div className="flex gap-2">
              <button
                onClick={() => renameTopic(topic)}
                className="rounded-md border px-3 py-1"
              >
                Rename
              </button>

              <button
                onClick={() => deleteTopic(topic)}
                className="rounded-md bg-red-700 px-3 py-1 text-white"
              >
                Delete
              </button>
            </div>

           <AdminResources topicId={topic.id} />
           
          </div>
        ))}

        {!topics.length && (
          <p className="text-sm text-gray-600">No topics added yet.</p>
        )}
      </div>
    </section>
  );
}
