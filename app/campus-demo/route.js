import { redirect } from "next/navigation";

export function GET() {
  redirect("/?tab=1&request=1");
}
