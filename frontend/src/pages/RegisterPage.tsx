import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ApiError } from '../lib/api';
import { useAuth } from '../lib/auth';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (password !== confirm) return setError('الباسوردين مش متطابقين');
    setBusy(true);
    try {
      await register(email.trim(), password);
      navigate('/', { replace: true });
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
          <p className="auth-aside__kicker">ابدأ من أول يوم</p>
          <h2>دفترك الخاص، بياناتك وحدك</h2>
          <p>كل حساب له تصنيفاته ومصروفاته وتقاريره، مفيش خلط بين حسابات ولا مشاركة بيانات.</p>
        </div>
        <div className="auth-aside__foot mono">مِيزان • إصدار ١.٠</div>
      </section>

      <section className="auth-main">
        <div className="auth-card">
          <div className="auth-card__head">
            <span className="eyebrow">حساب جديد</span>
            <h1>اعمل حسابك</h1>
            <p>دقيقة واحدة ودفترك جاهز.</p>
          </div>

          <form className="form" onSubmit={submit} noValidate>
            <label className="field">
              <span className="field__label">الإيميل</span>
              <input className="input" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" required />
            </label>
            <label className="field">
              <span className="field__label">الباسورد</span>
              <input className="input" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="٦ حروف على الأقل" required />
              <span className="field__hint">لازم يحتوي حرف كبير، حرف صغير، رقم، ورمز خاص (مثل Mina1234!)</span>
            </label>
            <label className="field">
              <span className="field__label">تأكيد الباسورد</span>
              <input className="input" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="اكتب الباسورد تاني" required />
            </label>
            {error && <p className="form__error" role="alert">{error}</p>}
            <button type="submit" className="btn btn--primary btn--full" disabled={busy}>
              {busy ? 'جاري إنشاء الحساب…' : 'إنشاء الحساب'}
            </button>
          </form>

          <p className="auth-card__switch">
            عندك حساب بالفعل؟ <Link to="/login">تسجيل الدخول</Link>
          </p>
        </div>
      </section>
    </div>
  );
}
