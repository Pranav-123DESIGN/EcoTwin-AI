# EcoTwin AI — JWT Authentication & Security Audit

**Module:** Authentication & Role-Based Access Control (RBAC)  
**Implementation Files:**  
- `backend/app/core/security.py`  
- `backend/app/routers/auth.py`  
- `frontend/src/context/AuthContext.jsx`  
- `frontend/src/api/client.js`  

---

## 1. End-to-End Authentication Architecture

```mermaid
sequenceDiagram
    autonumber
    actor User as Student / Teacher
    participant React as React Frontend (Vite)
    participant Fast as FastAPI Backend (/auth/login)
    participant Sec as Security Core (bcrypt / jose)
    participant DB as SQLite / MySQL Database

    User->>React: Enters Email & Password
    React->>Fast: POST /api/v1/auth/login (JSON or Form-Data)
    Fast->>DB: Query User by Lowercase Email
    DB--Fast: Returns User Record & Password Hash
    Fast->>Sec: verify_password(plain, hash)
    Sec--Fast: Password Verified (True)
    Fast->>Sec: create_access_token(sub=id, role=role, name=name)
    Sec--Fast: Returns Encoded HS256 JWT Token
    Fast--React: HTTP 200 {access_token, token_type: "bearer", role, user_id, name}
    React->>React: Store token in localStorage ('ecotwin_token')
    Note over React,Fast: Subsequent Protected Requests
    React->>Fast: GET /api/v1/twin/me (Header: Authorization: Bearer <token>)
    Fast->>Sec: get_current_user(token) -> decode JWT
    Sec->>DB: Query User by ID
    DB--Sec: User Exists & Active
    Sec--Fast: Injected current_user Dependency
    Fast--React: HTTP 200 Digital Twin Data Payload
```

---

## 2. Cryptographic Specifications

- **Password Hashing:** Implemented via the `bcrypt` library. Passwords are never stored in plain text. Salt is generated dynamically per password using `bcrypt.gensalt()`, stored in `users.password_hash`.
- **JWT Signature Algorithm:** HMAC-SHA256 (`HS256`).
- **Token Expiration:** Set via `settings.ACCESS_TOKEN_EXPIRE_MINUTES = 1440` (24 hours).
- **Token Claims Payload:**
  - `sub`: User ID string (Primary Key in `users` table).
  - `role`: Role string (`student` or `teacher`).
  - `name`: Full user display name.
  - `exp`: Standard UNIX expiration epoch timestamp.

---

## 3. Dual-Parser Login Implementation (`POST /api/v1/auth/login`)

To ensure seamless operation across both the React frontend and Swagger's OAuth2 interactive authorization flow, the login router inspects incoming `Content-Type`:

```python
# From backend/app/routers/auth.py
@router.post("/login", response_model=Token)
async def login(request: Request, db: Session = Depends(get_db)):
    content_type = request.headers.get("content-type", "")
    if "application/x-www-form-urlencoded" in content_type:
        form = await request.form()
        raw_email = form.get("username") or form.get("email") or ""
        raw_password = form.get("password") or ""
    else:
        try:
            body = await request.json()
        except Exception:
            body = {}
        raw_email = body.get("email") or body.get("username") or ""
        raw_password = body.get("password") or ""
```
This guarantees that Swagger UI's OAuth2 password modal (which submits `username` & `password` as urlencoded form data) and the React frontend (which submits `{email, password}` JSON) both succeed with HTTP 200 without duplicate route handlers.

---

## 4. Role-Based Access Control (RBAC) Dependency

RBAC is enforced declaratively using FastAPI's dependency injection system:

```python
# From backend/app/core/security.py
def require_role(required_role: str):
    def role_checker(current_user: User = Depends(get_current_user)) -> User:
        if current_user.role != required_role:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Operation not permitted for role '{current_user.role}'. Requires '{required_role}'."
            )
        return current_user
    return role_checker
```

- Verified: Attempting to call teacher endpoints (`/api/v1/teacher/dashboard`) using a valid student JWT immediately aborts with `HTTP 403 Forbidden`.
- Verified: Attempting to call protected endpoints without a token returns `HTTP 401 Unauthorized` with `WWW-Authenticate: Bearer`.
