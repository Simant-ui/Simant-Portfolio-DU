import { connectDB } from "@/lib/db";
import { SettingModel } from "@/models";
import { decryptSecret } from "@/lib/crypto";

export interface StoredSmtpConfig {
  gmailEmail: string;
  encryptedPassword: string;
  fromName: string;
  enabled: boolean;
  updatedAt?: string;
}

export async function getActiveSmtpConfig(): Promise<{
  gmailEmail: string;
  appPassword: string;
  fromName: string;
  enabled: boolean;
} | null> {
  await connectDB();
  const doc = (await SettingModel.findOne({ key: "smtpConfig" }).lean()) as
    | { value?: StoredSmtpConfig }
    | null;
  if (!doc?.value?.gmailEmail || !doc?.value?.encryptedPassword) {
    return null;
  }
  try {
    const appPassword = decryptSecret(doc.value.encryptedPassword);
    return {
      gmailEmail: doc.value.gmailEmail,
      appPassword,
      fromName: doc.value.fromName || "Simant Shrestha",
      enabled: doc.value.enabled !== false,
    };
  } catch {
    return null;
  }
}
