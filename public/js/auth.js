document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("login-form") || document.getElementById("register-form");
  if (!form) return;
  form.addEventListener("submit", async event => {
    event.preventDefault();
    const message = document.getElementById("form-message");
    const button = form.querySelector("button[type=submit]");
    message.textContent = "";
    button.disabled = true;
    try {
      const values = Object.fromEntries(new FormData(form).entries());
      const endpoint = form.id === "login-form" ? "/api/auth/login" : "/api/auth/register";
      await api(endpoint, { method: "POST", body: JSON.stringify(values) });
      const next = new URLSearchParams(location.search).get("next");
      location.href = next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
    } catch (error) { message.textContent = error.message; }
    finally { button.disabled = false; }
  });
});
