// Simple raffle spinner behavior
const namesInput = document.getElementById("namesInput");
const loadBtn = document.getElementById("loadBtn");
const addSample = document.getElementById("addSample");
const clearBtn = document.getElementById("clearBtn");
const listEl = document.getElementById("list");
const countEl = document.getElementById("count");
const nameEl = document.getElementById("name");
const spinner = document.getElementById("spinner");
const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");
const autoPickBtn = document.getElementById("autoPickBtn");
const winnerBox = document.getElementById("winnerBox");
const overlay = document.getElementById("winnerOverlay");
const overlayName = document.getElementById("winnerOverlayName");
const closeOverlayBtn = document.getElementById("closeOverlayBtn");

let names = [];
let spinning = false;
let _timeout = null;

// Render participants list
function renderList() {
  listEl.innerHTML = "";
  names.forEach((n, i) => {
    const li = document.createElement("li");
    li.textContent = n;
    const rm = document.createElement("button");
    rm.className = "rm";
    rm.textContent = "✕";
    rm.onclick = () => {
      names.splice(i, 1);
      renderList();
    };
    li.appendChild(rm);
    listEl.appendChild(li);
  });
  countEl.textContent = names.length;
}

// Normalize input from textarea
function normalizeInput(text) {
  if (!text) return [];
  return text
    .split(/\n|,/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function pickRandomIndex() {
  if (names.length === 0) return -1;
  return Math.floor(Math.random() * names.length);
}


// Button actions
loadBtn.onclick = () => {
  const parsed = normalizeInput(namesInput.value);
  if (parsed.length) {
    names = [...new Set(names.concat(parsed))];
    renderList();
    namesInput.value = "";
  }
};

addSample.onclick = () => {
  const sample = ["Joshua", "Samuel", "Kizzy", "Gift", "Fred"];
  names = [...new Set(names.concat(sample))];
  renderList();
};

clearBtn.onclick = () => {
  names = [];
  renderList();
  winnerBox.style.display = "none";
  nameEl.textContent = "— ready —";
};

// Pick a random name
function pickRandom() {
  if (names.length === 0) return null;
  return names[Math.floor(Math.random() * names.length)];
}

// Spinner
function startSpin() {
  if (spinning || names.length === 0) return;

  spinning = true;
  winnerBox.style.display = "none";
  spinner.classList.add("spinning");

  let elapsed = 0;
  const duration = 3000 + Math.random() * 3500;
  let interval = 40;
  let currentIndex = -1;

  function step() {
    if (!spinning) return;

    // pick index instead of value
    currentIndex = pickRandomIndex();
    nameEl.textContent = names[currentIndex];

    const t = elapsed / duration;
    interval = 40 + Math.pow(t, 1.8) * 900;
    elapsed += interval;

    if (elapsed >= duration) {
      spinning = false;
      spinner.classList.remove("spinning");
      showWinnerByIndex(currentIndex);
      return;
    }

    _timeout = setTimeout(step, interval);
  }

  step();
}


function stopSpinEarly() {
  if (!spinning) return;
  spinning = false;
  clearTimeout(_timeout);
  spinner.classList.remove("spinning");
  showWinnerByIndex(names.indexOf(nameEl.textContent));
}


function autoPick() {
  if (names.length === 0) return;
  const idx = pickRandomIndex();
  nameEl.textContent = names[idx];
  showWinnerByIndex(idx);
}


// // Show winner & overlay
// function showWinner(w) {
//   winnerBox.style.display = "block";
//   winnerBox.textContent = w ? `🎉 Congratulations: ${w}! 🎉` : "No participants";

//   overlayName.textContent = w ? `🎉 Congratulations: \n ${w}! 🎉` : "No participants";
//   overlay.style.display = "flex";
//   overlay.style.opacity = 1;


// celebrate(); // confetti
// }


 
function showWinnerByIndex(idx) {
  const w = names[idx];

  winnerBox.style.display = "block";
  winnerBox.textContent = w ? `🎉 Congratulations: ${w}! 🎉` : "No participants";

  overlayName.innerHTML = w
    ? `<span>🎉 Congratulations 🎉</span><br><span style="font-size:1.5em; font-weight:800">${w}!</span>`
    : "No participants";

  overlay.style.display = "flex";
  overlay.style.opacity = 1;

  // REMOVE WINNER BY INDEX (100% accurate)
  if (idx > -1) {
    names.splice(idx, 1);
    renderList();
  }

  celebrate();
}



// Confetti animation
function celebrate() {
  const confettiWrapper = document.getElementById("confetti-wrapper");
  confettiWrapper.style.display = "block";
  const confettiCount = 150;
  const colors = ["#ff0a54","#ff477e","#ff7096","#ff85a1","#fbb1b9","#f9bec7"];

  for (let i = 0; i < confettiCount; i++) {
    const confetti = document.createElement("div");
    confetti.style.position = "absolute";
    confetti.style.width = "8px";
    confetti.style.height = "8px";
    confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    confetti.style.top = "0px";
    confetti.style.left = Math.random() * window.innerWidth + "px";
    confetti.style.opacity = Math.random() + 0.5;
    confetti.style.borderRadius = "50%";
    confettiWrapper.appendChild(confetti);

    const fallDuration = 2000 + Math.random() * 2000;
    confetti.animate(
      [{ transform: `translateY(0px) rotate(0deg)` }, { transform: `translateY(${window.innerHeight + 50}px) rotate(${Math.random() * 720}deg)` }],
      { duration: fallDuration, iterations: 1, easing: "ease-out" }
    );

    setTimeout(() => confetti.remove(), fallDuration);
  }

  setTimeout(() => { confettiWrapper.style.display = "none"; }, 4000);
}

// Event listeners
startBtn.onclick = startSpin;
stopBtn.onclick = stopSpinEarly;
autoPickBtn.onclick = autoPick;

listEl.addEventListener("dblclick", (e) => {
  const li = e.target.closest("li");
  if (!li) return;
  const idx = Array.from(listEl.children).indexOf(li);
  if (idx >= 0) {
    names.splice(idx, 1);
    renderList();
  }
});

namesInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) loadBtn.click();
});

// Theme toggle
const themeBtn = document.getElementById("themeToggle");
if (localStorage.getItem("theme") === "dark") {
  document.documentElement.classList.add("dark");
  themeBtn.textContent = "☀️ Light Mode";
}
themeBtn.onclick = () => {
  document.documentElement.classList.toggle("dark");
  const isDark = document.documentElement.classList.contains("dark");
  themeBtn.textContent = isDark ? "☀️ Light Mode" : "🌙 Dark Mode";
  localStorage.setItem("theme", isDark ? "dark" : "light");
};

// Overlay close button
closeOverlayBtn.onclick = () => {
  overlay.style.opacity = 0;
  setTimeout(() => (overlay.style.display = "none"), 300);
};

// Init
renderList();
