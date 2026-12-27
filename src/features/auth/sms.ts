import "server-only";

/**
 * SMS göndərmə nöqtəsi. Demoda real SMS yoxdur: kod ekranda göstərilir.
 * Real layihədə burada SMS provayderi çağırılır və funksiya {} qaytarır.
 */
export async function sendSms(_phone: string, code: string): Promise<{ demoCode?: string }> {
  return { demoCode: code };
}
