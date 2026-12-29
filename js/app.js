import { auth, db } from "./firebase-init.js";
import { signInAnonymously, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  doc, getDoc, writeBatch, onSnapshot, collection, query, where, serverTimestamp, increment
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { SCHEDULE } from "./schedule.js";

const $ = (s) => document.querySelector(s);
const MAX_HEARTS = 3;

let uid = null;
let me = null;                       // { nickname, gender, sent }
let users = new Map();               // id -> { nickname, gender }
let state = { current: 0, reveal: false };
let sentTo = new Set();              // 내가 보낸 대상
let receivedFrom = new Set();        // 공개 후: 나에게 보낸 사람
let myCount = 0;                     // 받은 하트 수
let started = false;
let receivedUnsub = null;

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

/* ---------- 인증 / 입장 ---------- */
onAuthStateChanged(auth, async (u) => {
  if (!u) { await signInAnonymously(auth); return; }
  uid = u.uid;
  const snap = await getDoc(doc(db, "users", uid));
  if (snap.exists()) { me = snap.data(); startMain(); }
  else $("#entry").classList.remove("hidden");
});

$("#entryBtn").addEventListener("click", async () => {
  const nick = $("#nick").value.trim();
  const g = document.querySelector("input[name=gender]:checked");
  const err = $("#entryErr");
  err.textContent = "";
  if (!nick || nick.length > 10) { err.textContent = "닉네임을 1~10자로 입력해 주세요."; return; }
  if (/[\/\\.#$\[\]]/.test(nick)) { err.textContent = "닉네임에 / \\ . # $ [ ] 는 쓸 수 없어요."; return; }
  if (!g) { err.textContent = "성별을 선택해 주세요."; return; }
  $("#entryBtn").disabled = true;
  try {
    const b = writeBatch(db);
    b.set(doc(db, "nicknames", nick.toLowerCase()), { uid });
    b.set(doc(db, "users", uid), { nickname: nick, gender: g.value, sent: 0, createdAt: serverTimestamp() });
    await b.commit();
    me = { nickname: nick, gender: g.value, sent: 0 };
    $("#entry").classList.add("hidden");
    startMain();
  } catch (e) {
    err.textContent = "이미 사용 중인 닉네임이거나 등록에 실패했어요. 다른 닉네임으로 다시 시도해 주세요.";
    $("#entryBtn").disabled = false;
  }
});

/* ---------- 메인 ---------- */
function startMain() {
  if (started) return;
  started = true;
  $("#main").classList.remove("hidden");
  $("#nav").classList.remove("hidden");

  onSnapshot(doc(db, "config", "state"), (s) => {
    if (s.exists()) state = { current: 0, reveal: false, ...s.data() };
    if (state.reveal && !receivedUnsub) subscribeReceived();
    renderAll();
  });
  onSnapshot(doc(db, "users", uid), (s) => { if (s.exists()) { me = s.data(); renderAll(); } });
  onSnapshot(collection(db, "users"), (s) => {
    users = new Map();
    s.forEach((d) => users.set(d.id, d.data()));
    renderAll();
  });
  onSnapshot(query(collection(db, "hearts"), where("from", "==", uid)), (s) => {
    sentTo = new Set(s.docs.map((d) => d.data().to));
    renderAll();
  });
  onSnapshot(doc(db, "counts", uid), (s) => {
    myCount = s.exists() ? s.data().n : 0;
    renderAll();
  });
}

function subscribeReceived() {
  receivedUnsub = onSnapshot(query(collection(db, "hearts"), where("to", "==", uid)), (s) => {
    receivedFrom = new Set(s.docs.map((d) => d.data().from));
    renderAll();
  });
}

document.querySelectorAll(".nav button").forEach((b) =>
  b.addEventListener("click", () => {
    document.querySelectorAll(".nav button").forEach((x) => x.classList.toggle("on", x === b));
    ["Schedule", "Heart", "Result"].forEach((t) =>
      $("#tab" + t).classList.toggle("hidden", t !== b.dataset.tab));
  })
);

function renderAll() {
  if (!me) return;
  const remain = MAX_HEARTS - (me.sent || 0);
  $("#who").textContent = me.nickname + (me.gender === "M" ? " · 남" : " · 여");
  $("#remain").textContent = "남은 하트 " + remain;
  renderSchedule();
  renderHearts(remain);
  renderResult();
}

function renderSchedule() {
  const box = $("#tabSchedule");
  box.replaceChildren();
  let lastPart = null;
  SCHEDULE.forEach((it, i) => {
    if (it.part !== lastPart) { box.append(el("div", "part", it.part === "OPENING" ? "OPENING" : it.part)); lastPart = it.part; }
    const c = el("div", "card item" + (i === state.current ? " now" : i < state.current ? " done" : ""));
    if (it.time) c.append(el("div", "t", it.time));
    const h = el("h3", null, it.title);
    if (i === state.current) h.append(el("span", "badge", "지금"));
    c.append(h);
    if (it.desc.length) {
      const ul = el("ul");
      it.desc.forEach((d) => ul.append(el("li", null, d)));
      c.append(ul);
    }
    if (it.items) c.append(el("div", "kit", "준비물: " + it.items));
    box.append(c);
  });
}

function renderHearts(remain) {
  $("#heartIcons").textContent = "♥".repeat(remain) + "♡".repeat(MAX_HEARTS - remain);
  const box = $("#candidates");
  box.replaceChildren(el("h2", null, me.gender === "M" ? "여성 참가자" : "남성 참가자"));
  const list = [...users.entries()]
    .filter(([id, u]) => id !== uid && u.gender !== me.gender)
    .sort((a, b) => a[1].nickname.localeCompare(b[1].nickname, "ko"));
  if (!list.length) box.append(el("p", "sub", "아직 입장한 이성 참가자가 없어요."));
  list.forEach(([id, u]) => {
    const row = el("div", "row");
    row.append(el("span", null, u.nickname));
    const btn = el("button", null, sentTo.has(id) ? "보냄 ♥" : "하트 보내기");
    btn.disabled = sentTo.has(id) || remain <= 0;
    btn.addEventListener("click", () => sendHeart(id, u.nickname));
    row.append(btn);
    box.append(row);
  });
}

async function sendHeart(toId, name) {
  if (!confirm(name + " 님에게 하트를 보낼까요?\n보낸 후에는 취소·변경할 수 없어요.")) return;
  try {
    const b = writeBatch(db);
    b.set(doc(db, "hearts", uid + "_" + toId), { from: uid, to: toId, createdAt: serverTimestamp() });
    b.update(doc(db, "users", uid), { sent: increment(1) });
    b.set(doc(db, "counts", toId), { n: increment(1) });
    await b.commit();
  } catch (e) {
    alert("하트를 보내지 못했어요. 이미 보냈거나 남은 하트가 없을 수 있어요.");
  }
}

function renderResult() {
  const box = $("#tabResult");
  box.replaceChildren();
  const head = el("div", "card");
  head.append(el("h2", null, "받은 하트"), el("div", "big", String(myCount)));
  if (!state.reveal) {
    head.append(el("p", "sub", "누가 보냈는지는 2부에서 공개돼요."));
    box.append(head);
    return;
  }
  box.append(head);

  const matches = [...sentTo].filter((id) => receivedFrom.has(id));
  const m = el("div", "card match");
  m.append(el("h2", null, "💞 매칭"));
  if (!matches.length) m.append(el("p", "sub", "서로 하트를 보낸 사람이 아직 없어요."));
  matches.forEach((id) => m.append(el("div", "row", (users.get(id) || {}).nickname || "알 수 없음")));
  box.append(m);

  const r = el("div", "card");
  r.append(el("h2", null, "나에게 하트를 보낸 사람"));
  if (!receivedFrom.size) r.append(el("p", "sub", "아직 없어요."));
  [...receivedFrom].forEach((id) => r.append(el("div", "row", (users.get(id) || {}).nickname || "알 수 없음")));
  box.append(r);

  const s = el("div", "card");
  s.append(el("h2", null, "내가 보낸 하트"));
  if (!sentTo.size) s.append(el("p", "sub", "보낸 하트가 없어요."));
  [...sentTo].forEach((id) => s.append(el("div", "row", (users.get(id) || {}).nickname || "알 수 없음")));
  box.append(s);
}
