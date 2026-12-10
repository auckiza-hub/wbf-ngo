"use client";

import { useEffect, useRef, useState } from "react";
import { Eye, ImagePlus, Pencil, Save, Trash2 } from "@/components/icons";
import { api } from "@/lib/client";
import type { Entry } from "@/lib/content";
import { useSite } from "../site/context";
import { Empty, Field, Loading, Notice, Status } from "../site/shared";

type GalleryType = "photo" | "video" | "film";
const blank = {
  title: "",
  summary: "",
  alt: "",
  image: "",
  url: "",
  status: "draft",
  sort: 0,
};
const entryType = (entry: Entry): GalleryType =>
  entry.kind === "gallery"
    ? "photo"
    : /^films?$/i.test(entry.category.trim())
      ? "film"
      : "video";
const destination = (type: GalleryType) =>
  type === "photo" ? "/photos/" : type === "film" ? "/films/" : "/videos/";

export function GalleryManager() {
  const { user } = useSite();
  const [items, setItems] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [query, setQuery] = useState("");
  const [type, setType] = useState<GalleryType>("photo");
  const [editing, setEditing] = useState<Entry | null>(null);
  const [form, setForm] = useState(blank);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const uploaded = useRef<{ file: File; url: string } | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const editor = useRef<HTMLFormElement>(null);
  const canUpload = user?.permissions?.includes("media");

  async function load() {
    try {
      const result = await api("admin/content");
      setItems(
        result.items.filter(
          (entry: Entry) =>
            ["gallery", "video"].includes(entry.kind) &&
            entry.status !== "archived",
        ),
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load gallery items.",
      );
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    void load();
  }, []);
  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function clear() {
    setEditing(null);
    setForm(blank);
    setFile(null);
    uploaded.current = null;
    if (fileInput.current) fileInput.current.value = "";
  }
  function edit(entry: Entry) {
    clear();
    setEditing(entry);
    setType(entryType(entry));
    setForm({
      title: entry.title,
      summary: entry.summary,
      alt: String(entry.data.alt || ""),
      image: entry.image || "",
      url: String(entry.data.url || ""),
      status: entry.status,
      sort: entry.sort || 0,
    });
    setError("");
    setMessage("");
    editor.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }
  function chooseFile(next: File | undefined) {
    setError("");
    uploaded.current = null;
    setFile(null);
    if (!next) return;
    if (
      !next.size ||
      next.size > 8_000_000 ||
      !["image/jpeg", "image/png", "image/webp"].includes(next.type)
    ) {
      setError("Choose a JPG, PNG or WebP image up to 8 MB.");
      if (fileInput.current) fileInput.current.value = "";
      return;
    }
    setFile(next);
  }
  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setError("");
    setMessage("");
    if (!form.title.trim()) {
      setError("Enter a title.");
      return;
    }
    if (type === "photo" && !file && !form.image) {
      setError("Choose a photo to upload.");
      return;
    }
    if (type !== "photo") {
      try {
        if (new URL(form.url).protocol !== "https:") throw new Error();
      } catch {
        setError(
          "Enter a valid HTTPS video link, such as a YouTube or Vimeo URL.",
        );
        return;
      }
    }
    setBusy(true);
    try {
      let image = form.image;
      if (file) {
        if (uploaded.current?.file !== file) {
          const data = new FormData();
          data.set("file", file);
          data.set("alt", form.alt.trim() || form.title.trim());
          data.set("caption", form.summary);
          data.set("visibility", "public");
          const result = await api("media", "POST", data);
          uploaded.current = { file, url: result.url };
        }
        image = uploaded.current.url;
      }
      await api(
        "admin/content" + (editing ? "/" + editing.id : ""),
        editing ? "PATCH" : "POST",
        {
          ...editing,
          kind: type === "photo" ? "gallery" : "video",
          slug: editing?.slug || "gallery-" + crypto.randomUUID(),
          title: form.title.trim(),
          summary: form.summary,
          image,
          category:
            type === "film" ? "Films" : type === "video" ? "Videos" : "Photos",
          status: form.status,
          sort: form.sort,
          published_at:
            form.status === "published"
              ? new Date().toISOString()
              : editing?.published_at,
          data: {
            ...editing?.data,
            alt: form.alt.trim() || form.title.trim(),
            url: type === "photo" ? "" : form.url.trim(),
          },
        },
      );
      clear();
      setMessage(
        form.status === "published"
          ? "Gallery item saved and published."
          : "Gallery item saved as a draft.",
      );
      await load();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not save this item. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function update(entry: Entry, remove = false) {
    if (remove && !window.confirm(`Remove “${entry.title}” from the gallery?`))
      return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await api(
        "admin/content/" + entry.id,
        remove ? "DELETE" : "PATCH",
        remove
          ? undefined
          : {
              ...entry,
              status: entry.status === "published" ? "draft" : "published",
              published_at: new Date().toISOString(),
            },
      );
      if (editing?.id === entry.id) clear();
      setMessage(
        remove
          ? "Gallery item removed."
          : entry.status === "published"
            ? "Gallery item hidden."
            : "Gallery item published.",
      );
      await load();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update this item.",
      );
    } finally {
      setBusy(false);
    }
  }
  const filtered = items.filter((entry) =>
    `${entry.title} ${entry.summary}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  return (
    <div className="admin-gallery">
      {error && <Notice error>{error}</Notice>}
      {message && <Notice>{message}</Notice>}
      <form
        className="admin-card admin-gallery-editor"
        onSubmit={save}
        ref={editor}
      >
        <h2>{editing ? "Edit gallery item" : "Add to gallery"}</h2>
        <p>Upload a photo, or add a video link with an optional cover image.</p>
        <fieldset disabled={busy}>
          <div className="form-grid">
            <Field label="Gallery type">
              <select
                value={type}
                onChange={(event) => setType(event.target.value as GalleryType)}
              >
                <option value="photo">Image Gallery</option>
                <option value="video">Video Gallery</option>
                <option value="film">Films</option>
              </select>
            </Field>
            <Field label="Visibility">
              <select
                value={form.status}
                onChange={(event) =>
                  setForm({ ...form, status: event.target.value })
                }
              >
                <option value="draft">Save as draft</option>
                <option value="published">Publish on website</option>
              </select>
            </Field>
          </div>
          <Field
            label="Title"
            required
            maxLength={200}
            value={form.title}
            onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
              setForm({ ...form, title: event.target.value })
            }
          />
          <Field label="Description (optional)">
            <textarea
              rows={3}
              maxLength={1200}
              value={form.summary}
              onChange={(event) =>
                setForm({ ...form, summary: event.target.value })
              }
            />
          </Field>
          {type !== "photo" && (
            <>
              <Field
                label="Video link"
                type="url"
                required
                placeholder="https://www.youtube.com/watch?v=…"
                value={form.url}
                onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
                  setForm({ ...form, url: event.target.value })
                }
              />
              <p className="field-help">
                Add a YouTube, Vimeo or another HTTPS video link. Visitors can
                watch it at the source.
              </p>
            </>
          )}
          <Field
            label={
              type === "photo"
                ? "Photo (JPG, PNG or WebP — maximum 8 MB)"
                : "Cover image (optional — maximum 8 MB)"
            }
          >
            <input
              ref={fileInput}
              type="file"
              disabled={!canUpload}
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => chooseFile(event.target.files?.[0])}
            />
          </Field>
          {!canUpload && (
            <p className="field-help">
              Media upload permission is required to upload images. Ask an
              administrator to enable it.
            </p>
          )}
          {(preview || form.image) && (
            <img
              className="admin-gallery-preview"
              src={preview || form.image}
              alt="Selected gallery image preview"
            />
          )}
          <div className="form-grid">
            <Field
              label="Image description / alt text (optional)"
              maxLength={300}
              value={form.alt}
              onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
                setForm({ ...form, alt: event.target.value })
              }
            />
            <Field
              label="Display order"
              type="number"
              step="1"
              value={form.sort}
              onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
                setForm({ ...form, sort: Number(event.target.value) })
              }
            />
          </div>
          <div className="form-actions">
            <button className="button" disabled={busy}>
              {editing ? <Save size={17} /> : <ImagePlus size={17} />}
              {busy ? "Saving…" : editing ? "Save changes" : "Add gallery item"}
            </button>
            {editing && (
              <button
                type="button"
                className="button secondary"
                onClick={clear}
              >
                Cancel editing
              </button>
            )}
            <a
              className="text-link"
              href={destination(type)}
              target="_blank"
              rel="noreferrer"
            >
              View public gallery <Eye size={16} />
            </a>
          </div>
        </fieldset>
      </form>
      <section className="admin-card">
        <h2>Gallery items</h2>
        <Field
          label="Search gallery"
          type="search"
          value={query}
          onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
            setQuery(event.target.value)
          }
        />
        {loading ? (
          <Loading />
        ) : !filtered.length ? (
          <Empty
            title={query ? "No matching gallery items" : "No gallery items yet"}
            text="Use the form above to add photos or videos."
          />
        ) : (
          <div className="admin-gallery-grid">
            {filtered.map((entry) => (
              <article className="admin-gallery-item" key={entry.id}>
                {entry.image ? (
                  <img
                    src={entry.image}
                    alt={String(entry.data.alt || entry.title)}
                    loading="lazy"
                  />
                ) : (
                  <div className="admin-gallery-placeholder">
                    <ImagePlus size={36} aria-hidden="true" />
                  </div>
                )}
                <div className="admin-gallery-item-body">
                  <span className="admin-gallery-kind">
                    {entryType(entry) === "photo"
                      ? "Image Gallery"
                      : entryType(entry) === "film"
                        ? "Films"
                        : "Video Gallery"}
                  </span>
                  <h3>{entry.title}</h3>
                  <p>{entry.summary}</p>
                  <Status status={entry.status} />
                  <div className="admin-gallery-actions">
                    <button
                      className="button secondary small"
                      disabled={busy}
                      onClick={() => edit(entry)}
                    >
                      <Pencil size={14} />
                      Edit
                    </button>
                    <button
                      className="button secondary small"
                      disabled={busy}
                      onClick={() => update(entry)}
                    >
                      {entry.status === "published" ? "Hide" : "Publish"}
                    </button>
                    <button
                      className="button secondary small"
                      disabled={busy}
                      onClick={() => update(entry, true)}
                    >
                      <Trash2 size={14} />
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
