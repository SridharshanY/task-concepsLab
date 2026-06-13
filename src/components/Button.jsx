const Button = ({text}) => {
  return (
    <>
      <button className="group relative overflow-hidden rounded-2xl border border-white/20 bg-gradient-to-r from-violet-600 via-fuchsia-500 to-pink-500 px-8 py-4 font-black uppercase tracking-[0.25em] text-white shadow-[0_0_30px_rgba(168,85,247,0.8)] transition-all duration-500 hover:scale-110 hover:-translate-y-1 hover:rotate-1 hover:shadow-[0_0_80px_rgba(236,72,153,1)] active:scale-95">
        <div className="absolute inset-0 bg-[linear-gradient(110deg,transparent,rgba(255,255,255,0.4),transparent)] -translate-x-full skew-x-12 transition-transform duration-1000 group-hover:translate-x-[250%]" />
        <div className="absolute -left-10 top-1/2 h-20 w-20 -translate-y-1/2 rounded-full bg-cyan-400/40 blur-3xl" />
        <div className="absolute -right-10 top-1/2 h-20 w-20 -translate-y-1/2 rounded-full bg-pink-400/40 blur-3xl" />
        <div className="absolute inset-[1px] rounded-2xl bg-black/10 backdrop-blur-md" />
        <span className="relative flex items-center gap-3">
          <span className="transition-transform duration-300 group-hover:rotate-12">
            ⚡
          </span>
          <span className="bg-gradient-to-r from-white via-cyan-100 to-pink-100 bg-clip-text text-transparent">
            {text}
          </span>
          <span className="transition-transform duration-300 group-hover:-rotate-12">
            ✨
          </span>
        </span>
      </button>
    </>
  );
};

export default Button;
