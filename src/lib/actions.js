"use server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { signIn, signOut } from "@/auth";
import { AuthError } from "next-auth";

async function getUserByEmail(email) {
  return await prisma.user.findUnique({ where: { email } });
}
export async function register(prevState, formData) {
  const name = formData.get("name");
  const email = formData.get("email");
  const password = formData.get("password");

  if (!name || !email || !password) {
    return { error: "Faltan campos obligatorios" };
  }

  const user = await getUserByEmail(email);

  if (user) {
    return {
      error: "El email ya está registrado",
    };
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
      role: "USER",
      image: "",
    },
  });

  return { success: "Usuario creado. Ahora puedes iniciar sesión." };
}

// LOGIN credentials
export async function login(prevState, formData) {
  const email = formData.get("email");
  const password = formData.get("password");

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: "/dashboard",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
          return { error: "Credenciales inválidas." };
        default:
          return { error: "Algo salió mal." };
      }
    }
    throw error;
  }
}

// LOGIN google
export async function loginGoogle() {
  await signIn("google", { redirectTo: "/dashboard" });
}

// LOGIN github
export async function loginGithub() {
  await signIn("github", { redirectTo: "/dashboard" });
}

// LOGIN discord
export async function loginDiscord() {
  await signIn("discord", { redirectTo: "/dashboard" });
}

// LOGOUT
export async function logout() {
  await signOut({ redirectTo: "/" });
}
