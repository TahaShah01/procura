import User from "../models/User";

export async function seedSuperAdmin() {
  try {
    const existing = await User.findOne({ email: "admin@procura.local" });
    if (existing) {
      console.log("🔑 Super Admin already exists.");
      return;
    }

    await User.create({
      fullName: "System Administrator",
      email: "admin@procura.local",
      password: "Admin@123",
      role: "Administrator",
      isActive: true,
    });

    console.log("🔑 Super Admin seeded: admin@procura.local / Admin@123");
  } catch (error: any) {
    console.error("Failed to seed Super Admin:", error.message);
  }
}
