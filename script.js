const birthdays = {
  "1-27": "🎉 Aniversário do Vini",
  "1-2": "🎂 Aniversário da Duda",
  "2-6": "🎈 Aniversário do Pedro",
  "2-14": "💖 Dia dos Namorados",
  "3-8": "🌸 Dia Internacional da Mulher",
  "3-5": "🎉 Aniversário da Alice",
  "4-25": "🎂 Aniversário da Rose",
  "4-21": "📜 Tiradentes",
  "5-1": "💼 Dia do Trabalhador / 🎉 Aniversário Knak",
  "6-12": "❤️ Dia dos Namorados (Brasil)",
  "6-25": "🎂 Aniversário da Valentina",
  "7-10": "🎉 Aniversário do Nick",
  "7-20": "🤝 Dia do Amigo",
  "8-5": "🎈 Aniversário da Josa",
  "8-11": "👨 Dia dos Pais",
  "9-5": "🎂 Aniversário do Caetano",
  "10-12": "🎁 Dia das Crianças",
  "10-31": "🎃 Halloween",
  "11-2": "🕊️ Finados",
  "12-25": "🎄 Natal",
  "12-31": "🎆 Ano Novo",
  "1-1": "🌟 Confraternização Universal",
  "4-12": "✈️ Dia do Astronauta",
  "9-7": "🇧🇷 Independência do Brasil",
};

let currentDate = new Date();
let notes = {};

function normalizeKey(month, day) {
  return `${parseInt(month)}-${parseInt(day)}`;
}

function loadNotes() {
  const stored = localStorage.getItem("interactive_calendar_notes");
  if (stored) {
    try {
      notes = JSON.parse(stored);
    } catch (e) {
      notes = {};
    }
  } else {
    notes = {};
  }
}

function saveNotesToLocal() {
  localStorage.setItem("interactive_calendar_notes", JSON.stringify(notes));
}

function getNoteKey(year, month, day) {
  return `${year}-${parseInt(month) + 1}-${parseInt(day)}`;
}

function getEventForDate(month, day) {
  const key = normalizeKey(month + 1, day);
  return birthdays[key] || null;
}

function renderWeekdays() {
  const weekContainer = document.getElementById("weekdaysHeader");
  if (!weekContainer) return;
  weekContainer.innerHTML = "";
  const weekDays = ["DOM", "SEG", "TER", "QUA", "QUI", "SEX", "SÁB"];
  for (let dayName of weekDays) {
    const div = document.createElement("div");
    div.classList.add("weekday");
    div.innerText = dayName;
    weekContainer.appendChild(div);
  }
}

function renderCalendar() {
  const calendarDiv = document.getElementById("calendar");
  if (!calendarDiv) return;
  calendarDiv.innerHTML = "";

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayIndex = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthNames = [
    "Janeiro",
    "Fevereiro",
    "Março",
    "Abril",
    "Maio",
    "Junho",
    "Julho",
    "Agosto",
    "Setembro",
    "Outubro",
    "Novembro",
    "Dezembro",
  ];

  document.getElementById(
    "monthYear"
  ).innerText = `${monthNames[month]} ${year}`;

  for (let i = 0; i < firstDayIndex; i++) {
    const emptyDiv = document.createElement("div");
    emptyDiv.style.visibility = "hidden";
    emptyDiv.style.pointerEvents = "none";
    emptyDiv.classList.add("day");
    emptyDiv.innerText = "";
    calendarDiv.appendChild(emptyDiv);
  }

  const today = new Date();
  const todayYear = today.getFullYear();
  const todayMonth = today.getMonth();
  const todayDate = today.getDate();

  for (let d = 1; d <= daysInMonth; d++) {
    const dayDiv = document.createElement("div");
    dayDiv.classList.add("day");
    dayDiv.innerText = d;

    const eventText = getEventForDate(month, d);
    if (eventText) {
      dayDiv.classList.add("birthday");
      dayDiv.title = eventText;
    }

    if (d === todayDate && month === todayMonth && year === todayYear) {
      dayDiv.classList.add("today");
      dayDiv.title = "Hoje";
    }

    const noteKey = getNoteKey(year, month, d);
    if (notes[noteKey] && notes[noteKey].trim() !== "") {
      const mark = document.createElement("span");
      mark.className = "note-dot";
      mark.innerText = "📝";
      dayDiv.appendChild(mark);
    }

    dayDiv.onclick = (function (dayNumber, monthIndex, yearVal) {
      return function () {
        openPopup(dayNumber, monthIndex, yearVal);
      };
    })(d, month, year);

    calendarDiv.appendChild(dayDiv);
  }
}

