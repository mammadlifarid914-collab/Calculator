const displayEl = document.getElementById('display');
const historyEl = document.getElementById('history');
const SYMBOL = { '+': '+', '-': '−', '*': '×', '/': '÷' };

let cur = '0';        
let prev = null;      
let op = null;       
let awaiting = false;  
let done = false;    
let error = false;

 
function calculate(a, b, o) {
  let r;
  if (o === '+') r = a + b;
  else if (o === '-') r = a - b;
  else if (o === '*') r = a * b;
  else if (o === '/') { if (b === 0) return null; r = a / b; }
  r = Number(r.toPrecision(12));       
  return r;
}
function toStr(n) {
  if (Math.abs(n) >= 1e15 || (n !== 0 && Math.abs(n) < 1e-9)) return n.toExponential(6);
  return String(n);
}
 
function format(s) {
  if (s.includes('e')) return s;
  const neg = s.startsWith('-');
  const [i, d] = s.replace('-', '').split('.');
  const int = i.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return (neg ? '-' : '') + int + (d !== undefined ? '.' + d : '');
}
function render() {
  displayEl.textContent = error ? 'Xəta' : format(cur);
  historyEl.textContent = (!error && op && prev !== null) ? format(toStr(prev)) + ' ' + SYMBOL[op] : '';
  displayEl.style.fontSize = '';
  let size = parseFloat(getComputedStyle(displayEl).fontSize);
  while (displayEl.scrollWidth > displayEl.clientWidth && size > 16) {
    size -= 2;
    displayEl.style.fontSize = size + 'px';
  }
}
 
function reset() { cur = '0'; prev = null; op = null; awaiting = false; done = false; error = false; render(); }

function inputNum(d) {
  if (error) reset();
  if (done) { cur = '0'; done = false; }
  if (awaiting) { cur = '0'; awaiting = false; }
  if (cur.replace(/[-.]/g, '').length >= 15) return;
  cur = cur === '0' ? d : cur + d;
  render();
}
function inputDot() {
  if (error) reset();
  if (done) { cur = '0'; done = false; }
  if (awaiting) { cur = '0'; awaiting = false; }
  if (!cur.includes('.')) cur += '.';
  render();
}
function inputOp(o) {
  if (error) return;
  if (op && awaiting) { op = o; render(); return; }       
  if (op && prev !== null) {                               
    const r = calculate(prev, parseFloat(cur), op);
    if (r === null) { error = true; prev = null; op = null; render(); return; }
    cur = toStr(r);
  }
  prev = parseFloat(cur);
  op = o; awaiting = true; done = false;
  render();
}
function equals() {
  if (error || !op || prev === null) return;
  const r = calculate(prev, parseFloat(cur), op);
  if (r === null) { error = true; } else { cur = toStr(r); }
  prev = null; op = null; awaiting = false; done = true;
  render();
}
function del() {
  if (error) { reset(); return; }
  if (awaiting || done) return;
  cur = cur.length > 1 ? cur.slice(0, -1) : '0';
  if (cur === '-' ) cur = '0';
  render();
}
 
document.getElementById('keys').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.num !== undefined) inputNum(b.dataset.num);
  else if (b.dataset.op) inputOp(b.dataset.op);
  else if (b.dataset.action === 'dot') inputDot();
  else if (b.dataset.action === 'del') del();
  else if (b.dataset.action === 'reset') reset();
  else if (b.dataset.action === 'equals') equals();
});
 
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key;
  let sel = null;
  if (/^[0-9]$/.test(k)) { inputNum(k); sel = `[data-num="${k}"]`; }
  else if (k === '.' || k === ',') { inputDot(); sel = '[data-action="dot"]'; }
  else if (['+', '-', '*', '/'].includes(k)) { e.preventDefault(); inputOp(k); sel = `[data-op="${k}"]`; }
  else if (k.toLowerCase() === 'x') { inputOp('*'); sel = '[data-op="*"]'; }
  else if (k === 'Enter' || k === '=') { e.preventDefault(); equals(); sel = '[data-action="equals"]'; }
  else if (k === 'Backspace') { del(); sel = '[data-action="del"]'; }
  else if (k === 'Escape' || k === 'Delete') { reset(); sel = '[data-action="reset"]'; }
  if (sel) {
    const btn = document.querySelector(sel);
    btn.classList.add('pressed');
    setTimeout(() => btn.classList.remove('pressed'), 110);
  }
});

 
const root = document.documentElement;
function setTheme(n) {
  root.dataset.theme = n;
  document.querySelectorAll('[data-theme-btn]').forEach(b =>
    b.setAttribute('aria-checked', String(b.dataset.themeBtn === String(n))));
  try { localStorage.setItem('calc-theme', n); } catch (err) {}
}
document.querySelectorAll('[data-theme-btn]').forEach(b =>
  b.addEventListener('click', () => setTheme(b.dataset.themeBtn)));

let saved = '1';
try { saved = localStorage.getItem('calc-theme') || '1'; } catch (err) {}
setTheme(['1', '2', '3'].includes(saved) ? saved : '1');
window.addEventListener('resize', render);
render();
