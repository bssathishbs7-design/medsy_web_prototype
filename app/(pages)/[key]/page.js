import { redirect } from "next/navigation";
import { cookies } from "next/headers";

const InstitutionHomeRedirect = async ({ params }) => {
  const { key } = await params;
  const cookieStore = await cookies();

  if (!cookieStore.get("token")?.value) {
    redirect("/");
  }

  redirect(`/${key}/dashboard`);
};

export default InstitutionHomeRedirect;
