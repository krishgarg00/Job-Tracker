export default function Template4({ resume }) {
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

  const firstRole = experience[0]?.jobRole || "Job Role";

  return (
    <div className="resume-paper">
      <aside className="resume-sidebar">
        <div className="sidebar-name">{fullName || "Your Name"}</div>
        <div className="sidebar-role">{firstRole}</div>

        <section className="sidebar-section">
          <div className="sidebar-title">Contact</div>
          <div className="sidebar-contact">
            {email || phones.length ? (
              <>
                {email && <div>{email}</div>}
                {phones.map((phone, idx) => (
                  <div key={idx}>{phone}</div>
                ))}
              </>
            ) : (
              <>
                your@email.com
                <br />
                +91 XXXXX XXXXX
              </>
            )}
          </div>
          {linkedin && <div className="sidebar-contact mt-2">{linkedin}</div>}
        </section>

        <section className="sidebar-section">
          <div className="sidebar-title">Skills</div>
          <div className="sidebar-skills">
            {skills.length === 0 ? (
              <span className="sidebar-contact">Skills not added.</span>
            ) : (
              skills.map((skill, idx) => (
                <span key={idx} className="skill-entry">
                  {skill}
                </span>
              ))
            )}
          </div>
        </section>
      </aside>

      <div className="resume-content">
        <section className="content-section">
          <div className="content-title">Experience</div>
          {experience.length === 0 ? (
            <span className="content-muted">
              Experience information not added.
            </span>
          ) : (
            experience.map((item, idx) => (
              <div key={idx} className="resume-entry">
                <div className="content-subtitle">{item.jobRole}</div>
                <div>{item.company}</div>
                <div className="content-muted">{item.duration}</div>
              </div>
            ))
          )}
        </section>

        <section className="content-section">
          <div className="content-title">Education</div>
          {education.length === 0 ? (
            <span className="content-muted">
              Education information not added.
            </span>
          ) : (
            education.map((item, idx) => (
              <div key={idx} className="resume-entry">
                <div className="content-subtitle">{item.degree}</div>
                <div>{item.college}</div>
                <div className="content-muted">{item.graduationYear}</div>
              </div>
            ))
          )}
        </section>

        <section className="content-section">
          <div className="content-title">Projects</div>
          {projects.length === 0 ? (
            <span className="content-muted">Projects will appear here.</span>
          ) : (
            projects.map((project, idx) => {
              const name = project.name || "Project";
              const details = project.details || project.description || "";
              return (
                <div key={idx} className="resume-entry">
                  <div className="content-subtitle">{name}</div>
                  {details && <div className="project-text">{details}</div>}
                </div>
              );
            })
          )}
        </section>
      </div>
    </div>
  );
}
