const $ = (id) => document.getElementById(id);

function getLang(){
  return localStorage.getItem("lang") || "en";
}
function setLang(lang){
  localStorage.setItem("lang", lang);
}

function t(key){
  const lang = getLang();
  return (window.I18N?.[lang]?.[key]) ?? (window.I18N?.en?.[key]) ?? key;
}

function applyI18N(){
  const lang = getLang();
  document.documentElement.lang = lang;

  // text nodes
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n");
    el.textContent = t(key);
  });

  // placeholders
  document.querySelectorAll("[data-i18n-ph]").forEach(el => {
    const key = el.getAttribute("data-i18n-ph");
    el.setAttribute("placeholder", t(key));
  });

  // Special: <title>
  const titleEl = document.querySelector("title[data-i18n]");
  if(titleEl) titleEl.textContent = t(titleEl.getAttribute("data-i18n"));

  // Special: option labels that are i18n-ed
  document.querySelectorAll("option[data-i18n]").forEach(opt => {
    const key = opt.getAttribute("data-i18n");
    opt.textContent = t(key);
  });
}

function setStatus(msgKey){
  $("status").textContent = msgKey ? t(msgKey) : "";
}

function switchTab(tab){
  document.querySelectorAll(".tab").forEach(b => b.classList.remove("active"));
  document.querySelectorAll(".panel").forEach(p => p.classList.remove("active"));

  document.querySelector(`.tab[data-tab="${tab}"]`).classList.add("active");
  document.querySelector(`#tab-${tab}`).classList.add("active");
  setStatus("");
}

document.querySelectorAll(".tab").forEach(btn => {
  btn.addEventListener("click", () => switchTab(btn.dataset.tab));
});

function fmtDT(val){
  if(!val) return "";
  const d = new Date(val);
  if(Number.isNaN(d.getTime())) return val;
  const pad = (n) => String(n).padStart(2,"0");
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function nonEmpty(labelKey, value){
  const label = t(labelKey);
  return value ? `${label}: ${value}` : `${label}: -`;
}

function generateParam(){
  const lines = [];
  lines.push(langHeader("param"));
  lines.push(nonEmpty("p_site", $("p_site").value));
  lines.push(nonEmpty("p_eq", $("p_eq").value.trim()));
  lines.push(nonEmpty("p_machine", $("p_machine").value.trim()));
  lines.push(nonEmpty("p_unit", $("p_unit").value.trim()));
  lines.push(nonEmpty("p_assy", $("p_assy").value.trim()));
  lines.push(nonEmpty("p_time", fmtDT($("p_time").value)));
  lines.push(nonEmpty("p_by", $("p_by").value.trim()));
  lines.push(nonEmpty("p_param", $("p_param").value.trim()));
  lines.push(nonEmpty("p_prev", $("p_prev").value.trim()));
  lines.push(nonEmpty("p_new", $("p_new").value.trim()));
  // reason uses same key label
  const reasonLabel = t("p_reason");
  const reasonVal = $("p_reason").value.trim();
  lines.push(reasonVal ? `${reasonLabel}: ${reasonVal}` : `${reasonLabel}: -`);
  lines.push("");
  return lines.join("\n");
}

function generateDown(){
  const lines = [];
  lines.push(langHeader("down"));
  // Note: d_type values are fixed codes; only "Production Prep" label is translated in select
  lines.push(nonEmpty("d_type", $("d_type").value));
  lines.push(nonEmpty("d_site", $("d_site").value));
  lines.push(nonEmpty("d_eq", $("d_eq").value.trim()));
  lines.push(nonEmpty("d_machine", $("d_machine").value.trim()));
  lines.push(nonEmpty("d_unit", $("d_unit").value.trim()));
  lines.push(nonEmpty("d_assy", $("d_assy").value.trim()));
  lines.push(nonEmpty("d_occ", fmtDT($("d_occ").value)));
  lines.push(nonEmpty("d_done", fmtDT($("d_done").value)));
  lines.push(nonEmpty("d_op", $("d_op").value.trim()));
  lines.push(nonEmpty("d_issue", $("d_issue").value.trim()));
  lines.push(nonEmpty("d_cause", $("d_cause").value.trim()));
  lines.push(nonEmpty("d_action", $("d_action").value.trim()));
  lines.push("");
  return lines.join("\n");
}

function langHeader(kind){
  const lang = getLang();
  if(kind === "param"){
    return lang === "ko" ? "[파라미터·IP 변경]" : "[Parameter/IP Change]";
  }
  return lang === "ko" ? "[부동]" : "[Downtime]";
}

// Language selector
const langSelect = $("langSelect");
langSelect.value = getLang();
langSelect.addEventListener("change", () => {
  setLang(langSelect.value);
  applyI18N();
  setStatus("");
});

// Init
applyI18N();

$("btnParam").addEventListener("click", () => {
  const out = $("out");
  out.value = generateParam() + out.value;
  setStatus("status_generated");
});

$("btnDown").addEventListener("click", () => {
  const out = $("out");
  out.value = generateDown() + out.value;
  setStatus("status_generated");
});

$("btnClear").addEventListener("click", () => {
  $("out").value = "";
  setStatus("status_cleared");
});

$("btnCopy").addEventListener("click", async () => {
  const text = $("out").value.trim();
  if(!text){
    setStatus("status_empty");
    return;
  }
  try{
    await navigator.clipboard.writeText(text);
    setStatus("status_copied");
  }catch(e){
    $("out").focus();
    $("out").select();
    document.execCommand("copy");
    setStatus("status_copied");
  }
});
