const Footer = () => {
  const toggleFaq = (e) => {
    e.currentTarget.parentElement.classList.toggle('active');
  };

  return (
    <footer>
        <div className="footer-container">
            <div className="footer-about">
                <h2 className="brand">CampusConnect</h2>
                <p style={{ color: 'var(--text-muted)', lineHeight: '1.6' }}>
                    The ultimate platform for campus life. Stay updated with the latest events and build your network.
                </p>
                <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem' }}>
                    <button className="btn-icon">FB</button>
                    <button className="btn-icon">TW</button>
                    <button className="btn-icon">IG</button>
                </div>
            </div>

            <div className="faq-section">
                <h3>Frequently Asked Questions</h3>
                <div className="faq-item">
                    <div className="faq-question" onClick={toggleFaq}>
                        How do I register for an event? <span>+</span>
                    </div>
                    <div className="faq-answer">
                        Simply click the "Secure Your Spot" button on any event card and fill in your academic details.
                    </div>
                </div>
                <div className="faq-item">
                    <div className="faq-question" onClick={toggleFaq}>
                        Where can I find my tickets? <span>+</span>
                    </div>
                    <div className="faq-answer">
                        All your registered event tickets are available in the "My Dashboard" section after you log in with your email.
                    </div>
                </div>
                <div className="faq-item">
                    <div className="faq-question" onClick={toggleFaq}>
                        How does the QR verification work? <span>+</span>
                    </div>
                    <div className="faq-answer">
                        Organizers will scan your QR code at the event venue to mark your attendance automatically.
                    </div>
                </div>
            </div>

            <div className="footer-links">
                <h3>Quick Links</h3>
                <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                    <li><a href="#" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>About Us</a></li>
                    <li><a href="#" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Terms of Service</a></li>
                    <li><a href="#" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Privacy Policy</a></li>
                    <li><a href="#" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Support</a></li>
                </ul>
            </div>
        </div>
        <div style={{ textAlign: 'center', marginTop: '4rem', paddingTop: '2rem', borderTop: '1px solid var(--border)', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            &copy; {new Date().getFullYear()} CampusConnect. All rights reserved.
        </div>
    </footer>
  );
};

export default Footer;
