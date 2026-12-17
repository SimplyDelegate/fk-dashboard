import { redirect } from "next/navigation";

/** New leads are created in the window on the list. */
export default function NewCompanyPage() {
  redirect("/firmen?lead=neu");
}
