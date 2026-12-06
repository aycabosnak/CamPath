import { redirect } from "next/navigation";

/** Old scaffold URL — account settings live at /account. */
export default function Page() {
  redirect("/account");
}
