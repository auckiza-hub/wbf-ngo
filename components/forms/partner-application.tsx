"use client";
import { editorialImages, editorialImageProps } from "@/lib/editorial-images";

import { useRef, useState, type ReactNode } from "react";
import { RealisticIcon, type RealisticIconName } from "../site/realistic-icons";
import {
  Handshake,
  Users,
  Leaf,
  Globe,
  Heart,
  Target,
  UserRound,
  Building2,
  GraduationCap,
  Landmark,
  BookOpen,
  HeartPulse,
  Lightbulb,
  ChartNoAxesColumnIncreasing,
  Grid2X2,
  Coins,
  Settings,
  Clock3,
  Laptop,
  Ellipsis,
  UploadCloud,
  RotateCcw,
  Send,
  X,
  FileText,
  CheckCircle2,
  type LucideIcon,
} from "@/components/icons";
import { api } from "@/lib/client";
import {
  partnerTypes,
  collaborationAreas,
  partnershipModels,
  partnerFileLimit,
  partnerFileTypes,
} from "@/lib/partnerships";

const typeIcons = [UserRound, Building2, Users, GraduationCap, Landmark, Globe];
const areaIcons = [
  BookOpen,
  Leaf,
  UserRound,
  Users,
  HeartPulse,
  Lightbulb,
  ChartNoAxesColumnIncreasing,
  Grid2X2,
];
const modelIcons = [Coins, Users, Settings, Clock3, Laptop, Ellipsis];

