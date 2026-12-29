# مِيزان — دفتر المصاريف (ExpenseAPI)

تطبيق عربي RTL لإدارة المصاريف والتصنيفات والتقارير:
- **الباك-إند:** ASP.NET Core 11 + Entity Framework Core + ASP.NET Identity + JWT
- **الفرونت:** React + Vite + TypeScript (بدون مكتبات مدفوعة)
- **النشر:** GitHub Pages (فرونت) + Railway Free (API) — بالكامل ببلاش

## الحماية والملكية
- كل نقاط `/api/Categories` و`/api/Expense` و`/api/Reports` محمية بـ JWT `[Authorize]`، ومعها `FallbackPolicy` تمنع أي نقطة جديدة من العمل بدون تسجيل دخول.
- كل عملية (قراءة/تعديل/حذف) مقيّدة بـ `UserId` الخاص بالمستخدم المسجّل من `ClaimTypes.NameIdentifier`؛ مستخدم ما يقدرش يشوف أو يعدّل أو يحذف مصروفات أو تصنيفات مستخدم تاني، ولا يستخدم تصنيف مش تابع لحسابه.
- قاعدة بيانات Identity (`AspNetUsers`, `AspNetRoles`, …) موجودة في الموديل والـ Migration، مع سياسة باسورد واضحة (٦ حروف، كبير، صغير، رقم، رمز خاص) ورسائل خطأ عربية.
- حذف التصنيف يحذف المصاريف المرتبطة به (Cascade)، والتطبيق يحذّر قبل الحذف.
- CORS مفعّل فقط من خلال `Cors:AllowedOrigins` (مفصولة بـ `;`)، و`UseHttpsRedirection` يعمل فقط لما `ASPNETCORE_HTTPS_PORT` تكون مضبوطة.

## نقاط الـ API
| الطريقة | المسار | الوصف |
| --- | --- | --- |
| POST | `/api/Auth/register` | إنشاء حساب وإرجاع JWT |
| POST | `/api/Auth/login` | تسجيل الدخول وإرجاع JWT |
| GET | `/api/Auth/me` | بيانات الحساب الحالي |
| GET/POST | `/api/Categories` | قائمة/إنشاء التصنيفات (مع عدد المصاريف وإجمالي كل تصنيف) |
| PUT/DELETE | `/api/Categories/{id}` | تعديل/حذف تصنيف يخصك |
| GET/POST | `/api/Expense` | قائمة المصاريف مع `categoryId`, `from`, `to`, `search` / إنشاء مصروف |
| GET/PUT/DELETE | `/api/Expense/{id}` | عرض/تعديل/حذف مصروف يخصك |
| GET | `/api/Reports/summary` | تقرير شامل: الإجمالي، المتوسط، المقارنة بالفترة السابقة، شهريًا، حسب التصنيف، ويوميًا |

## توثيق الـ API (OpenAPI + Scalar)
- واجهة تفاعلية لتجربة كل الـ endpoints (مع زر Authorize لإدخال JWT):
  - محليًا: `http://localhost:5006/scalar`
  - مباشر: https://mizan-api-production-85ff1bbf.up.railway.app/scalar
- ملف OpenAPI JSON: `/openapi/v1.json` (متاح محليًا وعلى الاستضافة، بدون تسجيل دخول).

## الاختبارات (xUnit)
مشروع `WebApplication1.Tests` فيه اختبارات تكامل حقيقية عبر `WebApplicationFactory` وقاعدة SQLite مؤقتة:
```bash
dotnet test WebApplication1.Tests/WebApplication1.Tests.csproj
```
بتغطي:
- رفض الطلبات بدون JWT على `/api/Auth/me` و`/api/Categories` و`/api/Expense` و`/api/Reports/summary` (401).
- إن توثيق OpenAPI متاح بدون تسجيل دخول.
- دورة Register → Login → `/api/Auth/me` وإرجاع نفس المستخدم.
- عزل بيانات المستخدمين: مستخدم تاني ما يقدرش يقرأ/يعدّل/يحذف تصنيفات أو مصروفات غيره، وما يقدرش ينشئ مصروف على تصنيف مش بتاعه، والتقارير بتعرض بيانات صاحب الحساب فقط.

## التشغيل محليًا
1. الباك-إند (SQL Server افتراضيًا):
   ```bash
   dotnet restore
   dotnet ef database update --project WebApplication1/WebApplication1.csproj
   dotnet run --project WebApplication1/WebApplication1.csproj --launch-profile http
   ```
   أو SQLite بسهولة:
   ```bash
   $env:ConnectionStrings__DefaultConnection='Data Source=./mizan.db'
   dotnet run --project WebApplication1/WebApplication1.csproj --no-launch-profile
   ```
   الجداول (بما فيها Identity) تُإنشاء تلقائيًا في وضع SQLite.

2. الفرونت:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   إعدادات `frontend/.env`: `VITE_API_BASE_URL=http://localhost:5006` و`VITE_USE_PROXY=true` لتمرير `/api` عبر Vite.

## النشر الحي (ببلاش)
- **الفرونت:** https://minakamel214.github.io/ExpenseAPI/
- **الـ API:** https://mizan-api-production-85ff1bbf.up.railway.app
- **حساب تجريبي:** `demo@mizan.app` / `Mizan1234!`
- GitHub Pages عبر `.github/workflows/deploy-pages.yml` عند كل push على `main`، مع `404.html` لدعم مسارات SPA.
- Railway Free عبر `WebApplication1/Dockerfile` (SQLite في `/tmp/expenses.db`، منفذ `8080`) من ريبو `minakamel214/ExpenseAPI` (Root Directory: `WebApplication1`، Dockerfile Path: `WebApplication1/Dockerfile`).
- متغيرات GitHub Actions (`Settings → Secrets and variables → Actions → Variables`):
  - `VITE_API_BASE_URL` = رابط الـ API العام على Railway
  - `VITE_USE_PROXY` = `false`
- متغيرات Railway Service (`Variables`):
  - `Cors__AllowedOrigins` = `https://minakamel214.github.io`
  - `Jwt__Key` = مفتاح سري طويل (٣٢ حرفًا على الأقل)
  - `Jwt__Issuer` = `ExpenseAPI`، `Jwt__Audience` = `ExpenseAPIUsers`

> ملاحظة الخطة المجانية: Railway ينام بعد دقائق من عدم الاستخدام فيوقظ الطلب الأول، وبيانات SQLite تُصفّر عند إعادة نشر السيرفيس.

تفاصيل الفرونت في [`frontend/README.md`](frontend/README.md).
