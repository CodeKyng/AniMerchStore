import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StoreLogo } from "@/components/layout/StoreLogo";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { syncProfile, useStore } from "@/lib/store/account";

export function AuthPage({ signup = false }: { signup?: boolean }) {
  const user = useStore(s => s.user);
  const profileError = useStore(s => s.profileError);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (profileError && auth.currentUser && !busy) {
    return (
      <div className="grid min-h-svh place-content-center gap-4 p-6">
        <p role="alert">Could not verify your Firestore profile.</p>
        <Button onClick={() => {
          if (auth.currentUser) void syncProfile(auth.currentUser).catch(() => undefined);
        }}>Retry</Button>
        <Button variant="outline" onClick={() => auth.signOut()}>Sign out</Button>
      </div>
    );
  }
  if (user && !busy) {
    return <Navigate replace to={"/" + user.role} />;
  }
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="flex flex-col gap-6 p-6 md:p-10">
        <Link to="/" className="self-center lg:self-start"><StoreLogo /></Link>
        <div className="flex flex-1 items-center justify-center">
          <form className="grid w-full max-w-xs gap-5" onSubmit={async event => {
            event.preventDefault();
            const data = Object.fromEntries(new FormData(event.currentTarget));
            if (signup && data.password !== data.confirm) return setError("Passwords do not match.");
            setBusy(true);
            setError("");
            try {
              const email = String(data.email).trim();
              const password = String(data.password);
              if (signup) {
                const name = String(data.name).trim();
                if (!name) return setError("Enter your name.");
                const { user } = await createUserWithEmailAndPassword(auth, email, password);
                await updateProfile(user, { displayName: name });
                await user.getIdToken(true);
              } else {
                await signInWithEmailAndPassword(auth, email, password);
              }
            } catch (e) {
              setError((e as Error).message);
            }
            finally { setBusy(false); }
          }}>
            <div className="space-y-2 text-center">
              <h1 className="font-display text-3xl font-bold">{signup ? "Create your account" : "Log in to your account"}</h1>
              <p className="text-sm text-muted-foreground">{signup ? "Enter your details to join Animerch Store." : "Enter your email and password to continue."}</p>
            </div>
            {signup && <label>Full name<Input className="mt-2" name="name" maxLength={150} autoComplete="name" required /></label>}
            <label>Email<Input className="mt-2" type="email" name="email" autoComplete="email" placeholder="you@example.com" required /></label>
            <label>Password<Input className="mt-2" name="password" type="password" minLength={8} maxLength={256} autoComplete={signup ? "new-password" : "current-password"} required /></label>
            {signup && <label>Confirm password<Input className="mt-2" type="password" name="confirm" required autoComplete="new-password" /><span className="text-xs text-muted-foreground">Use at least 8 characters.</span></label>}
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <Button disabled={busy || user === undefined || !!auth.currentUser}>{busy || auth.currentUser ? "Please wait…" : signup ? "Create account" : "Log in"}</Button>
            <p className="text-center text-sm">{signup ? "Already have an account? " : "Don’t have an account? "}
              <Link className="underline underline-offset-4" to={signup ? "/login" : "/signup"}>{signup ? "Log in" : "Sign up"}</Link>
            </p>
          </form>
        </div>
      </div>
      <div className="relative hidden overflow-hidden bg-vault-dark lg:grid lg:place-items-center">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-600 via-vault-dark to-pink-600" />
        <img src="/animerch-store-logo.png" alt="" className="relative w-3/4 -rotate-6 drop-shadow-2xl" />
      </div>
    </div>
  );
}
