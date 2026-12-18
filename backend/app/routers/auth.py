
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, EmailStr
from typing import Literal
from uuid import uuid4
from hashlib import pbkdf2_hmac
from secrets import token_hex, token_urlsafe

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)

# Temporary in-memory storage for MVP testing
users_db = {}
sessions_db = {}

class RegisterRequest(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: Literal["tenant", "landlord"]

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

def hash_password(password: str, salt: str):
    return pbkdf2_hmac(
        "sha256",
        password.encode(),
        salt.encode(),
        100000
    ).hex()

@router.post("/register")
def register(user: RegisterRequest):

    email = user.email.lower()

    if email in users_db:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    if len(user.password) < 8:
        raise HTTPException(
            status_code=400,
            detail="Password must contain at least 8 characters"
        )

    salt = token_hex(16)

    user_data = {
        "user_id": str(uuid4()),
        "name": user.name,
        "email": email,
        "role": user.role,
        "salt": salt,
        "password_hash": hash_password(user.password, salt)
    }

    users_db[email] = user_data

    return {
        "message": "Registration successful",
        "user": {
            "user_id": user_data["user_id"],
            "name": user_data["name"],
            "email": user_data["email"],
            "role": user_data["role"]
        }
    }

@router.post("/login")
def login(user: LoginRequest):

    email = user.email.lower()
    existing_user = users_db.get(email)

    if not existing_user:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    entered_hash = hash_password(
        user.password,
        existing_user["salt"]
    )

    if entered_hash != existing_user["password_hash"]:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    token = token_urlsafe(32)

    sessions_db[token] = existing_user["user_id"]

    return {
        "message": "Login successful",
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "user_id": existing_user["user_id"],
            "name": existing_user["name"],
            "email": existing_user["email"],
            "role": existing_user["role"]
        }
    }