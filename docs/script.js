// วางลิงก์ CSV จาก "เผยแพร่ไปยังเว็บ" ของแท็บ public ตรงนี้ (ลิงก์ลงท้ายด้วย output=csv)
var CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vSJOBuDS1ecWhs-fbiy_Z7YI72ZJLvKxIz1JfjjGLP8gBo4kpxDIHjI3HO2sKMH5mb1cYtR7AwbSSsc/pub?gid=193035834&single=true&output=csv";
var REFRESH_MS = 60000;

(function () {
  var MONTHS = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
  var $ = function (id) { return document.getElementById(id); };
  var people = [], hasData = false;

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function setLive(s, t) { $("live").dataset.state = s; $("live-text").textContent = t; }

  // เวลาในชีตเป็นข้อความ dd/MM/yyyy, HH:mm:ss (เวลาไทยอยู่แล้ว)
  function whenText(s) {
    var m = /(\d{1,2})\/(\d{1,2})\/(\d{4}),?\s*(\d{1,2}):(\d{2})/.exec(String(s));
    if (!m) return "";
    return +m[1] + " " + MONTHS[+m[2] - 1] + " " + pad(+m[4]) + ":" + m[5];
  }
  function clock(ms) {
    var d = new Date(ms + 7 * 3600 * 1000);
    return pad(d.getUTCHours()) + ":" + pad(d.getUTCMinutes()) + ":" + pad(d.getUTCSeconds());
  }

  function renderList() {
    var q = $("q").value.trim().toLowerCase(), ol = $("people"), shown = 0;
    ol.textContent = "";
    for (var i = people.length - 1; i >= 0; i--) {
      var p = people[i];
      if (q && String(p.name).toLowerCase().indexOf(q) === -1) continue;
      shown++;
      var li = document.createElement("li");
      var no = document.createElement("span"); no.className = "no"; no.textContent = pad(i + 1);
      var nm = document.createElement("span"); nm.className = "nm";
      var dot = document.createElement("span"); dot.className = "ok" + (p.paid ? "" : " none");
      dot.title = p.paid ? "แนบสลิปแล้ว" : "ยังไม่แนบสลิป";
      nm.appendChild(dot); nm.appendChild(document.createTextNode(String(p.name)));
      var tm = document.createElement("span"); tm.className = "tm"; tm.textContent = whenText(p.time);
      li.appendChild(no); li.appendChild(nm); li.appendChild(tm);
      ol.appendChild(li);
    }
    var msg = $("msg");
    if (!hasData) return;
    if (!people.length) { msg.textContent = "ยังไม่มีผู้ลงทะเบียน"; msg.hidden = false; }
    else if (!shown) { msg.textContent = "ไม่พบชื่อที่ค้นหา"; msg.hidden = false; }
    else msg.hidden = true;
  }

  function render(data) {
    people = Array.isArray(data.people) ? data.people : [];
    hasData = true;
    $("total").textContent = people.length;
    var paid = people.filter(function (p) { return p.paid; }).length;
    $("paid").textContent = paid + " / " + people.length;
    $("latest").textContent = people.length ? whenText(people[people.length - 1].time) || "–" : "–";
    renderList();
    var ideas = Array.isArray(data.ideas) ? data.ideas : [];
    var ul = $("ideas"); ul.textContent = "";
    $("ideas-sec").hidden = !ideas.length;
    ideas.forEach(function (it) {
      var li = document.createElement("li");
      li.appendChild(document.createTextNode(String(it.text)));
      var s = document.createElement("small"); s.textContent = "โดย " + it.by;
      li.appendChild(s); ul.appendChild(li);
    });
    setLive("ok", "สด · อัปเดต " + clock(Date.now()));
  }

  function fail(text) {
    if (hasData) { setLive("stale", "ข้อมูลอาจไม่ใหม่"); return; }
    setLive("idle", "ยังไม่มีข้อมูล");
    $("msg").hidden = false; $("msg").textContent = text;
  }

  function parseCsv(text) {
    var rows = [], row = [], cell = "", q = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; }
        else cell += c;
      } else if (c === '"') q = true;
      else if (c === ",") { row.push(cell); cell = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(cell); cell = ""; rows.push(row); row = [];
      } else cell += c;
    }
    if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }
  function fromCsv(text) {
    var rows = parseCsv(text).slice(1), people = [], ideas = [];
    rows.forEach(function (r) {
      var name = String(r[1] || "").trim();
      if (!name) return;
      people.push({ name: name, time: String(r[0] || ""), paid: String(r[2] || "").trim() === "1" });
      var idea = String(r[3] || "").trim();
      if (idea) ideas.push({ text: idea, by: name });
    });
    return { people: people, ideas: ideas };
  }

  var busy = false;
  function load() {
    if (busy) return;
    if (!CSV_URL) { fail("ยังไม่ได้ตั้งค่าลิงก์ข้อมูล (CSV_URL)"); return; }
    busy = true;
    fetch(CSV_URL + (CSV_URL.indexOf("?") === -1 ? "?" : "&") + "_=" + Date.now(), { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.text(); })
      .then(function (t) { render(fromCsv(t)); })
      .catch(function () { fail("โหลดข้อมูลไม่สำเร็จ ลองรีเฟรชหน้านี้อีกครั้ง"); })
      .then(function () { busy = false; });
  }

  $("q").addEventListener("input", renderList);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) load(); });
  load();
  setInterval(function () { if (!document.hidden) load(); }, REFRESH_MS);
})();
