export default function Template1({ resume }) {
  const {
    fullName,
    email,
    phones = [],
    linkedin,
    education = [],
    experience = [],
    skills = [],
    projects = [],
  } = resume;

  const contactItems = [];
  if (email) contactItems.push(email);
  phones.forEach((phone) => contactItems.push(phone));

  return (
    <div className="resume-paper shadow-sm">
      <div className="resume-header">
        <div className="resume-name">{fullName || "Your Name"}</div>
        <div className="resume-contact">
          {contactItems.length ? contactItems.join(" | ") : "+91 XXXXX XXXXX"}
        </div>
        {linkedin && <div className="resume-linkedin">{linkedin}</div>}
      </div>

      <section className="resume-section">
        <div className="resume-section-title">Education</div>
        {education.length === 0 ? (
          <div>Education information not added.</div>
        ) : (
          education.map((item, idx) => (
            <div key={idx} className="resume-entry">
              <div className="resume-subtitle">{item.degree}</div>
              <div className="resume-main">{item.college}</div>
              <div className="resume-muted">{item.graduationYear}</div>
            </div>
          ))
        )}
      </section>

      <section className="resume-section">
        <div className="resume-section-title">Experience</div>
        {experience.length === 0 ? (
          <div>Experience information not added.</div>
        ) : (
          experience.map((item, idx) => (
            <div key={idx} className="resume-entry">
              <div className="resume-subtitle">{item.jobRole}</div>
              <div className="resume-main">{item.company}</div>
              <div className="resume-muted">{item.duration}</div>
            </div>
          ))
        )}
      </section>

      <section className="resume-section">
        <div className="resume-section-title">Skills</div>
        <div className="skills-list">
          {skills.length === 0 ? (
            <span className="resume-muted">Skills not added.</span>
          ) : (
            skills.map((skill, idx) => (
              <span key={idx} className="skill-entry">
                {skill}
              </span>
            ))
          )}
        </div>
      </section>

      <section className="resume-section">
        <div className="resume-section-title">Projects</div>
        <div className="resume-content">
          {projects.length === 0 ? (
            <span className="resume-muted">Projects not added.</span>
          ) : (
            projects.map((project, idx) => {
              const name = project.name || "Project";
              const details = project.details || project.description || "";
              return (
                <div key={idx} className="resume-entry">
                  <div className="resume-subtitle">{name}</div>
                  {details && (
                    <div
                      className="resume-content"
                      style={{ whiteSpace: "pre-line" }}
                    >
                      {details}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
