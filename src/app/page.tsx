import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

// Root: send signed-in users to their tasks, everyone else to login.
export default async function Home() {
  const user = await getCurrentUser();
  redirect(user ? "/tasks" : "/login");
}
