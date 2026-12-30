
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Resource = {
  id: string;
  topic_id: string;
  title: string;
  author: string | null;
  category: string;
  file_url: string | null;
  added_at: string;
  file_name: string | null;
  file_size: number | null;
  uploaded_at: string | null;
};

const categories = [
  "Book",
  "Book Chapter",
  "Research Article",
  "Journal Paper",
  "PDF",
  "PowerPoint",
  "Word Document",
  "Lecture Note",
  "Teacher Material",
  "Website Link",
  "Other",
];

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

function formatFileSize(bytes: number | null) {
  if (bytes === null || bytes === undefined) return "Not available";
  if (bytes < 1024) return `${bytes} Bytes`;
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(2)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDate(date: string | null) {
  if (!date) return "Not recorded";

  return new Date(date).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getFileType(fileName: string | null, category: string) {
  if (!fileName) return category;

  const extension = fileName.split(".").pop()?.toUpperCase();

  return extension && extension !== fileName.toUpperCase()
    ? extension
    : category;
}

export default function AdminResources({
  topicId,
}: {
  topicId: string;
}) {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [editingResource, setEditingResource] =
    useState<Resource | null>(null);

  const [editForm, setEditForm] = useState({
    title: "",
    author: "",
    category: "Research Article",
    file_url: "",
  });

  const [form, setForm] = useState({
    title: "",
    author: "",
    category: "Research Article",
    file_url: "",
  });

  async function loadResources() {
    const { data, error } = await supabase
      .from("resources")
      .select("*")
      .eq("topic_id", topicId)
      .order("created_at", { ascending: false });

    if (error) {
      setMessage(error.message);
    } else {
      setResources((data ?? []) as Resource[]);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadResources();
  }, [topicId]);

  async function addResource(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!form.title.trim()) return;

    setSaving(true);
    setMessage("");

    let finalUrl = form.file_url.trim();

    if (selectedFile) {
      const safeName = selectedFile.name.replace(/[^\w.-]+/g, "_");
      const filePath = `${topicId}/${Date.now()}-${safeName}`;

      const { error: uploadError } = await supabase.storage
        .from("academic-resources")
        .upload(filePath, selectedFile);

      if (uploadError) {
        setMessage("File upload failed: " + uploadError.message);
        setSaving(false);
        return;
      }

      const { data: publicData } = supabase.storage
        .from("academic-resources")
        .getPublicUrl(filePath);

      finalUrl = publicData.publicUrl;
    }

    const uploadDate = new Date().toISOString();

    const { data, error } = await supabase
      .from("resources")
      .insert({
        topic_id: topicId,
        title: form.title.trim(),
        author: form.author.trim() || null,
        category: form.category,
        file_url: finalUrl || null,
        added_at: uploadDate,
        file_name: selectedFile?.name ?? null,
        file_size: selectedFile?.size ?? null,
        uploaded_at: uploadDate,
      })
      .select()
      .single();

    if (error) {
      setMessage("Could not save resource: " + error.message);
    } else {
      setResources((previous) => [data as Resource, ...previous]);

      setForm({
        title: "",
        author: "",
        category: "Research Article",
        file_url: "",
      });

      setSelectedFile(null);
      setMessage("Resource added successfully.");
    }

    setSaving(false);
  }

  function editResource(resource: Resource) {
    setEditingResource(resource);

    setEditForm({
      title: resource.title,
      author: resource.author ?? "",
      category: resource.category,
      file_url: resource.file_url ?? "",
    });

    setMessage("");
  }

  function cancelEdit() {
    setEditingResource(null);

    setEditForm({
      title: "",
      author: "",
      category: "Research Article",
      file_url: "",
    });
  }

  async function saveEditedResource(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (!editingResource || !editForm.title.trim()) return;

    setSaving(true);
    setMessage("");

    const { error } = await supabase
      .from("resources")
      .update({
        title: editForm.title.trim(),
        author: editForm.author.trim() || null,
        category: editForm.category,
        file_url: editForm.file_url.trim() || null,
      })
      .eq("id", editingResource.id);

    if (error) {
      setMessage("Could not update resource: " + error.message);
    } else {
      setResources((previous) =>
        previous.map((item) =>
          item.id === editingResource.id
            ? {
                ...item,
                title: editForm.title.trim(),
                author: editForm.author.trim() || null,
                category: editForm.category,
                file_url: editForm.file_url.trim() || null,
              }
            : item
        )
      );

      setEditingResource(null);
      setMessage("Resource updated successfully.");
    }

    setSaving(false);
  }

  async function deleteResource(resource: Resource) {
    const confirmed = window.confirm(
      `Delete "${resource.title}"?`
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from("resources")
      .delete()
      .eq("id", resource.id);

    if (error) {
      setMessage("Could not delete resource: " + error.message);
    } else {
      setResources((previous) =>
        previous.filter((item) => item.id !== resource.id)
      );

      if (editingResource?.id === resource.id) {
        cancelEdit();
      }

      setMessage("Resource deleted successfully.");
    }
  }

  if (loading) return <p>Loading resources...</p>;

  return (
    <section className="mt-4 rounded-lg border border-line bg-gray-50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-serif text-lg font-bold">
          Manage Resources
        </h4>

        <span className="rounded-full bg-gray-200 px-3 py-1 text-xs font-semibold">
          {resources.length} Resources
        </span>
      </div>

      <div className="mt-4 rounded-lg border border-line bg-white p-4">
        <h5 className="font-semibold">Add New Resource</h5>

        <form onSubmit={addResource} className="mt-3 grid gap-3">
          <input
            required
            placeholder="Resource title"
            value={form.title}
            onChange={(e) =>
              setForm({ ...form, title: e.target.value })
            }
            className="w-full rounded-md border border-line p-3"
          />

          <input
            placeholder="Author (optional)"
            value={form.author}
            onChange={(e) =>
              setForm({ ...form, author: e.target.value })
            }
            className="w-full rounded-md border border-line p-3"
          />

          <select
            value={form.category}
            onChange={(e) =>
              setForm({ ...form, category: e.target.value })
            }
            className="w-full rounded-md border border-line bg-white p-3"
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Upload a file (PDF, Word, PowerPoint, etc.)
            </label>

            <input
              type="file"
              accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt"
              onChange={(e) =>
                setSelectedFile(e.target.files?.[0] ?? null)
              }
              className="w-full rounded-md border border-line p-2"
            />

            {selectedFile && (
              <div className="mt-2 rounded-md bg-gray-50 p-3 text-sm text-gray-600">
                <p>Selected: {selectedFile.name}</p>
                <p>Size: {formatFileSize(selectedFile.size)}</p>
                <p>Type: {getFileType(selectedFile.name, form.category)}</p>
              </div>
            )}
          </div>

          <p className="text-center text-sm text-gray-500">OR</p>

          <input
            type="url"
            placeholder="MEGA, Google Drive or website link"
            value={form.file_url}
            onChange={(e) =>
              setForm({ ...form, file_url: e.target.value })
            }
            className="w-full rounded-md border border-line p-3"
          />

          <button
            type="submit"
            disabled={saving}
            className="w-fit rounded-md bg-maroon px-5 py-3 font-semibold text-white disabled:opacity-50"
          >
            {saving ? "Uploading / Saving..." : "Add Resource"}
          </button>
        </form>
      </div>

      {message && (
        <p className="mt-3 rounded-md bg-white p-3 text-sm">
          {message}
        </p>
      )}

      {editingResource && (
        <div className="mt-4 rounded-lg border-2 border-maroon bg-white p-4">
          <div className="flex items-center justify-between gap-2">
            <h5 className="font-serif text-lg font-bold">
              Edit Resource
            </h5>

            <button
              type="button"
              onClick={cancelEdit}
              className="rounded-md border border-line px-3 py-1 text-sm"
            >
              Cancel
            </button>
          </div>

          <form onSubmit={saveEditedResource} className="mt-4 grid gap-3">
            <div>
              <label className="mb-1 block text-sm font-semibold">
                Resource Title
              </label>
              <input
                required
                value={editForm.title}
                onChange={(e) =>
                  setEditForm({ ...editForm, title: e.target.value })
                }
                className="w-full rounded-md border border-line p-3"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold">
                Author
              </label>
              <input
                value={editForm.author}
                onChange={(e) =>
                  setEditForm({ ...editForm, author: e.target.value })
                }
                className="w-full rounded-md border border-line p-3"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold">
                Resource Category
              </label>
              <select
                value={editForm.category}
                onChange={(e) =>
                  setEditForm({ ...editForm, category: e.target.value })
                }
                className="w-full rounded-md border border-line bg-white p-3"
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold">
                File or Website Link
              </label>
              <input
                type="url"
                value={editForm.file_url}
                onChange={(e) =>
                  setEditForm({ ...editForm, file_url: e.target.value })
                }
                placeholder="Paste file or website link"
                className="w-full rounded-md border border-line p-3"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-md bg-maroon px-5 py-3 font-semibold text-white disabled:opacity-50"
              >
                {saving ? "Saving Changes..." : "Save Changes"}
              </button>

              <button
                type="button"
                onClick={cancelEdit}
                disabled={saving}
                className="rounded-md border border-line px-5 py-3"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="mt-4 space-y-3">
        <h5 className="font-semibold">Resource Library</h5>

        {resources.map((resource) => (
          <article
            key={resource.id}
            className="rounded-lg border border-line bg-white p-4"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-12 min-w-12 items-center justify-center rounded-md bg-gray-100 px-2 text-xs font-bold text-maroon">
                {getResourceBadge(resource.category)}
              </div>

              <div className="min-w-0 flex-1">
                <h6 className="font-semibold">{resource.title}</h6>

                <p className="mt-1 text-sm text-gray-600">
                  {resource.category}
                  {resource.author ? ` | ${resource.author}` : ""}
                </p>

                <div className="mt-3 space-y-1 rounded-md bg-gray-50 p-3 text-sm text-gray-600">
                  <p>
                    <strong>File Name:</strong>{" "}
                    {resource.file_name ?? "Not recorded (older resource)"}
                  </p>

                  <p>
                    <strong>File Size:</strong>{" "}
                    {formatFileSize(resource.file_size)}
                  </p>

                  <p>
                    <strong>File Type:</strong>{" "}
                    {getFileType(resource.file_name, resource.category)}
                  </p>

                  <p>
                    <strong>Upload Date:</strong>{" "}
                    {formatDate(resource.uploaded_at ?? resource.added_at)}
                  </p>
                </div>

                {resource.file_url && (
                  <a
                    href={resource.file_url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-block text-sm font-semibold text-blue-700 underline"
                  >
                    Open Resource
                  </a>
                )}

                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => editResource(resource)}
                    className="rounded-md border border-line px-4 py-2 text-sm hover:bg-gray-100"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => deleteResource(resource)}
                    className="rounded-md bg-red-700 px-4 py-2 text-sm text-white hover:bg-red-800"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          </article>
        ))}

        {!resources.length && (
          <p className="rounded-md bg-white p-4 text-sm text-gray-600">
            No resources added yet.
          </p>
        )}
      </div>
    </section>
  );
}
