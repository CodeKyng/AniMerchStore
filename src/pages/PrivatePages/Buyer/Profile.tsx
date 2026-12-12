import { useState } from "react";
import { updateProfile } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { syncProfile, type Account } from "@/lib/store/account";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function Profile({ user }: { user: Account }) {
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  return (
    <Card className="max-w-xl">
      <CardHeader><CardTitle>Account details</CardTitle></CardHeader>
      <CardContent>
        <form className="grid gap-5 text-sm" onSubmit={async event => {
          event.preventDefault();
          const name = String(new FormData(event.currentTarget).get("name")).trim();
          const current = auth.currentUser;
          if (!name || !current) return setMessage("Enter your name.");
          setSaving(true);
          try {
            await updateProfile(current, { displayName: name });
            await current.getIdToken(true);
            await syncProfile(current);
            setMessage("Profile saved.");
          } catch {
            setMessage("Could not update your profile. Try again.");
          } finally {
            setSaving(false);
          }
        }}>
          <label>Full name<Input name="name" className="mt-2" defaultValue={user.name} maxLength={150} required /></label>
          <label>Email<Input className="mt-2" value={user.email} readOnly /></label>
          <Button disabled={saving} className="justify-self-start">{saving ? "Saving…" : "Save changes"}</Button>
          <p role="status">{message}</p>
        </form>
      </CardContent>
    </Card>
  );
}
