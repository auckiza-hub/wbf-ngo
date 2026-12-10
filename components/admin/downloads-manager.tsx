"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Upload, Eye, EyeOff, Trash2, FileText } from "@/components/icons";
import { api } from "@/lib/client";
import type { Entry } from "@/lib/content";
import { useSite } from "../site/context";
import { Empty, Field, Loading, Notice, Status } from "../site/shared";

export function DownloadsManager() {
  const { user } = useSite();
  const isAdmin =
    user?.account_type === "admin" && user.roles.includes("admin");
  const [items, setItems] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [query, setQuery] = useState("");
  // Retain a completed upload if saving its listing fails, so retry does not duplicate files.
  const uploaded = useRef<{ file: File; url: string } | null>(null);

  async function load() {
    try {
      const response = await api("admin/content");
      setItems(
        response.items.filter(
          (entry: Entry) =>
            ["document", "report"].includes(entry.kind) &&
            entry.data.adminDownload === true &&
            entry.status !== "archived",
        ),
      );
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Could not load downloads.",
      );
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    if (isAdmin) void load();
  }, [isAdmin]);

  async function upload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const file = fields.get("file") as File;
    setError("");
    setMessage("");
    if (!file?.size || file.size > 8_000_000) {
      setError("Choose a non-empty file up to 8 MB.");
      return;
    }
    if (
      !["application/pdf", "image/jpeg", "image/png", "image/webp"].includes(
        file.type,
      )
    ) {
      setError("Choose a PDF, JPG, PNG or WebP file.");
      return;
    }
    setBusy(true);
    try {
      const previous = uploaded.current;
      if (
        !previous ||
        previous.file.name !== file.name ||
        previous.file.size !== file.size ||
        previous.file.lastModified !== file.lastModified
      ) {
        const data = new FormData();
        data.set("file", file);
        data.set("alt", String(fields.get("title")));
        data.set("visibility", "public");
        const result = await api("media", "POST", data);
        uploaded.current = { file, url: result.url };
      }
      const status = String(fields.get("status"));
      await api("admin/content", "POST", {
        kind: "document",
        slug: "download-" + crypto.randomUUID(),
        title: fields.get("title"),
        summary: fields.get("summary"),
        status,
        data: {
          adminDownload: true,
          url: uploaded.current!.url,
          downloadCategory: fields.get("category"),
          originalFilename: file.name,
        },
      });
      uploaded.current = null;
      form.reset();
      setMessage(
        status === "published"
          ? "File uploaded and published on Downloads."
          : "File uploaded and saved as a draft.",
      );
      await load();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Upload failed. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function update(entry: Entry, action: "publish" | "hide" | "remove") {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await api(
        "admin/content/" + entry.id,
        action === "remove" ? "DELETE" : "PATCH",
        action === "remove"
          ? undefined
          : {
              ...entry,
              status: action === "publish" ? "published" : "draft",
              published_at:
                action === "publish"
                  ? new Date().toISOString()
                  : entry.published_at,
            },
      );
      setMessage(
        action === "remove"
          ? "Download removed."
          : action === "publish"
            ? "Download published."
            : "Download hidden from the public page.",
      );
      await load();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Could not update the download.",
      );
    } finally {
      setBusy(false);
    }
  }

  if (!isAdmin)
    return (
      <Empty
        title="Administrator access required"
        text="Only an administrator can upload and manage Downloads."
      />
    );
  const filtered = items.filter((entry) =>
    `${entry.title} ${entry.summary}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  return (
    <div className="admin-downloads">
      {error && <Notice error>{error}</Notice>}
      {message && <Notice>{message}</Notice>}
      <form className="admin-card" onSubmit={upload}>
        <h2>Upload a download</h2>
        <p>
          Upload a file and choose when it appears on the public Downloads page.
        </p>
        <fieldset disabled={busy} className="download-upload-fields">
          <div className="form-grid">
            <Field label="Title" name="title" required maxLength={200} />
            <Field
              label="File (PDF, JPG, PNG or WebP — maximum 8 MB)"
              name="file"
              type="file"
              required
              accept="application/pdf,image/jpeg,image/png,image/webp"
              onChange={() => {
                uploaded.current = null;
              }}
            />
            <Field label="Category">
              <select name="category" defaultValue="other">
                <option value="news">News & newsletters</option>
                <option value="organization">Organization documents</option>
                <option value="reports">Reports & financials</option>
                <option value="other">Other downloads</option>
              </select>
            </Field>
            <Field label="Visibility">
              <select name="status" defaultValue="published">
                <option value="published">Publish on Downloads</option>
                <option value="draft">Save as draft</option>
              </select>
            </Field>
          </div>
          <Field label="Description (optional)">
            <textarea name="summary" rows={2} maxLength={1200} />
          </Field>
          <button className="button" disabled={busy}>
            <Upload size={17} />
            {busy ? "Saving…" : "Upload file"}
          </button>
        </fieldset>
      </form>
      <div className="admin-card">
        <div className="admin-downloads-heading">
          <h2>Uploaded downloads</h2>
          <a href="/downloads/" className="button secondary small">
            <Eye size={16} />
            View public page
          </a>
        </div>
        <Field
          label="Search downloads"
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
            title={
              query ? "No matching downloads" : "No downloads uploaded yet"
            }
            text={
              query
                ? "Try another search."
                : "Use the upload form above to add your first file."
            }
          />
        ) : (
          <ul className="admin-download-list">
            {filtered.map((entry) => (
              <li key={entry.id}>
                <FileText size={25} aria-hidden="true" />
                <div>
                  <h3>{entry.title}</h3>
                  <p>
                    {String(entry.data.originalFilename || entry.summary || "")}
                  </p>
                  <Status status={entry.status} />
                </div>
                <div className="admin-download-actions">
                  <a
                    className="button secondary small"
                    href={String(entry.data.url)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Download size={15} />
                    Open file
                  </a>
                  <button
                    className="button secondary small"
                    disabled={busy}
                    onClick={() =>
                      update(
                        entry,
                        entry.status === "published" ? "hide" : "publish",
                      )
                    }
                  >
                    {entry.status === "published" ? (
                      <EyeOff size={15} />
                    ) : (
                      <Eye size={15} />
                    )}
                    {entry.status === "published" ? "Hide" : "Publish"}
                  </button>
                  <button
                    className="button secondary small"
                    disabled={busy}
                    onClick={() => update(entry, "remove")}
                  >
                    <Trash2 size={15} />
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
