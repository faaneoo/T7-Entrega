import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export default async function AdminPage() {
  const session = await auth();

  // Doble seguridad: Si no es admin, fuera
  if (session?.user?.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const users = await prisma.user.findMany();

  // Acción para eliminar usuario
  async function deleteUser(formData) {
    "use server";
    const userId = formData.get("id");
    // Evitar borrarse a uno mismo
    if (userId === session.user.id) return;

    await prisma.user.delete({ where: { id: userId } });
    revalidatePath("/admin");
  }

  return (
    <div className="p-10">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-red-700">
          Panel de Administración
        </h1>
        <a href="/dashboard" className="text-blue-600 hover:underline">
          ← Volver al Dashboard
        </a>
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Nombre
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Email
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Rol
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {users.map((user) => (
              <tr key={user.id}>
                <td className="px-6 py-4 whitespace-nowrap">{user.name}</td>
                <td className="px-6 py-4 whitespace-nowrap">{user.email}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${user.role === "ADMIN" ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"}`}
                  >
                    {user.role}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  {/* No mostrar botón de borrar para uno mismo o para otros admins si no quieres */}
                  {user.id !== session.user.id && (
                    <form action={deleteUser}>
                      <input type="hidden" name="id" value={user.id} />
                      <button className="text-red-600 hover:text-red-900 bg-red-50 px-3 py-1 rounded border border-red-200">
                        Eliminar
                      </button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
