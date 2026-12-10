import { LuChartPie, LuTarget, LuUsers, LuShieldCheck } from "react-icons/lu";

const FEATURES = [
  { icon: LuChartPie, title: "Budgets that keep you honest", text: "Track every category against a limit." },
  { icon: LuTarget, title: "Goals with a plan", text: "See exactly what to save each month." },
  { icon: LuUsers, title: "Split bills effortlessly", text: "Settle up with friends and groups." },
];

// Decorative mini dashboard – pure CSS, no images, so it costs nothing to load.
const PreviewCard = () => (
  <div
    className="relative w-full max-w-sm mx-auto rounded-3xl p-5 text-left border border-white/15 bg-white/8 shadow-2xl shadow-black/30 animate-fade-up"
    style={{ backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)" }}
    aria-hidden="true"
  >
    <div className="flex items-center justify-between">
      <div>
        <p className="text-xs text-purple-100/80">Net balance</p>
        <p className="text-3xl font-extrabold text-white tracking-tight mt-0.5">₹69,971</p>
      </div>
      <span className="text-xs font-semibold text-emerald-200 bg-emerald-400/15 border border-emerald-300/20 rounded-full px-2.5 py-1">+12.4%</span>
    </div>

    <div className="mt-5 flex items-end gap-1.5 h-20">
      {[38, 55, 42, 70, 52, 84, 62, 92].map((h, i) => (
        <div
          key={i}
          className="flex-1 rounded-t-md bg-linear-to-t from-purple-300/30 to-teal-200/80"
          style={{ height: `${h}%`, opacity: 0.55 + i * 0.06 }}
        />
      ))}
    </div>

    <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
      <div className="rounded-2xl bg-white/8 border border-white/10 p-3">
        <p className="text-purple-100/70">Income</p>
        <p className="mt-0.5 text-sm font-bold text-emerald-200">₹1,07,200</p>
      </div>
      <div className="rounded-2xl bg-white/8 border border-white/10 p-3">
        <p className="text-purple-100/70">Spent</p>
        <p className="mt-0.5 text-sm font-bold text-rose-200">₹37,229</p>
      </div>
    </div>
  </div>
);

const AuthBranding = () => (
  <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden isolate flex-col justify-between p-12 xl:p-16 text-white bg-linear-to-br from-purple-900 via-purple-800 to-purple-950">
    {/* soft colour glows */}
    <div className="absolute inset-0 -z-10 pointer-events-none" aria-hidden="true">
      <div className="absolute -top-24 -right-24 w-[26rem] h-[26rem] rounded-full bg-purple-500/40 blur-3xl animate-blob" />
      <div className="absolute -bottom-28 -left-20 w-[24rem] h-[24rem] rounded-full bg-teal-400/20 blur-3xl animate-blob [animation-delay:-6s]" />
      <div
        className="absolute inset-0 opacity-[0.12]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
          maskImage: "radial-gradient(70% 70% at 30% 30%, #000, transparent 75%)",
          WebkitMaskImage: "radial-gradient(70% 70% at 30% 30%, #000, transparent 75%)",
        }}
      />
    </div>

    <div className="flex items-center gap-3">
      <img src="/favicon.svg" alt="" width="40" height="40" className="h-10 w-10 rounded-xl" />
      <span className="text-2xl font-extrabold tracking-tight">MoneyMint</span>
    </div>

    <div className="space-y-8">
      <div className="max-w-md">
        <h1 className="text-4xl xl:text-5xl font-extrabold tracking-tight leading-[1.1]">
          Your money, <span className="text-gradient">beautifully</span> in order.
        </h1>
        <p className="mt-4 text-lg text-purple-100/85 leading-relaxed">
          Take control of your finances with an intuitive, powerful expense tracker.
        </p>
      </div>

      <div className="hidden [@media(min-height:760px)]:block"><PreviewCard /></div>

      <ul className="hidden [@media(min-height:1000px)]:grid gap-4 max-w-md">
        {FEATURES.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex items-start gap-3.5">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 border border-white/15 text-lg text-purple-100">
              <Icon />
            </span>
            <span>
              <span className="block text-sm font-semibold">{title}</span>
              <span className="block text-sm text-purple-100/70">{text}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>

    <p className="flex items-center gap-2 text-sm text-purple-100/70">
      <LuShieldCheck className="text-base" /> Your data stays private and secure.
    </p>
  </div>
);

export default AuthBranding;
