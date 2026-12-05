// "/" until the landing page (F1) is built: send visitors to log in.
import { redirect } from "next/navigation";

export default function Home() {
  redirect("/login");
}
