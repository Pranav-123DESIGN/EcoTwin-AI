import pytest
from app.core.security import verify_password, get_password_hash, create_access_token
from jose import jwt
from app.config import settings

def test_password_hashing():
    raw = "EcoTwinSecretPass123!"
    hashed = get_password_hash(raw)
    assert verify_password(raw, hashed) is True
    assert verify_password("WrongPass", hashed) is False

def test_jwt_token_generation():
    payload = {"sub": "42", "role": "student"}
    token = create_access_token(payload)
    decoded = jwt.decode(token, settings.JWT_SECRET, algorithms=[settings.ALGORITHM])
    assert decoded["sub"] == "42"
    assert decoded["role"] == "student"
    assert "exp" in decoded
