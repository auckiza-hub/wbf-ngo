"use client";
import { useState } from "react";
import {
  Download,
  Eye,
  FileText,
  Search,
  ArrowUpRight,
  FolderOpen,
} from "@/components/icons";
import type { Entry } from "@/lib/content";
import { useSite } from "./context";

const categories = [
  ["all", "All downloads"],
  ["news", "News & newsletters"],
  ["organization", "Organization documents"],
  ["reports", "Reports & financials"],
  ["other", "Other downloads"],
] as const;
function categoryOf(entry: Entry) {
  if (
    categories.some(
      ([id]) => id !== "all" && id === entry.data.downloadCategory,
    )
  )
    return entry.data.downloadCategory as string;
  const category = `${entry.category} ${entry.title}`;
  if (/news|press|bulletin/i.test(category)) return "news";
  if (entry.kind === "report" || /report|financial|annual/i.test(category))
    return "reports";
  if (
    /profile|organization|registration|certificate|licen[cs]e|policy|policies|12a|80g|csr|tax/i.test(
      category,
    )
  )
    return "organization";
  return "other";
}
function fileUrl(entry: Entry) {
  const url = String(entry.data.url || entry.source || "").trim();
  if (/^\/(?!\/)[^\\]*$/.test(url)) return url;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && !parsed.username && !parsed.password
      ? parsed.href
      : "";
  } catch {
    return "";
  }
}
function fileType(entry: Entry, url: string) {
  return String(
    entry.data.fileType ||
      new URL(url, "https://local.invalid").pathname.match(
        /\.([a-z0-9]{2,5})$/i,
      )?.[1] ||
      "File",
  ).toUpperCase();
}
function previewUrl(url: string) {
  const parsed = new URL(url, "https://local.invalid");
  if (/^\/api\/media\/[a-f0-9-]{36}$/.test(parsed.pathname)) {
    parsed.searchParams.set("preview", "1");
  }
  return url.startsWith("/")
    ? `${parsed.pathname}${parsed.search}${parsed.hash}`
    : parsed.href;
}
export function Downloads() {
  const { content } = useSite();
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const documents = content
    .filter(
      (entry) =>
        ["document", "report"].includes(entry.kind) &&
        entry.data.adminDownload === true &&
        entry.status === "published",
    )
    .map((entry) => ({
      entry,
      url: fileUrl(entry),
      category: categoryOf(entry),
    }))
    .filter((item) => item.url);
  const filtered = documents.filter(
    (item) =>
      (category === "all" || item.category === category) &&
      `${item.entry.title} ${item.entry.summary} ${item.entry.category}`
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <div className="downloads-page">
      <section className="downloads-intro">
        <div className="container">
          <nav aria-label="Breadcrumb">
            <a href="/">Home</a>
            <span aria-hidden="true">/</span>
            <span>Downloads</span>
          </nav>
          <div className="downloads-intro-row">
            <div>
              <p className="eyebrow">WBF DOCUMENT LIBRARY</p>
              <h1>Good work. Shared openly.</h1>
              <p>
                News, organization documents and reports—all in one place. Find
                the information you need and keep a copy.
              </p>
            </div>
            <span className="downloads-emblem" aria-hidden="true">
              <Download size={48} strokeWidth={1.4} />
            </span>
          </div>
        </div>
      </section>
      <section
        className="downloads-library container"
        aria-labelledby="downloads-title"
      >
        <div className="downloads-toolbar">
          <div>
            <h2 id="downloads-title">Downloads</h2>
            <p>Explore our published files and publications.</p>
          </div>
          <label className="downloads-search">
            <Search size={19} aria-hidden="true" />
            <input
              type="search"
              aria-label="Search downloads"
              placeholder="Search documents…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
        </div>
        <div
          className="downloads-filters"
          role="group"
          aria-label="Download categories"
        >
          {categories.map(([id, label]) => (
            <button
              type="button"
              key={id}
              aria-pressed={category === id}
              onClick={() => setCategory(id)}
            >
              {label}
              <span>
                {
                  documents.filter(
                    (item) => id === "all" || item.category === id,
                  ).length
                }
              </span>
            </button>
          ))}
        </div>
        <p className="downloads-count" role="status">
          {filtered.length} {filtered.length === 1 ? "document" : "documents"}
          {query.trim() ? ` matching “${query.trim()}”` : " available"}
        </p>
        {filtered.length ? (
          <div className="downloads-grid">
            {filtered.map(({ entry, url, category: group }) => (
              <article className="download-card" key={entry.id}>
                <div className="download-card-top">
                  <span className="download-file-icon">
                    <FileText size={27} aria-hidden="true" />
                  </span>
                  <span className="download-type">{fileType(entry, url)}</span>
                </div>
                <p className="download-category">
                  {categories.find(([id]) => id === group)?.[1]}
                </p>
                <h3>{entry.title}</h3>
                <p className="download-summary">
                  {entry.summary || "Published by Well Being Foundation."}
                </p>
                <div className="download-card-actions">
                  {fileType(entry, url) === "PDF" && (
                    <a
                      href={previewUrl(url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Preview ${entry.title} (opens in a new tab)`}
                    >
                      <Eye size={17} aria-hidden="true" />
                      Preview PDF
                      <ArrowUpRight size={16} aria-hidden="true" />
                    </a>
                  )}
                  <a
                    href={url}
                    download
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Download ${entry.title}`}
                  >
                    <Download size={17} aria-hidden="true" />
                    Download {fileType(entry, url)}
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="downloads-empty">
            <FolderOpen size={38} aria-hidden="true" />
            <h3>
              {query.trim()
                ? "No matching documents"
                : "No documents published here yet"}
            </h3>
            <p>
              {query.trim()
                ? "Try another search or browse all downloads."
                : "New files will appear here as they are published. You can also contact us to request a document."}
            </p>
            {query || category !== "all" ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setCategory("all");
                }}
              >
                View all downloads
              </button>
            ) : (
              <a href="/contact/">
                Contact the foundation <ArrowUpRight size={16} />
              </a>
            )}
          </div>
        )}
        <div className="downloads-help">
          <div>
            <h3>Looking for another document?</h3>
            <p>Get in touch with our team and we’ll help you find it.</p>
          </div>
          <a href="/contact/">
            Contact us <ArrowUpRight size={18} />
          </a>
        </div>
      </section>
    </div>
  );
}
