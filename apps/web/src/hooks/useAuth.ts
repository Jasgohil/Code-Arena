"use client";

import { useCallback, useEffect, useState } from "react";
import type { AuthResponse, AuthUser } from "@/services/auth";
import { login as loginRequest, signup as signupRequest } from "@/services/auth";

const AUTH_STORAGE_KEY = "codearena_auth";

type AuthState = {
    token: string;
    user: AuthUser | null;
};

export function useAuth() {
    const [auth, setAuth] = useState<AuthState>({ token: "", user: null });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        if (typeof window === "undefined") {
            return;
        }
        const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
        if (!raw) {
            setReady(true);
            return;
        }
        try {
            const parsed = JSON.parse(raw) as AuthState;
            setAuth(parsed);
        } catch {
            window.localStorage.removeItem(AUTH_STORAGE_KEY);
        }
        setReady(true);
    }, []);

    const persist = useCallback((data: AuthResponse) => {
        const nextState = { token: data.token, user: data.user };
        setAuth(nextState);
        if (typeof window !== "undefined") {
            window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextState));
        }
    }, []);

    const login = useCallback(async (email: string, password: string) => {
        setLoading(true);
        setError(null);
        try {
            const data = await loginRequest(email, password);
            persist(data);
            return data;
        } catch (err) {
            setError(err instanceof Error ? err.message : "Login failed");
            throw err;
        } finally {
            setLoading(false);
        }
    }, [persist]);

    const signup = useCallback(async (username: string, email: string, password: string) => {
        setLoading(true);
        setError(null);
        try {
            const data = await signupRequest(username, email, password);
            persist(data);
            return data;
        } catch (err) {
            setError(err instanceof Error ? err.message : "Signup failed");
            throw err;
        } finally {
            setLoading(false);
        }
    }, [persist]);

    const logout = useCallback(() => {
        setAuth({ token: "", user: null });
        if (typeof window !== "undefined") {
            window.localStorage.removeItem(AUTH_STORAGE_KEY);
        }
    }, []);

    return {
        token: auth.token,
        user: auth.user,
        loading,
        error,
        ready,
        login,
        signup,
        logout
    };
}
