import React from 'react';

function Footer() {
  return (
    <footer className="bg-light text-center text-muted py-3 mt-auto border-top">
      <div className="container">
        <p className="mb-0">&copy; {new Date().getFullYear()} Smart Notification System. All rights reserved.</p>
      </div>
    </footer>
  );
}

export default Footer;
