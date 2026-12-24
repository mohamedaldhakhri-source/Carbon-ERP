// Lets the system admin create employees, reset their passwords or two-step sign-in, and delete them.
// Runs with the service role so it can use the auth admin API; the caller must be an admin.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const ROLES = ["admin", "owner", "gm", "head", "site", "procurement", "qs", "finance", "hr", "device"];
const DEPTS = ["arch", "interior", "fitout", "joinery", "glass", "contracting", "supervision"];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
      auth: { persistSession: false },
    });
    const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    const { data: who, error: whoErr } = await admin.auth.getUser(token);
    if (whoErr || !who?.user) return json({ error: "سجّل دخول أولاً" }, 401);
    const { data: me } = await admin.from("profiles").select("role").eq("id", who.user.id).single();
    if (!me) return json({ error: "هذه العملية لمدير النظام فقط" }, 403);
    // The caller's own session must have passed two-step sign-in (migration 037).
    const asUser = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
      auth: { persistSession: false }, global: { headers: { Authorization: "Bearer " + token } },
    });
    const { data: mfaOk } = await asUser.rpc("mfa_ok");
    if (mfaOk !== true) return json({ error: "أكمل التحقق بخطوتين أولاً" }, 403);

    const body = await req.json();
    const isAdmin = me.role === "admin";
    // Adding people can be given to others with the per-person permission users.add (Mohamed 2026-12-24);
    // they cannot create a system admin. Every other action stays with the system admin.
    if (!isAdmin) {
      const { data: mayAdd } = await asUser.rpc("can", { p_perm: "users.add" });
      if (body.action !== "create" || mayAdd !== true) return json({ error: "هذه العملية لمدير النظام فقط" }, 403);
      if (String(body.role || "") === "admin") return json({ error: "إضافة مدير نظام لمدير النظام فقط" }, 403);
    }
    if (body.action === "create") {
      // Sign-in is by username; the email is optional (Mohamed 2026-12-22).
      const username = String(body.username || "").trim().toLowerCase();
      const realEmail = String(body.email || "").trim().toLowerCase();
      const password = String(body.password || "");
      const full_name = String(body.full_name || "").trim();
      const role = String(body.role || "");
      const depts: string[] = Array.isArray(body.depts) ? body.depts.map(String) : (body.dept ? [String(body.dept)] : []);
      const dept = depts[0] || null;
      if (!username || !full_name) return json({ error: "الاسم واسم المستخدم مطلوبين" }, 400);
      if (!/^[a-z0-9._-]{3,30}$/.test(username)) return json({ error: "اسم المستخدم من 3 إلى 30 حرف إنجليزي أو رقم بدون مسافات" }, 400);
      if (realEmail && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(realEmail)) return json({ error: "البريد غير صحيح" }, 400);
      if (password.length < 6) return json({ error: "كلمة المرور لازم تكون 6 أحرف أو أكثر" }, 400);
      if (!ROLES.includes(role)) return json({ error: "اختر دور الموظف" }, 400);
      if (depts.some((d) => !DEPTS.includes(d))) return json({ error: "قسم غير معروف" }, 400);
      const { data: taken } = await admin.from("profiles").select("id").eq("username", username).maybeSingle();
      if (taken) return json({ error: "اسم المستخدم مستخدم من قبل" }, 400);
      const email = realEmail || username + "@users.carbon.local";
      const { data, error } = await admin.auth.admin.createUser({
        email, password, email_confirm: true, user_metadata: { full_name, username },
      });
      if (error) return json({ error: /already/i.test(error.message) ? "هذا البريد مسجل من قبل" : error.message }, 400);
      const { error: pErr } = await admin.from("profiles").update({ role, dept, depts, full_name, username, email: realEmail || null }).eq("id", data.user.id);
      if (pErr) { await admin.auth.admin.deleteUser(data.user.id); return json({ error: pErr.message }, 400); }
      return json({ id: data.user.id });
    }
    if (body.action === "password") {
      const password = String(body.password || "");
      if (password.length < 6) return json({ error: "كلمة المرور لازم تكون 6 أحرف أو أكثر" }, 400);
      const { error } = await admin.auth.admin.updateUserById(String(body.id), { password });
      if (error) return json({ error: error.message }, 400);
      return json({ ok: true });
    }
    if (body.action === "resetMfa") {
      // Lost phone: remove the user's authenticator so they set it up again at next sign-in.
      const id = String(body.id);
      const { data: fs, error: le } = await admin.auth.admin.mfa.listFactors({ userId: id });
      if (le) return json({ error: le.message }, 400);
      for (const f of fs?.factors || []) {
        const { error } = await admin.auth.admin.mfa.deleteFactor({ id: f.id, userId: id });
        if (error) return json({ error: error.message }, 400);
      }
      await admin.from("mfa_devices").delete().eq("user_id", id);
      await admin.from("mfa_trusted_sessions").delete().eq("user_id", id);
      return json({ ok: true });
    }
    if (body.action === "delete") {
      if (body.id === who.user.id) return json({ error: "ما تقدر تحذف حسابك" }, 400);
      const { error } = await admin.auth.admin.deleteUser(String(body.id));
      if (error) return json({ error: /foreign key|violates/i.test(error.message) ? "الموظف عنده طلبات مسجلة. غيّر دوره إلى (بانتظار التفعيل) بدل الحذف لإيقاف دخوله." : error.message }, 400);
      return json({ ok: true });
    }
    return json({ error: "عملية غير معروفة" }, 400);
  } catch (e) {
    return json({ error: String((e as Error).message || e) }, 500);
  }
});
