import { auth, db } from "./firebase-init.js";
import { signInWithEmailAndPassword, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { doc, getDoc, setDoc, onSnapshot, collection } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { SCHEDULE } from "./schedule.js";

const $ = (s) => document.querySelector(s);
const stateRef = doc(db, "config", "state");
let state = { current: 0, reveal: false };
let users = new Map();
let counts = new Map();
let started = false;

$("#loginBtn").addEventListener("click", async () => {
  $("#loginErr").textContent = "";
  try { await signInWithEmailAndPassword(auth, $("#em").value.trim(), $("#pw").value); }
  catch (e) { $("#loginErr").textContent = "로그인에 실패했어요."; }
});

onAuthStateChanged(auth, async (u) => {
  if (!u || !u.email || started) return;
  started = true;
  $("#login").classList.add("hidden");
  $("#panel").classList.remove("hidden");
  const s = await getDoc(stateRef);
  if (!s.exists()) await setDoc(stateRef, { current: 0, reveal: false });

  onSnapshot(stateRef, (d) => { if (d.exists()) state = d.data(); render(); });
  onSnapshot(collection(db, "users"), (d) => { users = new Map(d.docs.map((x) => [x.id, x.data()])); render(); });
  onSnapshot(collection(db, "counts"), (d) => { counts = new Map(d.docs.map((x) => [x.id, x.data().n])); render(); });
});

const move = (n) => {
  const next = Math.min(SCHEDULE.length - 1, Math.max(0, state.current + n));
  setDoc(stateRef, { current: next }, { merge: true });
};
$("#prev").addEventListener("click", () => move(-1));
$("#next").addEventListener("click", () => move(1));
$("#toggleReveal").addEventListener("click", () => {
  const msg = state.reveal ? "공개를 취소할까요?" : "하트 보낸 사람과 매칭을 모두에게 공개할까요?";
  if (confirm(msg)) setDoc(stateRef, { reveal: !state.reveal }, { merge: true });
});

function render() {
  const it = SCHEDULE[state.current] || SCHEDULE[0];
  $("#now").textContent = `${state.current + 1}/${SCHEDULE.length} · [${it.part}] ${it.title}`;
  $("#revealState").textContent = state.reveal ? "현재: 공개됨" : "현재: 비공개 (받은 개수만 보임)";
  $("#toggleReveal").textContent = state.reveal ? "공개 취소" : "공개하기";
  $("#total").textContent = `(${users.size}명)`;
  const box = $("#people");
  box.replaceChildren();
  [...users.entries()]
    .sort((a, b) => a[1].nickname.localeCompare(b[1].nickname, "ko"))
    .forEach(([id, u]) => {
      const row = document.createElement("div");
      row.className = "row";
      const l = document.createElement("span");
      l.textContent = `${u.nickname} (${u.gender === "M" ? "남" : "여"})`;
      const r = document.createElement("span");
      r.textContent = `받음 ${counts.get(id) || 0} · 보냄 ${u.sent || 0}/3`;
      row.append(l, r);
      box.append(row);
    });
}
