import { notFound, redirect } from "next/navigation"
import { adminEnabled, isAdmin } from "@/lib/admin-auth"
import LoginForm from "./login-form"

export const dynamic = "force-dynamic"

export default async function AdminLoginPage() {
  if (!adminEnabled()) notFound()
  if (await isAdmin()) redirect("/admin")
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="surface w-full max-w-sm p-7">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Locksy</p>
        <h1 className="mt-1 text-2xl font-semibold">Admin sign in</h1>
        <p className="mt-2 text-sm text-muted-foreground">Customers and email campaigns.</p>
        <LoginForm />
      </div>
    </main>
  )
}
