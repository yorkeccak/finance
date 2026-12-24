"use client";

import SocialLinks from "./social-links";

const BottomBar = () => {
  return (
    <>
      {/* Bottom Right - Social Links & Disclaimer - Always visible on desktop, hidden on mobile */}
      <div
        className="fixed bottom-3 sm:bottom-6 right-3 sm:right-6 z-30 transition-opacity duration-300 hidden sm:flex flex-col items-end gap-3"
      >
        {/* Social Links */}
        <SocialLinks />

        {/* Financial Disclaimer */}
        <p className="text-[10px] sm:text-xs text-muted-foreground">
          Not financial advice.
        </p>
      </div>
    </>
  );
};

export default BottomBar;