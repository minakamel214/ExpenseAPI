import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ApiError } from '../lib/api';
import { useAuth } from '../lib/auth';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname ?? '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await login(email.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'حصل خطأ، حاول تاني');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <section className="auth-aside" aria-hidden="true">
        <div className="brand brand--light">
          <svg className="brand__mark" viewBox="0 0 48 48">
            <path d="M24 7v33M10 16h28M10 16l-6 12h12L10 16zm28 0l-6 12h12l-6-12zM14 42h20" />
            <circle cx="24" cy="7" r="2.5" fill="currentColor" stroke="none" />
          </svg>
          <div>
            <div className="brand__name">مِيزان</div>
            <div className="brand__sub">دفتر المصاريف</div>
          </div>
        </div>
        <div className="auth-aside__copy">
          <p className="auth-aside__kicker">كل مصروف له مكان</p>
          <h2>اعرف فلوسك روحت فين، شهر ب شهر</h2>
          <p>سجّل مصروفاتك في ثواني، رتّبها في تصنيفاتك، واقرأ تقاريرك بوضوح من غير تعقيد.</p>
        </div>
        <div className="auth-aside__foot mono">مِيزان • إصدار ١.٠</div>
      </section>

      <section className="auth-main">
        <div className="auth-card">
          <div className="auth-card__head">
            <span className="eyebrow">أهلًا بعودتك</span>
            <h1>تسجيل الدخول</h1>
            <p>ادخل إيميلك وباسوردك علشان تكمل دفترك.</p>
          </div>

          <form className="form" onSubmit={submit} noValidate>
            <label className="field">
              <span className="field__label">الإيميل</span>
              <input className="input" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" required />
            </label>
            <label className="field">
              <span className="field__label">الباسورد</span>
              <input className="input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required />
            </label>
            {error && <p className="form__error" role="alert">{error}</p>}
            <button type="submit" className="btn btn--primary btn--full" disabled={busy}>
              {busy ? 'جاري الدخول…' : 'دخول'}
            </button>
          </form>

          <p className="auth-card__switch">
            لسه ما عندكش حساب؟ <Link to="/register">اعمل حساب جديد</Link>
          </p>
        </div>
      </section>
    </div>
  );
}
