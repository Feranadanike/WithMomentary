import React from 'react';
import './AppBackground.css';

/**
 * Themed atmospheric background: linear gradient base + radial glow blobs.
 * Colour theme and light/dark mode set via CSS variables from ThemeContext (no sparkles).
 */
const AppBackground: React.FC = () => {
  return (
    <div className="app-background" aria-hidden="true">
      <div className="app-background__base" />
      <div className="app-background__glows" />
    </div>
  );
};

export default AppBackground;
