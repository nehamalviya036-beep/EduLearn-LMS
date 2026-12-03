

import { useState } from "react";
import {
  Award,
  Download,
  Calendar,
  CheckCircle,
  Search
} from "lucide-react";

function Certificates() {
  const [search, setSearch] = useState("");

  const certificates = [
    {
      id: 1,
      title: "HTML and CSS Fundamentals",
      instructor: "John Smith",
      date: "15 October 2026",
      certificateId: "EDU-2026-001"
    },
    {
      id: 2,
      title: "Python Programming",
      instructor: "Sarah Johnson",
      date: "20 October 2026",
      certificateId: "EDU-2026-002"
    },
    {
      id: 3,
      title: "JavaScript Development",
      instructor: "David Miller",
      date: "10 November 2026",
      certificateId: "EDU-2026-003"
    }
  ];

  const filteredCertificates = certificates.filter((certificate) =>
    certificate.title.toLowerCase().includes(search.toLowerCase())
  );

  const downloadCertificate = (certificate) => {
    const content = `
EDULEARN LMS
CERTIFICATE OF COMPLETION

This certificate is proudly presented to

Neha Malviya

For successfully completing:
${certificate.title}

Instructor: ${certificate.instructor}
Date: ${certificate.date}
Certificate ID: ${certificate.certificateId}

Congratulations!
`;

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `${certificate.title}-Certificate.txt`;
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="content">
      <div className="welcome">
        <div>
          <h1>My Certificates 🏆</h1>
          <p>Celebrate your learning achievements.</p>
        </div>
        <Award size={65} />
      </div>

      <div className="stats">
        <div className="stat-card">
          <Award size={30} />
          <h2>{certificates.length}</h2>
          <p>Earned Certificates</p>
        </div>

        <div className="stat-card">
          <CheckCircle size={30} />
          <h2>100%</h2>
          <p>Verified Courses</p>
        </div>
      </div>

      <h2 className="heading">Your Achievements</h2>

      <div className="certificate-search">
        <Search size={20} />
        <input
          type="text"
          placeholder="Search certificates..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="certificate-grid">
        {filteredCertificates.map((certificate) => (
          <div className="certificate-card" key={certificate.id}>
            <div className="certificate-icon">
              <Award size={45} />
            </div>

            <span className="verified">
              <CheckCircle size={15} /> Completed
            </span>

            <h3>{certificate.title}</h3>

            <p>Instructor: {certificate.instructor}</p>

            <p>
              <Calendar size={15} /> {certificate.date}
            </p>

            <small>ID: {certificate.certificateId}</small>

            <button
              className="course-btn"
              onClick={() => downloadCertificate(certificate)}
            >
              <Download size={17} />
              Download Certificate
            </button>
          </div>
        ))}

        {filteredCertificates.length === 0 && (
          <p>No certificates found.</p>
        )}
      </div>
    </div>
  );
}

export default Certificates;


