import Link from "next/link";
import LogoutButton from "@/components/logout-button";
import { auth } from "@/auth";

export default async function Page() {
  const session = await auth();

  return (
    <main className="flex min-h-screen flex-col p-6">
      <div className="mt-4 flex grow flex-col gap-4 md:flex-row">
        <div className="flex flex-col justify-center gap-6 rounded-lg bg-gray-50 px-6 py-10 md:w-2/5 md:px-20">
          <p className="text-xl text-gray-800 md:text-3xl md:leading-normal">
            <strong>Bienvenido a Conflux.</strong> Plataforma de reserva de
            espacios para eventos.
          </p>
          {session?.user && (
            <p className="text-lg text-gray-600">
              Hola, {session.user.firstname} {session.user.lastname}
            </p>
          )}
          {session?.user ? (
            <LogoutButton />
          ) : (
            <Link
              href="/login"
              className="flex items-center gap-5 self-start rounded-lg bg-blue-500 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-blue-400 md:text-base"
            >
              Iniciar Sesión
            </Link>
          )}
        </div>
      </div>
    </main>
  );
}
