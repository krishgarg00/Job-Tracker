export default function Template3({ resume }) {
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
      <header className="resume-header">
        <div className="resume-name">{fullName || "Your Name"}</div>
        <div className="resume-role">{firstRole}</div>
        <div className="resume-contact">
          {email || phones.length ? (
            <>
              {email && <div>{email}</div>}
              {phones.length > 0 && <div>{phones.join(" | ")}</div>}
            </>
          ) : (
            <>
              your@email.com
              <br />
              +91 XXXXX XXXXX
            </>
          )}
        </div>
        {linkedin && <div className="resume-contact">{linkedin}</div>}
      </header>

      <div className="resume-body">
        <section className="resume-section">
          <div className="section-heading">
            <div className="section-number">01</div>
            <h2 className="section-title">Experience</h2>
          </div>
          <div className="section-content">
            {experience.length === 0 ? (
              <span className="item-muted">
                Experience information not added.
              </span>
            ) : (
              experience.map((item, idx) => (
                <div key={idx} className="item">
                  <div className="item-title">{item.jobRole}</div>
                  <div>{item.company}</div>
                  <div className="item-muted">{item.duration}</div>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="resume-section">
          <div className="section-heading">
            <div className="section-number">02</div>
            <h2 className="section-title">Education</h2>
          </div>
          <div className="section-content">
            {education.length === 0 ? (
              <span className="item-muted">
                Education information not added.
              </span>
            ) : (
              education.map((item, idx) => (
                <div key={idx} className="item">
                  <div className="item-title">{item.degree}</div>
                  <div>{item.college}</div>
                  <div className="item-muted">{item.graduationYear}</div>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="resume-section">
          <div className="section-heading">
            <div className="section-number">03</div>
            <h2 className="section-title">Skills</h2>
          </div>
          <div className="section-content">
            <div className="skills-box">
              {skills.length === 0 ? (
                <span className="item-muted">Skills not added.</span>
              ) : (
                skills.map((skill, idx) => (
                  <span key={idx} className="skill-entry">
                    {skill}
                  </span>
                ))
              )}
            </div>
          </div>
        </section>

        <section className="resume-section">
          <div className="section-heading">
            <div className="section-number">04</div>
            <h2 className="section-title">Projects</h2>
          </div>
          <div className="section-content">
            {projects.length === 0 ? (
              <span className="item-muted">Projects not added.</span>
            ) : (
              projects.map((project, idx) => {
                const name = project.name || "Project";
                const details = project.details || project.description || "";
                return (
                  <div key={idx} className="item">
                    <div className="item-title">{name}</div>
                    {details && <div className="item-text">{details}</div>}
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
