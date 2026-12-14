import { UsersView } from "@/components/users/users-view";
import { getUsers } from "@/lib/data/users";

export default async function UsersPage() {
  const users = await getUsers();
  return <UsersView users={users} />;
}
