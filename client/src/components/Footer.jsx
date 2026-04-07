const Footer = () => {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white/60 py-4 backdrop-blur-sm">
      <p className="text-center text-xs text-slate-400 tracking-wide select-none">
        &copy; {new Date().getFullYear()} Abhinav Raj. All rights reserved.
      </p>
    </footer>
  );
};

export default Footer;
