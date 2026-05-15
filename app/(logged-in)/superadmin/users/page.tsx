import { getUsers } from "@/lib/actions/users";
import UsersContent from "./users-content";

export default async function UsersPage() {
  const { data } = await getUsers();

  return <UsersContent data={data || []} />;
}
