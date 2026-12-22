import { AdminPanel } from "./AdminPanel";
import { isAdmin, adminConfigured } from "@/lib/server/admin-auth";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  return <AdminPanel initialAuthed={await isAdmin()} passwordSet={adminConfigured()} />;
}
