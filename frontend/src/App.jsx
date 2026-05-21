import { useEffect, useMemo, useState } from "react";
import { ShieldCheck, Wallet, LogOut, BadgeCheck, ArrowDownToLine, ArrowUpFromLine } from "lucide-react";
import { api, setAuthToken } from "./api";

const initialAuth = { name: "", email: "", phone: "", password: "" };
const initialKyc = { fullName: "", aadhaarNumber: "" };

function App() {
  const [mode, setMode] = useState("login");
  const [authForm, setAuthForm] = useState(initialAuth);
  const [otpForm, setOtpForm] = useState({ phone: "", otp: "" });
  const [kycForm, setKycForm] = useState(initialKyc);
  const [amount, setAmount] = useState("");
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [user, setUser] = useState(null);
  const [wallet, setWallet] = useState({ balance: 0, transactions: [] });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const authed = Boolean(token && user);

  const pageTitle = useMemo(() => {
    if (mode === "register") return "Create account";
    if (mode === "otp") return "OTP login";
    return "Login";
  }, [mode]);

  useEffect(() => {
    setAuthToken(token);
    if (token) {
      loadProfile();
      loadWallet();
    }
  }, [token]);

  const saveSession = (data) => {
    localStorage.setItem("token", data.token);
    setToken(data.token);
    setUser(data.user);
    setAuthToken(data.token);
  };

  const loadProfile = async () => {
    try {
      const { data } = await api.get("/users/me");
      setUser(data.user);
    } catch {
      logout();
    }
  };

  const loadWallet = async () => {
    const { data } = await api.get("/wallet");
    setWallet(data);
  };

  const submitAuth = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const endpoint = mode === "register" ? "/auth/register" : "/auth/login";
      const payload = mode === "register" ? authForm : { email: authForm.email, password: authForm.password };
      const { data } = await api.post(endpoint, payload);
      saveSession(data);
      setMessage(mode === "register" ? "Account created" : "Logged in");
    } catch (error) {
      setMessage(error.response?.data?.message || "Request failed");
    } finally {
      setLoading(false);
    }
  };

  const requestOtp = async () => {
    setLoading(true);
    setMessage("");

    try {
      const { data } = await api.post("/auth/otp/request", { phone: otpForm.phone });
      setOtpForm((prev) => ({ ...prev, otp: data.demoOtp }));
      setMessage(`Demo OTP: ${data.demoOtp}`);
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not generate OTP");
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const { data } = await api.post("/auth/otp/verify", otpForm);
      saveSession(data);
      setMessage("OTP verified");
    } catch (error) {
      setMessage(error.response?.data?.message || "OTP verification failed");
    } finally {
      setLoading(false);
    }
  };

  const submitKyc = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const { data } = await api.post("/kyc/verify", kycForm);
      setUser((prev) => ({ ...prev, kycStatus: data.kycStatus, aadhaarLast4: data.aadhaarLast4 }));
      setKycForm(initialKyc);
      setMessage(data.message);
    } catch (error) {
      setMessage(error.response?.data?.message || "KYC failed");
    } finally {
      setLoading(false);
    }
  };

  const walletAction = async (type) => {
    setLoading(true);
    setMessage("");

    try {
      await api.post(`/wallet/${type}`, { amount });
      setAmount("");
      await loadWallet();
      await loadProfile();
      setMessage(type === "add" ? "Amount added" : "Amount withdrawn");
    } catch (error) {
      setMessage(error.response?.data?.message || "Wallet update failed");
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setAuthToken("");
    setToken("");
    setUser(null);
    setWallet({ balance: 0, transactions: [] });
    setMessage("");
  };

  const inputClass = "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600";
  const buttonClass = "inline-flex items-center justify-center gap-2 rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60";
  const outlineButtonClass = "inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-60";

  if (!authed) {
    return (
      <main className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
        <section className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[1fr_420px] lg:items-center">
          <div className="py-8">
            <div className="mb-5 inline-flex h-11 w-11 items-center justify-center rounded-md bg-teal-700 text-white">
              <Wallet size={24} />
            </div>
            <h1 className="text-3xl font-semibold tracking-normal text-slate-950 sm:text-4xl">Wallet KYC System</h1>
            <p className="mt-3 max-w-xl text-base leading-7 text-slate-600">
              A simple MERN demo with JWT login, OTP login, mock KYC, wallet balance, and transaction history.
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex rounded-md bg-slate-100 p-1">
              {["login", "register", "otp"].map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    setMode(item);
                    setMessage("");
                  }}
                  className={`flex-1 rounded px-3 py-2 text-sm font-medium capitalize ${mode === item ? "bg-white text-teal-800 shadow-sm" : "text-slate-600"}`}
                >
                  {item}
                </button>
              ))}
            </div>

            <h2 className="mb-4 text-xl font-semibold text-slate-950">{pageTitle}</h2>

            {mode === "otp" ? (
              <form onSubmit={verifyOtp} className="space-y-3">
                <input className={inputClass} placeholder="Phone" value={otpForm.phone} onChange={(e) => setOtpForm({ ...otpForm, phone: e.target.value })} />
                <div className="flex gap-2">
                  <input className={inputClass} placeholder="OTP" value={otpForm.otp} onChange={(e) => setOtpForm({ ...otpForm, otp: e.target.value })} />
                  <button type="button" className={outlineButtonClass} onClick={requestOtp} disabled={loading || !otpForm.phone}>
                    Get OTP
                  </button>
                </div>
                <button className={buttonClass} disabled={loading}>
                  Verify OTP
                </button>
              </form>
            ) : (
              <form onSubmit={submitAuth} className="space-y-3">
                {mode === "register" && (
                  <>
                    <input className={inputClass} placeholder="Name" value={authForm.name} onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })} />
                    <input className={inputClass} placeholder="Phone" value={authForm.phone} onChange={(e) => setAuthForm({ ...authForm, phone: e.target.value })} />
                  </>
                )}
                <input className={inputClass} placeholder="Email" type="email" value={authForm.email} onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })} />
                <input className={inputClass} placeholder="Password" type="password" value={authForm.password} onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })} />
                <button className={buttonClass} disabled={loading}>
                  {mode === "register" ? "Create account" : "Login"}
                </button>
              </form>
            )}

            {message && <p className="mt-4 rounded-md bg-slate-100 px-3 py-2 text-sm text-slate-700">{message}</p>}
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
      <section className="mx-auto max-w-6xl">
        <header className="mb-6 flex flex-col gap-3 border-b border-slate-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-950">Dashboard</h1>
            <p className="text-sm text-slate-600">{user?.name} · {user?.email}</p>
          </div>
          <button className={outlineButtonClass} onClick={logout}>
            <LogOut size={16} />
            Logout
          </button>
        </header>

        <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
          <div className="space-y-4">
            <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-sm text-slate-500">Wallet balance</p>
                  <p className="mt-1 text-4xl font-semibold text-slate-950">₹{Number(wallet.balance || 0).toFixed(2)}</p>
                </div>
                <span className={`inline-flex w-fit items-center gap-2 rounded-md px-3 py-2 text-sm font-medium ${user?.kycStatus === "verified" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                  <BadgeCheck size={16} />
                  {user?.kycStatus}
                </span>
              </div>

              <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                <input className={inputClass} placeholder="Amount" type="number" min="1" value={amount} onChange={(e) => setAmount(e.target.value)} />
                <button className={buttonClass} onClick={() => walletAction("add")} disabled={loading || !amount}>
                  <ArrowDownToLine size={16} />
                  Add
                </button>
                <button className={outlineButtonClass} onClick={() => walletAction("withdraw")} disabled={loading || !amount}>
                  <ArrowUpFromLine size={16} />
                  Withdraw
                </button>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="mb-4 text-lg font-semibold text-slate-950">Transactions</h2>
              <div className="space-y-2">
                {wallet.transactions.length === 0 && <p className="text-sm text-slate-500">No transactions yet</p>}
                {wallet.transactions.map((transaction) => (
                  <div key={transaction._id} className="flex items-center justify-between rounded-md border border-slate-200 px-3 py-3">
                    <div>
                      <p className="text-sm font-medium text-slate-900">{transaction.description}</p>
                      <p className="text-xs text-slate-500">{new Date(transaction.createdAt).toLocaleString()}</p>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-semibold ${transaction.type === "credit" ? "text-emerald-700" : "text-rose-700"}`}>
                        {transaction.type === "credit" ? "+" : "-"}₹{transaction.amount}
                      </p>
                      <p className="text-xs text-slate-500">₹{transaction.balanceAfter}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <aside className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <ShieldCheck className="text-teal-700" size={22} />
              <h2 className="text-lg font-semibold text-slate-950">Mock KYC</h2>
            </div>
            <form onSubmit={submitKyc} className="space-y-3">
              <input className={inputClass} placeholder="Full name" value={kycForm.fullName} onChange={(e) => setKycForm({ ...kycForm, fullName: e.target.value })} />
              <input className={inputClass} placeholder="Aadhaar number" maxLength="14" value={kycForm.aadhaarNumber} onChange={(e) => setKycForm({ ...kycForm, aadhaarNumber: e.target.value })} />
              <button className={buttonClass} disabled={loading}>
                Verify KYC
              </button>
            </form>
            <p className="mt-4 text-sm text-slate-600">Status: {user?.kycStatus}</p>
            {user?.aadhaarLast4 && <p className="mt-1 text-sm text-slate-600">Aadhaar ending: {user.aadhaarLast4}</p>}
            {message && <p className="mt-4 rounded-md bg-slate-100 px-3 py-2 text-sm text-slate-700">{message}</p>}
          </aside>
        </div>
      </section>
    </main>
  );
}

export default App;