function Choices({
  name,
  label,
  values,
  icons,
  compact = false,
}: {
  name: string;
  label: string;
  values: string[];
  icons: LucideIcon[];
  compact?: boolean;
}) {
  return (
    <fieldset className={`pa-choices ${compact ? "pa-types" : ""}`}>
      <legend>
        {label} <span>*</span>
      </legend>
      <div className="pa-options">
        {values.map((value, index) => {
          const Icon = icons[index];
          return (
            <label className="pa-option" key={value}>
              <input type="radio" name={name} value={value} required />
              <Icon size={18} aria-hidden="true" />
              <span>{value}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function Section({
  number,
  title,
  description,
  children,
}: {
  number: number;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="pa-section" aria-labelledby={`pa-section-${number}`}>
      <div className="pa-section-heading">
        <span className="pa-step" aria-hidden="true">
          {number}
        </span>
        <div>
          <h2 id={`pa-section-${number}`}>{title}</h2>
          <p>{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

export function PartnerApplication({ embedded = false }: { embedded?: boolean }) {
  const [files, setFiles] = useState<File[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [fileError, setFileError] = useState("");
  const [busy, setBusy] = useState(false);
  const [reference, setReference] = useState("");
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const result = useRef<HTMLDivElement>(null);

  function addFiles(incoming: File[]) {
    const next = [...files, ...incoming];
    if (next.length > 3)
      return setFileError("Please choose up to 3 documents.");
    if (next.some((file) => !partnerFileTypes[file.type] || !file.size))
      return setFileError("Choose a non-empty PDF, DOC, JPG or PNG file.");
    if (next.reduce((total, file) => total + file.size, 0) > partnerFileLimit)
      return setFileError(
        "Keep the total size of your documents within 10 MB.",
      );
    setFileError("");
    setFiles(next);
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setError("");
    setBusy(true);
    const data = new FormData(event.currentTarget);
    files.forEach((file) => data.append("documents", file));
    try {
      const response = await api("partnerships", "POST", data);
      setReference(response.reference);
      requestAnimationFrame(() => result.current?.focus());
    } catch (error) {
      setError(error instanceof Error ? error.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={`partner-application-page${embedded ? " pa-embedded" : ""}`}>
      <div className="pa-layout">
        {!embedded && <aside
          className="pa-story"
          aria-label="Partner with Well Being Foundation"
        >
          <p className="pa-eyebrow">PARTNER WITH US</p>
          <h1>
            Together for a <span>Brighter Tomorrow</span>
          </h1>
          <p className="pa-intro">
            Join hands with us to create sustainable change in communities.
            Partner with us to empower lives, build opportunities and make a
            lasting impact.
          </p>
          <div className="pa-values">
            {(
              [
                ["handshake", "Collaborate", "for Impact"],
                ["users", "Support", "Communities"],
                ["leaf", "Drive", "Sustainable Change"],
                ["globe", "Build a", "Better Tomorrow"],
              ] as [RealisticIconName, string, string][]
            ).map(([icon, line1, line2], index) => (
              <div key={index}>
                <span>
                  <RealisticIcon name={icon} size={28} />
                </span>
                <p>
                  {line1}
                  <br />
                  {line2}
                </p>
              </div>
            ))}
          </div>
          <div className="pa-collage">
            <Globe className="pa-globe" aria-hidden="true" />
            <img
              className="pa-hands"
              src={editorialImages["partner-teamwork"].src}
              {...editorialImageProps(editorialImages["partner-teamwork"].src)}
              alt={editorialImages["partner-teamwork"].alt}
            />
            <img
              className="pa-children"
              src={editorialImages["partner-support"].src}
              {...editorialImageProps(editorialImages["partner-support"].src)}
              alt={editorialImages["partner-support"].alt}
            />
            <blockquote>
              <span aria-hidden="true">“</span>Real change happens
              <br />
              when good people and
              <br />
              organizations work together.
            </blockquote>
          </div>
          <div className="pa-principles">
            {(
              [
                ["users", "People", "At the heart"],
                ["heart", "Purpose", "Shared commitment"],
                ["target", "Progress", "Lasting change"],
              ] as [RealisticIconName, string, string][]
            ).map(([icon, title, subtitle], index) => (
              <div key={index}>
                <RealisticIcon name={icon} size={28} />
                <strong>{title}</strong>
                <span>{subtitle}</span>
              </div>
            ))}
          </div>
        </aside>}

        <div className="pa-form-card" id="partner-form">
          <div className="pa-banner">
            <span className="pa-banner-icon">
              <RealisticIcon name="handshake" size={44} />
            </span>
            <div>
              <p>PARTNER APPLICATION</p>
              <h2>{embedded ? "Start a CSR Partnership" : "Become a Partner"}</h2>
              <span>
                Fill in the details below to explore a partnership with our NGO.
              </span>
            </div>
            <img
              className="pa-banner-photo"
              src="/images/profile-2025/bag-of-bliss.webp"
              alt="Volunteers at Well Being Foundation's Bag of Bliss clothing distribution programme"
              width={931}
              height={774}
            />
          </div>
          {reference ? (
            <div
              className="pa-success"
              role="status"
              tabIndex={-1}
              ref={result}
            >
              <CheckCircle2 size={48} aria-hidden="true" />
              <h2>Thank you for reaching out.</h2>
              <p>
                Your partner application has been received. Our team will review
                your proposal and contact you using the details you provided.
              </p>
              <p>
                Your reference: <strong>{reference}</strong>
              </p>
              <a href="/">Back to home</a>
            </div>
          ) : (
            <form
              onSubmit={submit}
              onReset={() => {
                setFiles([]);
                setMessage("");
                setError("");
                setFileError("");
              }}
              aria-label="Partner application"
              aria-busy={busy}
            >
              <fieldset className="pa-form-fields" disabled={busy}>
                <Section
                  number={1}
                  title="Partnership Information"
                  description="Tell us about your organization and contact details."
                >
                  <Choices
                    name="partnerType"
                    label="Partner Type"
                    values={partnerTypes}
                    icons={typeIcons}
                    compact
                  />
                  <div className="pa-field-grid">
                    <label>
                      Organization / Company Name <em>*</em>
                      <input
                        name="organization"
                        placeholder="Enter organization name"
                        required
                        maxLength={200}
                        autoComplete="organization"
                      />
                    </label>
                    <label>
                      Website <small>(Optional)</small>
                      <input
                        name="organizationWebsite"
                        type="url"
                        placeholder="https://example.org"
                        maxLength={500}
                        autoComplete="url"
                      />
                    </label>
                    <label>
                      Contact Person Name <em>*</em>
                      <input
                        name="name"
                        placeholder="Full name"
                        required
                        maxLength={100}
                        autoComplete="name"
                      />
                    </label>
                    <label>
                      City / State / Country <em>*</em>
                      <input
                        name="location"
                        placeholder="e.g. Patna, Bihar, India"
                        required
                        maxLength={200}
                      />
                    </label>
                    <label>
                      Email Address <em>*</em>
                      <input
                        name="email"
                        type="email"
                        placeholder="name@example.com"
                        required
                        maxLength={254}
                        autoComplete="email"
                      />
                    </label>
                    <label>
                      Phone Number <em>*</em>
                      <input
                        name="phone"
                        type="tel"
                        placeholder="+91 98765 43210"
                        required
                        minLength={7}
                        maxLength={30}
                        autoComplete="tel"
                      />
                    </label>
                  </div>
                </Section>
                <Section
                  number={2}
                  title="Partnership Details"
                  description="Help us understand how you would like to collaborate."
                >
                  <div className="pa-details-grid">
                    <Choices
                      name="focus"
                      label="Primary Area of Collaboration"
                      values={collaborationAreas}
                      icons={areaIcons}
                    />
                    <Choices
                      name="model"
                      label="Preferred Partnership Model"
                      values={partnershipModels}
                      icons={modelIcons}
                    />
                  </div>
                </Section>
                <Section
                  number={3}
                  title="Proposal & Additional Information"
                  description="Share your proposal and upload relevant documents."
                >
                  <div className="pa-proposal-grid">
                    <label>
                      Proposal / Message <em>*</em>
                      <div className="pa-message">
                        <textarea
                          name="message"
                          required
                          maxLength={1000}
                          rows={4}
                          value={message}
                          onChange={(event) => setMessage(event.target.value)}
                          placeholder="Describe your organization, proposed collaboration, target beneficiaries, expected impact and any additional information…"
                        />
                        <span>{message.length}/1000</span>
                      </div>
                    </label>
                    <div className="pa-upload-field">
                      <label htmlFor="pa-documents">
                        Upload Supporting Documents <small>(Optional)</small>
                      </label>
                      <label
                        className={`pa-upload ${dragging ? "is-dragging" : ""}`}
                        onDragOver={(event) => {
                          event.preventDefault();
                          setDragging(true);
                        }}
                        onDragLeave={() => setDragging(false)}
                        onDrop={(event) => {
                          event.preventDefault();
                          setDragging(false);
                          if (!busy)
                            addFiles(Array.from(event.dataTransfer.files));
                        }}
                      >
                        <input
                          id="pa-documents"
                          ref={fileInput}
                          type="file"
                          multiple
                          accept=".pdf,.doc,.jpg,.jpeg,.png"
                          aria-describedby="pa-file-help"
                          onChange={(event) => {
                            addFiles(Array.from(event.target.files || []));
                            event.target.value = "";
                          }}
                        />
                        <UploadCloud size={30} aria-hidden="true" />
                        <span>
                          <strong>Click to upload</strong> or drag and drop
                        </span>
                        <small id="pa-file-help">
                          PDF, DOC, JPG, PNG · Up to 3 files, 10 MB total
                        </small>
                      </label>
                      {fileError && (
                        <p className="pa-error" role="alert">
                          {fileError}
                        </p>
                      )}
                      {files.length > 0 && (
                        <ul className="pa-file-list">
                          {files.map((file, index) => (
                            <li key={`${file.name}-${index}`}>
                              <FileText size={15} aria-hidden="true" />
                              <span>{file.name}</span>
                              <button
                                type="button"
                                aria-label={`Remove ${file.name}`}
                                onClick={() => {
                                  setFiles(files.filter((_, i) => i !== index));
                                  setFileError("");
                                }}
                              >
                                <X size={15} />
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                  <label className="pa-consent">
                    <input
                      type="checkbox"
                      name="consent"
                      value="yes"
                      required
                    />
                    <span>
                      I confirm that the information provided is accurate and I
                      agree to the NGO’s{" "}
                      <a href="/privacy/" target="_blank" rel="noreferrer">
                        privacy policy
                      </a>{" "}
                      and{" "}
                      <a href="/terms/" target="_blank" rel="noreferrer">
                        terms
                      </a>
                      .
                    </span>
                  </label>
                  <div className="honeypot" aria-hidden="true">
                    <label>
                      Leave empty
                      <input name="website" tabIndex={-1} autoComplete="off" />
                    </label>
                  </div>
                  {error && (
                    <p className="pa-error" role="alert">
                      {error}
                    </p>
                  )}
                  <div className="pa-form-actions">
                    <button type="reset">
                      <RotateCcw size={15} aria-hidden="true" />
                      Reset Form
                    </button>
                    <button type="submit">
                      <Send size={18} aria-hidden="true" />
                      {busy ? "Submitting…" : "Submit Partner Application"}
                    </button>
                  </div>
                </Section>
              </fieldset>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
