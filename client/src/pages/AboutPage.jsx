// About page with project information and features
const AboutPage = () => {
  return (
    <div className="about-page">
      {/* Hero section */}
      <section className="about-hero">
        <div className="about-hero__icon">🎬</div>
        <h1>About Multiplex Movie Booking App</h1>
        <p className="about-tagline">A lightweight ticketing experience focused on speed, clarity, and seat precision.</p>
      </section>

      <div className="about-content">
        {/* Why section */}
        <section className="about-section about-why">
          <div className="about-section__icon">✨</div>
          <h2>Why it exists</h2>
          <p>Movie Booker was created as a practical exploration of building a full‑stack booking workflow: authentication, showtime aggregation, pricing tiers, and real‑time seat locking. The goal was to keep interactions fast while maintaining clarity around availability and pricing.</p>
        </section>

        {/* Features section */}
        <section className="about-section about-features">
          <div className="about-section__icon">🎯</div>
          <h2>Features</h2>
          <div className="feature-grid">
            <div className="feature-item">
              <span className="feature-emoji">🎫</span>
              <span>Seat selection with standard & premium tiers</span>
            </div>
            <div className="feature-item">
              <span className="feature-emoji">🎭</span>
              <span>Multi‑theatre showtime surfacing</span>
            </div>
            <div className="feature-item">
              <span className="feature-emoji">👤</span>
              <span>Profile preferences for genres & languages</span>
            </div>
            <div className="feature-item">
              <span className="feature-emoji">⚡</span>
              <span>Optimistic booking updates</span>
            </div>
            <div className="feature-item">
              <span className="feature-emoji">📱</span>
              <span>Mobile‑friendly layout</span>
            </div>
            <div className="feature-item">
              <span className="feature-emoji">♿</span>
              <span>Accessible controls</span>
            </div>
          </div>
        </section>

        {/* Tech stack section */}
        <section className="about-section about-tech">
          <div className="about-section__icon">⚙️</div>
          <h2>Tech Stack</h2>
          <div className="tech-grid">
            <div className="tech-item">
              <span className="tech-symbol">⚛️</span>
              <div>
                <strong>React</strong>
                <span>Frontend UI</span>
              </div>
            </div>
            <div className="tech-item">
              <span className="tech-symbol">⚡</span>
              <div>
                <strong>Vite</strong>
                <span>Build tool</span>
              </div>
            </div>
            <div className="tech-item">
              <span className="tech-symbol">🚂</span>
              <div>
                <strong>Express</strong>
                <span>API server</span>
              </div>
            </div>
            <div className="tech-item">
              <span className="tech-symbol">🍃</span>
              <div>
                <strong>MongoDB</strong>
                <span>Database</span>
              </div>
            </div>
            <div className="tech-item">
              <span className="tech-symbol">🔐</span>
              <div>
                <strong>JWT</strong>
                <span>Authentication</span>
              </div>
            </div>
          </div>
        </section>

        {/* Creators section */}
        <section className="about-section about-creators">
          <div className="about-section__icon">👥</div>
          <h2>Creators</h2>
          <div className="creators-list">
            <p>Built as a learning project to demonstrate MERN stack capabilities.</p>
          </div>
        </section>
      </div>
    </div>
  );
};

export default AboutPage;
