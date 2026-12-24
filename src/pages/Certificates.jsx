import { useState } from "react";
import {
  AlertCircle,
  Award,
  Download,
  Loader2,
  Search,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useUserTable } from "../hooks/useUserTable";
import PageHeader from "../components/PageHeader";
import { formatDate } from "../lib/format";

function Certificates() {
  const { profile } = useAuth();
  const { rows, loading, error } = useUserTable("certificates");
  const [search, setSearch] = useState("");

  const query = search.trim().toLowerCase();
  const filtered = rows.filter((c) =>
    (c.title || "").toLowerCase().includes(query)
  );

  const downloadCertificate = (certificate) => {
    const date = formatDate(
      certificate.issued_on,
      { day: "numeric", month: "long", year: "numeric" },
      "—"
    );

    const content = `
EDULEARN LMS
CERTIFICATE OF COMPLETION

This certificate is proudly presented to

${profile?.full_name || "Student"}

For successfully completing:
${certificate.title}

Instructor: ${certificate.instructor || "EduLearn"}
Date: ${date}
Certificate ID: ${certificate.certificate_id || "EDU"}

Congratulations!
`;

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `${certificate.title.replace(/\s+/g, "-")}-Certificate.txt`;
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="content">
      <PageHeader
        eyebrow="Achievements"
        title="Certificates"
        description="Proof of the courses you've completed from start to finish."
      />

      <div className="toolbar">
        <div className="search-field">
          <Search size={18} aria-hidden="true" />
          <input
            type="search"
            placeholder="Search certificates"
            aria-label="Search certificates"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <p className="toolbar-count">
          {rows.length === 0
            ? "No certificates yet"
            : `Showing ${filtered.length} of ${rows.length}`}
        </p>
      </div>

      {error && (
        <p className="page-error" role="alert">
          <AlertCircle size={16} aria-hidden="true" /> {error}
        </p>
      )}

      {loading ? (
        <div className="center-loading">
          <Loader2 className="spin" size={30} aria-hidden="true" />
          <p>Loading certificates…</p>
        </div>
      ) : rows.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon" aria-hidden="true">
            <Award size={24} />
          </span>
          <h3>No certificates yet</h3>
          <p>
            Finish a course to 100% and a certificate will appear here
            automatically.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon" aria-hidden="true">
            <Search size={24} />
          </span>
          <h3>No matches for “{search.trim()}”</h3>
          <p>Try a different course title.</p>
        </div>
      ) : (
        <div className="cert-grid">
          {filtered.map((certificate) => (
            <article className="cert-card" key={certificate.id}>
              <span className="cert-seal" aria-hidden="true">
                <Award size={28} />
              </span>

              <p className="cert-eyebrow">Certificate of completion</p>
              <h3>{certificate.title}</h3>
              <p className="cert-instructor">
                {certificate.instructor || "EduLearn"}
              </p>

              <dl className="cert-meta">
                <div>
                  <dt>Issued</dt>
                  <dd>
                    {formatDate(certificate.issued_on, {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </dd>
                </div>
                <div>
                  <dt>Credential</dt>
                  <dd>{certificate.certificate_id || "—"}</dd>
                </div>
              </dl>

              <button
                type="button"
                className="btn-outline btn-block"
                onClick={() => downloadCertificate(certificate)}
              >
                <Download size={16} aria-hidden="true" /> Download certificate
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default Certificates;
