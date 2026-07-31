import React from 'react'

function Footer() {
    const currentYear = new Date().getFullYear();
    return (
      <footer>
        
        <p>© {currentYear} IMS. All rights reserved.</p>
        <div className="footer-links">
          <a href="#privacy">Privacy</a>
          <a href="#terms">Terms</a>
          <a href="#support">Support</a>
        </div>
      </footer>
    );
}

export default Footer
