const Footer = () => {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white/60 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))] backdrop-blur-sm">
      <p className="text-center text-xs text-slate-400 tracking-wide select-none px-4">
        &copy; {new Date().getFullYear()} Abhinav Raj &mdash; All rights reserved.
      </p>
    </footer>
  );
};

export default Footer;
