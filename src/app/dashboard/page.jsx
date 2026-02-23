import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export default async function DashboardPage() {
  const session = await auth();

  if (!session) {
    redirect("/auth/login");
  }

  // Buscamos los datos frescos en la DB (para ver la biografía actualizada)
  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  });

  // Server Action para actualizar datos
  async function updateProfile(formData) {
    "use server";
    const bio = formData.get("bio");

    await prisma.user.update({
      where: { email: session.user.email },
      data: { bio: bio },
    });

    revalidatePath("/dashboard");
  }

  return (
    <div className="p-10 max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Dashboard Personal</h1>

      <div className="bg-white shadow-md rounded px-8 pt-6 pb-8 mb-4 border">
        <div className="mb-4">
          <h2 className="text-xl font-semibold">Tus Datos</h2>
          <p className="text-gray-700">
            <strong>Nombre:</strong> {user?.name}
          </p>
          <p className="text-gray-700">
            <strong>Email:</strong> {user?.email}
          </p>
          <p className="text-gray-700">
            <strong>Rol:</strong>
            <span
              className={`ml-2 px-2 py-1 rounded text-sm ${user?.role === "ADMIN" ? "bg-red-100 text-red-800" : "bg-blue-100 text-blue-800"}`}
            >
              {user?.role}
            </span>
          </p>
          {/* Si es ADMIN, mostramos enlace al panel */}
          {user?.role === "ADMIN" && (
            <a
              href="/admin"
              className="block mt-2 text-red-600 hover:underline"
            >
              Ir al Panel de Admin →
            </a>
          )}
        </div>

        <hr className="my-6" />

        <form action={updateProfile}>
          <label className="block text-gray-700 text-sm font-bold mb-2">
            Actualizar Biografía
          </label>
          <textarea
            name="bio"
            defaultValue={user?.bio || ""}
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            rows="4"
            placeholder="Cuéntanos algo sobre ti..."
          ></textarea>
          <button
            type="submit"
            className="mt-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
          >
            Guardar Cambios
          </button>
        </form>
      </div>
    </div>
  );
}
