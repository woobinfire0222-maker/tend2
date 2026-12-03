(() => {
  const $ = selector => document.querySelector(selector);
  const config = window.TEND_CONFIG || {};
  const params = new URLSearchParams(location.search);
  const token = params.get("token") || "";
  const show = id => [ "#loading-state", "#closed-state", "#error-state", "#application-form", "#success-state" ].forEach(selector => $(selector)?.classList.toggle("hidden", selector !== id));
  let client = null;

  async function invoke(body) {
    const { data, error } = await client.functions.invoke("deputy-application", { body });
    if (error) {
      let detail = null;
      try { detail = await error.context?.clone?.().json(); } catch {}
      throw new Error(detail?.error || data?.error || error.message || "요청을 처리하지 못했습니다.");
    }
    if (data?.error) throw new Error(data.error);
    return data;
  }

  async function init() {
    if (!window.supabase || !config.supabaseUrl || !config.supabaseAnonKey) {
      $("#error-message").textContent = "서비스 연결 설정을 불러오지 못했습니다.";
      show("#error-state");
      return;
    }
    if (!token) {
      show("#closed-state");
      return;
    }
    client = window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
    });
    try {
      await invoke({ action: "get", token });
      show("#application-form");
    } catch (error) {
      if (/종료|제출|만료|올바르지/.test(error.message)) show("#closed-state");
      else {
        $("#error-message").textContent = error.message || "잠시 후 다시 접속해 주세요.";
        show("#error-state");
      }
    }
  }

  $("#application-form")?.addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const button = $("#submit-button");
    const values = new FormData(form);
    const payload = {
      nickname: values.get("nickname"),
      discord_username: values.get("discord_username"),
      motivation: values.get("motivation"),
      experience: values.get("experience"),
      availability: values.get("availability"),
      scenario: values.get("scenario"),
      improvements: values.get("improvements"),
      commitment: values.get("commitment") === "on"
    };
    button.disabled = true;
    button.textContent = "제출 중…";
    try {
      await invoke({ action: "submit", token, payload });
      form.reset();
      show("#success-state");
    } catch (error) {
      alert(error.message || "지원서를 제출하지 못했습니다.");
      if (/종료|제출|만료/.test(error.message)) show("#closed-state");
      else {
        button.disabled = false;
        button.textContent = "지원서 제출하기";
      }
    }
  });

  init();
})();