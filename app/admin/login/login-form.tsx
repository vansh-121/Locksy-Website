"use client"

import { useActionState } from "react"
import { LoaderCircle, LogIn } from "lucide-react"
import { loginAction } from "../actions"

export default function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, null)
  return (
    <form action={formAction} className="mt-6 space-y-4">
      <label htmlFor="admin-password" className="sr-only">
        Password
      </label>
      <input
        id="admin-password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        autoFocus
        placeholder="Admin password"
        className="h-11 w-full rounded-xl border border-border bg-background px-4 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
      {state?.error && (
        <p role="alert" className="text-sm text-red-400">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className="btn-primary w-full disabled:opacity-60">
        {pending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
        Sign in
      </button>
    </form>
  )
}
