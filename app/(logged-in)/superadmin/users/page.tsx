import { AlertCircle } from "lucide-react";
import { ListEmptyState } from "@/components/list-empty-state";
import { UsersView } from "@/components/users/users-view";
import { getUsers } from "@/lib/data/users";

export default async function UsersPage() {
  const { success, data, message } = await getUsers();
  if (!success) {
    return <ListEmptyState icon={AlertCircle} title="No pudimos mostrar los usuarios" description={message} />;
  }

  return <UsersView users={data} />;
}