function openPopup(day, month, year) {
  const overlay = document.getElementById("popupOverlay");
  const titleElem = document.getElementById("popup-title");
  const textElem = document.getElementById("popup-text");
  const noteTextarea = document.getElementById("noteInput");

  const monthNamesShort = [
    "Janeiro",
    "Fevereiro",
    "Março",
    "Abril",
    "Maio",
    "Junho",
    "Julho",
    "Agosto",
    "Setembro",
    "Outubro",
    "Novembro",
    "Dezembro",
  ];
  const monthName = monthNamesShort[month];
  titleElem.innerHTML = `📅 ${day} de ${monthName} · ${year}`;

  const eventMessage = getEventForDate(month, day);
  if (eventMessage) {
    textElem.innerHTML = `✨ <strong>Evento:</strong> ${eventMessage}`;
  } else {
    textElem.innerHTML = `🔹 Nenhum evento especial neste dia. <br> ✏️ Adicione uma anotação pessoal abaixo.`;
  }

  const noteKey = getNoteKey(year, month, day);
  const savedNote = notes[noteKey] || "";
  noteTextarea.value = savedNote;

  overlay.setAttribute("data-day", day);
  overlay.setAttribute("data-month", month);
  overlay.setAttribute("data-year", year);

  overlay.style.display = "flex";
}

function closePopup() {
  const overlay = document.getElementById("popupOverlay");
  overlay.style.display = "none";
}

function saveNoteAndClose() {
  const overlay = document.getElementById("popupOverlay");
  const day = parseInt(overlay.getAttribute("data-day"));
  const month = parseInt(overlay.getAttribute("data-month"));
  const year = parseInt(overlay.getAttribute("data-year"));
  const noteTextarea = document.getElementById("noteInput");
  const newNote = noteTextarea.value.trim();

  const key = getNoteKey(year, month, day);
  if (newNote === "") {
    if (notes[key]) {
      delete notes[key];
      saveNotesToLocal();
      showToast("📝 Anotação removida!", 1500);
    } else {
      showToast("Nada para salvar (campo vazio)", 1200);
    }
  } else {
    notes[key] = newNote;
    saveNotesToLocal();
    showToast("✅ Anotação salva com sucesso!", 1500);
  }

  renderCalendar();
  closePopup();
}

function showToast(message, duration = 1800) {
  let toast = document.getElementById("dynamicToast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "dynamicToast";
    toast.style.position = "fixed";
    toast.style.bottom = "25px";
    toast.style.left = "50%";
    toast.style.transform = "translateX(-50%)";
    toast.style.backgroundColor = "#1f2c33";
    toast.style.color = "#ffcd7e";
    toast.style.padding = "10px 24px";
    toast.style.borderRadius = "60px";
    toast.style.fontWeight = "bold";
    toast.style.fontSize = "0.9rem";
    toast.style.backdropFilter = "blur(8px)";
    toast.style.zIndex = "2000";
    toast.style.border = "1px solid #ffc107";
    toast.style.boxShadow = "0 8px 20px black";
    toast.style.whiteSpace = "nowrap";
    document.body.appendChild(toast);
  }
  toast.innerText = message;
  toast.style.opacity = "1";
  toast.style.display = "block";

  clearTimeout(window.toastTimeout);
  window.toastTimeout = setTimeout(() => {
    toast.style.opacity = "0";
    setTimeout(() => {
      if (toast.parentNode) toast.style.display = "none";
    }, 300);
  }, duration);
}

function prevMonth() {
  currentDate.setMonth(currentDate.getMonth() - 1);
  renderCalendar();
}

function nextMonth() {
  currentDate.setMonth(currentDate.getMonth() + 1);
  renderCalendar();
}

function init() {
  loadNotes();
  renderWeekdays();
  renderCalendar();

  const overlay = document.getElementById("popupOverlay");
  overlay.addEventListener("click", function (e) {
    if (e.target === overlay) {
      closePopup();
    }
  });
}

window.prevMonth = prevMonth;
window.nextMonth = nextMonth;
window.closePopup = closePopup;
window.saveNoteAndClose = saveNoteAndClose;

init();
