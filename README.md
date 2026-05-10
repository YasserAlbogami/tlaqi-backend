# Tlaqi — تلاق | National Innovation & Hackathon Platform

<p align="center">
  <img src="visual_identity/Tlaqi logo -12.png" alt="Tlaqi Logo" width="120" />
</p>

**Tlaqi (تلاق)** — Arabic for _"the meeting point"_. Saudi Arabia's national platform connecting innovative minds with universities, companies, and incubators through hackathons and technology competitions. Phase 1 delivers the complete authentication backend: a custom user model with a unique digital identity (the **TlaqI ID**), stateless JWT authentication, and a bilingual testing UI.

![Python](https://img.shields.io/badge/python-3.12+-3776AB?logo=python&logoColor=white)
![Django](https://img.shields.io/badge/Django-6.x-092E20?logo=django&logoColor=white)
![DRF](https://img.shields.io/badge/Django_REST_Framework-latest-red)
![JWT](https://img.shields.io/badge/Auth-JWT-orange)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Supabase-3ECF8E?logo=supabase&logoColor=white)
![Status](https://img.shields.io/badge/phase_1-complete-brightgreen)

---

## 🔍 The Problem

Saudi Arabia's innovation ecosystem has no unified infrastructure. Talented students, developers, and entrepreneurs participate in dozens of hackathons and competitions — but their wins, skills, and achievements live scattered across organizer spreadsheets, with no portable, verified record they can carry forward.

On the other side, universities, companies, and incubators spend months sourcing participants for each event individually, with no access to a vetted talent pool or a way to recognize and reward top performers across events.

**Tlaqi solves both sides of this gap:**

- Innovators register once and receive a permanent **TlaqI ID** — a verified digital identity that documents every event, achievement, and officially-awarded badge on a single profile.
- Organizing entities create and manage hackathons through a managed service, with direct access to the national innovator pool.

Phase 1 builds the foundation: the auth system that issues and manages TlaqI IDs.

---

## 🌟 Features

- **TlaqI ID** — every registered user receives a unique, human-readable digital identity (`TLQ-000001`) that persists across all events and achievements on the platform.
- **Stateless JWT Authentication** — access tokens (15 min) and refresh tokens (7 days) with automatic rotation; no session state on the server.
- **Role-Based User Model** — three roles (`innovator`, `organizer`, `admin`) encoded directly on the user model, shaping permission design across all future apps.
- **Auto Token Refresh** — the frontend testing UI silently refreshes the access token on 401, maintaining sessions without re-login.
- **Bilingual UI (EN / AR)** — every frontend page supports Arabic and English with RTL/LTR switching and preference persistence.
- **Supabase PostgreSQL** — managed cloud database with direct ORM connection; no pooler incompatibilities.
- **Admin Panel** — full Django admin interface with custom fieldsets for user management and TlaqI ID visibility.

---

## 🏗️ Architecture

### High-Level Auth Flow

```
Client                           Django API (port 8000)
  │                                      │
  │  POST /api/auth/register/            │
  │  { email, password, full_name, ... } │
  │ ────────────────────────────────────▶│  Creates TlaqiUser
  │◀────────────────────────────────────  │  TlaqI ID auto-assigned
  │  { user, access, refresh }           │  Returns tokens + profile
  │                                      │
  │  POST /api/auth/login/               │
  │  { email, password }                 │
  │ ────────────────────────────────────▶│  Validates credentials
  │◀────────────────────────────────────  │  Returns { access, refresh }
  │                                      │
  │  GET /api/auth/me/                   │
  │  Authorization: Bearer <access>      │
  │ ────────────────────────────────────▶│  Decodes JWT → loads user
  │◀────────────────────────────────────  │  Returns full profile
  │                                      │
  │  POST /api/auth/token/refresh/       │
  │  { refresh }                         │
  │ ────────────────────────────────────▶│  Rotates token pair
  │◀────────────────────────────────────  │  Returns new { access, refresh }
```

### TlaqI ID Generation

```python
def _generate_tlaqi_id(self):
    count = TlaqiUser.objects.count() + 1
    return f"TLQ-{count:06d}"   # → TLQ-000001, TLQ-000002, ...
```

The TlaqI ID is the user's public-facing identity across events, teams, and achievement badges. It is assigned at registration and never changes.

---

## 🚀 Tech Stack

| Component | Technology | Purpose |
|---|---|---|
| **Language** | Python 3.12 | Runtime |
| **Framework** | Django 6.x | Web framework and ORM |
| **API Layer** | Django REST Framework | Serializers, views, routers |
| **Authentication** | `djangorestframework-simplejwt` | JWT issuance and rotation |
| **Database** | PostgreSQL via Supabase | Cloud-managed relational database |
| **DB Driver** | `psycopg2-binary` | PostgreSQL adapter |
| **Configuration** | `python-decouple` | `.env`-based config management |
| **CORS** | `django-cors-headers` | Cross-origin requests from the testing UI |
| **Package Manager** | `uv` | Fast dependency resolution and venv management |
| **Admin** | Django Admin | User management interface |

---

## 👤 User Model — TlaqiUser

Custom model extending `AbstractBaseUser` + `PermissionsMixin`. Email is the login identifier — no username field.

| Field | Type | Notes |
|---|---|---|
| `id` | UUID | Primary key, auto-generated |
| `tlaqi_id` | CharField | Unique — e.g. `TLQ-000001` |
| `email` | EmailField | Unique — the login field |
| `full_name` | CharField(150) | Required |
| `phone_number` | CharField(20) | Optional |
| `role` | CharField | `innovator` \| `organizer` \| `admin` |
| `university` | CharField(200) | Optional — relevant for innovators |
| `city` | CharField(100) | Optional — regional opportunity matching |
| `bio` | TextField | Optional |
| `avatar` | ImageField | Optional — stored under `media/avatars/` |
| `is_verified` | BooleanField | Email verification flag |
| `created_at` | DateTimeField | Auto on creation |
| `updated_at` | DateTimeField | Auto on save |

### Roles

| Role | Audience | Description |
|---|---|---|
| `innovator` | C2B | Default — students, developers, entrepreneurs |
| `organizer` | B2B | Universities, companies, incubators |
| `admin` | Internal | Full platform control, badge and Win Star granting |

---

## 📡 API Endpoints

All routes are mounted under `/api/auth/`.

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/auth/register/` | No | Create account → returns user + tokens |
| `POST` | `/api/auth/login/` | No | Email + password → access + refresh tokens |
| `POST` | `/api/auth/token/refresh/` | No | Rotate access token via refresh token |
| `POST` | `/api/auth/token/verify/` | No | Validate a token |
| `GET` / `PATCH` | `/api/auth/me/` | Bearer | Read or update current user's profile |

#### `POST /api/auth/register/`

**Request**

```json
{
  "full_name": "Yasser Albogami",
  "email": "yasser@example.com",
  "password": "securepassword",
  "role": "innovator",
  "phone_number": "+966 5X XXX XXXX",
  "city": "Riyadh",
  "university": "King Abdulaziz University"
}
```

**Response `201`**

```json
{
  "user": {
    "tlaqi_id": "TLQ-000001",
    "email": "yasser@example.com",
    "full_name": "Yasser Albogami",
    "role": "innovator",
    "is_verified": false,
    "created_at": "2026-05-09T..."
  },
  "access": "<jwt-access-token>",
  "refresh": "<jwt-refresh-token>"
}
```

#### `GET /api/auth/me/`

**Headers:** `Authorization: Bearer <access-token>`

**Response `200`**

```json
{
  "tlaqi_id": "TLQ-000001",
  "email": "yasser@example.com",
  "full_name": "Yasser Albogami",
  "role": "innovator",
  "university": "King Abdulaziz University",
  "city": "Riyadh",
  "bio": null,
  "is_verified": false,
  "created_at": "2026-05-09T..."
}
```

---

## 📥 Setup & Installation

### Prerequisites

- Python 3.12+
- PostgreSQL database (or a [Supabase](https://supabase.com) project)

### 1. Clone the Repository

```bash
git clone https://github.com/YasserAlbogami/tlaqi-backend
cd tlaqi-backend
```

### 2. Create and Activate a Virtual Environment

```bash
python -m venv venv

# Windows
venv\Scripts\activate

# macOS / Linux
source venv/bin/activate
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure Environment

Create a `.env` file in the project root:

```env
SECRET_KEY=your-django-secret-key
DEBUG=True
DB_HOST=db.xxxx.supabase.co
DB_NAME=postgres
DB_USER=postgres
DB_PASSWORD=your-db-password
DB_PORT=5432
```

> **Note:** Use port `5432` (direct connection), not `6543` (transaction pooler). Django's ORM is incompatible with Supabase's transaction pooler.

### 5. Run Migrations

```bash
python manage.py migrate
```

### 6. Create a Superuser

```bash
python manage.py createsuperuser
```

### 7. Start the Server

```bash
python manage.py runserver
```

> API available at: `http://127.0.0.1:8000/`
> Admin panel: `http://127.0.0.1:8000/admin/`
> Interactive auth testing UI: open `frontend/index.html` in your browser

---

## 🌐 Frontend Testing UI

A static HTML/CSS/JavaScript UI in `frontend/` is provided for visual endpoint verification during development. It is **not** a production frontend.

<p align="center">
  <img src="visual_identity/Tlaqi visual identity copy-15.png" alt="Tlaqi Visual Identity" width="600" />
</p>

| Page | Purpose |
|---|---|
| `index.html` | Landing page — bilingual hero, smart navbar (Dashboard if logged in) |
| `login.html` | Login form → `POST /api/auth/login/` |
| `register.html` | Full registration form → `POST /api/auth/register/` + TlaqI ID display |
| `dashboard.html` | Profile card → `GET /api/auth/me/` with auto token refresh |

**Brand colors:** `#C04A0A` (orange) · `#1C2B3A` (dark navy) · `#F0F2E8` (cream)

---

## 📁 Folder Structure

```
tlaqi_backned/
├── manage.py
├── pyproject.toml              # uv-managed dependencies
├── requirements.txt            # pip-compatible dependency list
├── .env                        # secrets — never committed
│
├── core/                       # Django project package
│   ├── settings.py             # all project configuration
│   ├── urls.py                 # root URL dispatcher
│   ├── wsgi.py
│   └── asgi.py
│
├── users/                      # auth app
│   ├── managers.py             # TlaqiUserManager + TlaqI ID generation
│   ├── models.py               # TlaqiUser model
│   ├── serializers.py          # RegisterSerializer, UserSerializer
│   ├── views.py                # RegisterView, LoginView, MeView
│   ├── urls.py                 # /api/auth/* routes
│   ├── admin.py                # Django admin registration
│   └── migrations/
│       └── 0001_initial.py
│
├── frontend/                   # static HTML testing UI
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   ├── dashboard.html
│   ├── css/
│   │   └── style.css           # Tlaqi brand styles
│   └── js/
│       ├── auth.js             # token management, API calls, i18n
│       └── dashboard.js        # profile rendering
│
└── visual_identity/            # brand assets
    ├── Tlaqi logo -12.png
    └── Tlaqi visual identity copy-15.png
```

---

## 🔑 Key Architectural Decisions

| Decision | Rationale |
|---|---|
| **JWT-only auth** | Mobile and SPA clients use Bearer tokens. Sessions add CSRF overhead with no benefit for a pure API. |
| **Email as login field** | No username — cleaner UX, universally unique, already required for verification. |
| **Custom `AUTH_USER_MODEL` before first migration** | Django enforces this. Changing it after migrations exist requires destroying the database schema. |
| **Direct Supabase connection (port 5432)** | Django's ORM is incompatible with the transaction pooler (port 6543) which expects short-lived connections. |
| **Managed service model for organizers** | Organizers cannot self-publish events — all operations go through the Tlaqi admin team. Shapes permission design for all future apps. |
| **Badge integrity via admin-only granting** | Win Stars and achievement badges are never auto-awarded. Granted by `admin` only after formal approval from the organizing entity. |

---

## 🌍 Future Plans

- **Email Verification** — confirmation email on register, `is_verified` flag update via secure token
- **Phase 2: Events** — `events/` app for hackathons, competitions, and deadlines
- **Phase 3: Teams & Submissions** — team formation, membership management, idea/project submissions per event
- **Phase 4: Badges** — TlaqI achievement badges and Win Stars with admin-gated approval flow
- **Phase 5: Organizations** — B2B organizer entity profiles and managed event creation pipeline

---

## 👥 Development

- **Yasser Albogami** — Backend Engineer

---

## 📜 License

Private repository — all rights reserved. Not licensed for public use or redistribution.
