// 날짜별 준비물과 사용자가 만든 분류를 저장합니다.
let dailyLists = {};
let categories = [];
let selectedCategory = "";
let today = new Date();
let selectedDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
let calendarDate = new Date(today.getFullYear(), today.getMonth(), 1);
let isChecklistView = false;

// 타이머 음악 파일을 반복 재생합니다.
let remainingSeconds = 10 * 60;
let timerInterval = null;
let timerMusic = new Audio("music/bensound-hittingmotion.mp3");
timerMusic.loop = true;
timerMusic.preload = "auto";

let calendarGrid = document.getElementById("calendar-grid");
let checklistArea = document.getElementById("checklist-items");
let progressLabel = document.getElementById("progress-label");
let progressBar = document.getElementById("progress-bar");
let checkMessage = document.getElementById("check-message");
let timerDisplay = document.getElementById("timer-display");
let timerMessage = document.getElementById("timer-message");
let timerPanel = document.getElementById("timer-panel");

document.getElementById("previous-month").onclick = function () {
  calendarDate = new Date(calendarDate.getFullYear(), calendarDate.getMonth() - 1, 1);
  selectedDate = new Date(calendarDate.getFullYear(), calendarDate.getMonth(), 1);
  showCalendar();
  showChecklist();
};

document.getElementById("next-month").onclick = function () {
  calendarDate = new Date(calendarDate.getFullYear(), calendarDate.getMonth() + 1, 1);
  selectedDate = new Date(calendarDate.getFullYear(), calendarDate.getMonth(), 1);
  showCalendar();
  showChecklist();
};

document.getElementById("return-calendar").onclick = returnToCalendar;

document.getElementById("add-category").onclick = addCategory;
document.getElementById("delete-category").onclick = deleteCategory;
document.getElementById("item-category").onchange = function () {
  selectedCategory = this.value;
};

document.getElementById("add-item-form").onsubmit = function (event) {
  event.preventDefault();
  let input = document.getElementById("new-item-name");
  let itemName = input.value.trim();
  if (itemName !== "") {
    getSelectedList().push({ name: itemName, checked: false, category: selectedCategory });
    input.value = "";
    showCalendar();
    showChecklist();
    showTodayNotes();
  }
};

document.getElementById("reset-checklist").onclick = resetChecklist;
document.getElementById("start-timer").onclick = startTimer;
document.getElementById("pause-timer").onclick = pauseTimer;
document.getElementById("reset-timer").onclick = resetTimer;
document.getElementById("set-timer").onclick = setTimer;

function dateKey(date) {
  let month = date.getMonth() + 1;
  let day = date.getDate();
  if (month < 10) month = "0" + month;
  if (day < 10) day = "0" + day;
  return date.getFullYear() + "-" + month + "-" + day;
}

function getSelectedList() {
  let key = dateKey(selectedDate);
  if (dailyLists[key] === undefined) dailyLists[key] = [];
  return dailyLists[key];
}

function showCalendar() {
  let year = calendarDate.getFullYear();
  let month = calendarDate.getMonth();
  document.getElementById("calendar-month").textContent = year + "년 " + (month + 1) + "월";

  let firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
  let daysInMonth = new Date(year, month + 1, 0).getDate();
  let totalCells = 42;
  let calendarHTML = "";

  for (let i = 0; i < totalCells; i++) {
    let day = i - firstWeekday + 1;
    if (day < 1 || day > daysInMonth) {
      calendarHTML += "<div class=\"calendar-empty\"></div>";
    } else {
      let thisDate = new Date(year, month, day);
      let key = dateKey(thisDate);
      let dayItems = dailyLists[key] === undefined ? [] : dailyLists[key];
      let dayClass = "calendar-day";
      if (key === dateKey(today)) dayClass += " today";
      let countText = dayItems.length > 0 ? "<small>" + dayItems.length + "개</small>" : "<small>&nbsp;</small>";
      calendarHTML += "<button type=\"button\" class=\"" + dayClass + "\" data-day=\"" + day + "\" aria-label=\"" + year + "년 " + (month + 1) + "월 " + day + "일, 준비물 " + dayItems.length + "개\"><span>" + day + "</span>" + countText + "</button>";
    }
  }

  calendarGrid.innerHTML = calendarHTML;
  let dayButtons = calendarGrid.getElementsByTagName("button");
  for (let i = 0; i < dayButtons.length; i++) {
    dayButtons[i].onclick = function () {
      let chosenDay = Number(dayButtons[i].getAttribute("data-day"));
      selectedDate = new Date(year, month, chosenDay);
      showCalendar();
      showChecklist();
      openChecklistForSelectedDate();
    };
  }
}

function openChecklistForSelectedDate() {
  isChecklistView = true;
  document.getElementById("calendar-view").className = "hidden";
  document.getElementById("checklist-view").className = "checklist-paper";
  document.getElementById("main-content").className = "";
  updateTimerDisplay();
}

function returnToCalendar() {
  isChecklistView = false;
  document.getElementById("calendar-view").className = "";
  document.getElementById("checklist-view").className = "hidden checklist-paper";
  document.getElementById("main-content").className = "calendar-screen";
  updateTimerDisplay();
}

function showChecklist() {
  let selectedYear = selectedDate.getFullYear();
  let selectedMonth = selectedDate.getMonth() + 1;
  let selectedDay = selectedDate.getDate();
  document.getElementById("selected-date-title").textContent = selectedYear + "년 " + selectedMonth + "월 " + selectedDay + "일";

  let currentList = getSelectedList();
  let checklistHTML = "";
  for (let i = 0; i < currentList.length; i++) {
    let checkedClass = currentList[i].checked ? " checked" : "";
    let checkedText = currentList[i].checked ? " checked" : "";
    let categoryText = currentList[i].category === "" ? "" : "<small class=\"item-category\">" + escapeHTML(currentList[i].category) + "</small>";
    checklistHTML += "<div class=\"check-item" + checkedClass + "\"><label><input type=\"checkbox\" data-item=\"" + i + "\"" + checkedText + "><span>" + escapeHTML(currentList[i].name) + "</span>" + categoryText + "</label>";
    checklistHTML += "<button class=\"delete-item\" type=\"button\" data-delete=\"" + i + "\">삭제</button></div>";
  }
  checklistArea.innerHTML = checklistHTML;

  let boxes = checklistArea.getElementsByTagName("input");
  for (let i = 0; i < boxes.length; i++) {
    boxes[i].onchange = function () {
      let itemIndex = Number(boxes[i].getAttribute("data-item"));
      currentList[itemIndex].checked = boxes[i].checked;
      showCalendar();
      showChecklist();
      showTodayNotes();
    };
  }

  let deleteButtons = checklistArea.getElementsByClassName("delete-item");
  for (let i = 0; i < deleteButtons.length; i++) {
    deleteButtons[i].onclick = function () {
      let itemIndex = Number(deleteButtons[i].getAttribute("data-delete"));
      currentList.splice(itemIndex, 1);
      showCalendar();
      showChecklist();
      showTodayNotes();
    };
  }

  updateProgress(currentList);
}

function updateProgress(currentList) {
  let checkedCount = 0;
  for (let i = 0; i < currentList.length; i++) {
    if (currentList[i].checked === true) checkedCount++;
  }
  progressLabel.textContent = checkedCount + " / " + currentList.length + " 챙김";
  progressBar.style.width = currentList.length === 0 ? "0%" : (checkedCount / currentList.length * 100) + "%";

  if (currentList.length === 0) {
    checkMessage.textContent = "이날 등록된 준비물이 없어요. 아래에서 추가해보세요.";
  } else if (checkedCount === currentList.length) {
    checkMessage.textContent = "모두 챙겼어요. 이제 출발해요!";
  } else {
    checkMessage.textContent = "이날 챙길 준비물을 확인해요.";
  }
}

function addCategory() {
  let categoryName = prompt("새 분류 이름을 입력하세요.");
  if (categoryName === null || categoryName.trim() === "") return;
  categoryName = categoryName.trim();
  for (let i = 0; i < categories.length; i++) {
    if (categories[i] === categoryName) {
      alert("이미 있는 분류예요.");
      return;
    }
  }
  categories.push(categoryName);
  selectedCategory = categoryName;
  showCategories();
}

function showCategories() {
  let select = document.getElementById("item-category");
  let optionsHTML = "<option value=\"\">분류 없음</option>";
  for (let i = 0; i < categories.length; i++) {
    optionsHTML += "<option value=\"" + escapeHTML(categories[i]) + "\">" + escapeHTML(categories[i]) + "</option>";
  }
  select.innerHTML = optionsHTML;
  select.value = selectedCategory;
}

function deleteCategory() {
  if (selectedCategory === "") {
    alert("삭제할 분류를 먼저 선택해 주세요.");
    return;
  }
  if (confirm("'" + selectedCategory + "' 분류를 삭제할까요? 기존 준비물에서는 분류만 지워져요.")) {
    let categoryToDelete = selectedCategory;
    for (let i = categories.length - 1; i >= 0; i--) {
      if (categories[i] === categoryToDelete) categories.splice(i, 1);
    }
    for (let date in dailyLists) {
      for (let i = 0; i < dailyLists[date].length; i++) {
        if (dailyLists[date][i].category === categoryToDelete) dailyLists[date][i].category = "";
      }
    }
    selectedCategory = "";
    showCategories();
    showChecklist();
    showTodayNotes();
  }
}

function resetChecklist() {
  let currentList = getSelectedList();
  for (let i = 0; i < currentList.length; i++) currentList[i].checked = false;
  showChecklist();
  showTodayNotes();
}

function showTodayNotes() {
  let todayList = dailyLists[dateKey(today)];
  let notesList = document.getElementById("today-note-list");
  let emptyMessage = document.getElementById("today-note-empty");
  let notesHTML = "";

  if (todayList !== undefined) {
    for (let i = 0; i < todayList.length; i++) {
      let checkedClass = todayList[i].checked ? " class=\"note-checked\"" : "";
      let checkMark = todayList[i].checked ? "완료" : "미완료";
      let categoryText = todayList[i].category === "" ? "" : " <small>· " + escapeHTML(todayList[i].category) + "</small>";
      notesHTML += "<li" + checkedClass + "><span class=\"note-check\">" + checkMark + "</span>" + escapeHTML(todayList[i].name) + categoryText + "</li>";
    }
  }

  notesList.innerHTML = notesHTML;
  emptyMessage.className = todayList !== undefined && todayList.length > 0 ? "today-note-empty hidden" : "today-note-empty";
}

function updateCurrentDateTime() {
  let now = new Date();
  let oldTodayKey = dateKey(today);
  today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let weekdayNames = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];
  let month = now.getMonth() + 1;
  let day = now.getDate();
  let hours = now.getHours();
  let minutes = now.getMinutes();
  if (month < 10) month = "0" + month;
  if (day < 10) day = "0" + day;
  if (hours < 10) hours = "0" + hours;
  if (minutes < 10) minutes = "0" + minutes;

  document.getElementById("current-datetime").textContent = now.getFullYear() + "년 " + month + "월 " + day + "일 " + weekdayNames[now.getDay()] + " " + hours + ":" + minutes;

  if (oldTodayKey !== dateKey(today)) {
    calendarDate = new Date(today.getFullYear(), today.getMonth(), 1);
    showCalendar();
    showTodayNotes();
  }
}

function setTimer() {
  pauseTimer();
  resetMusic();
  let minutes = Number(document.getElementById("minutes-input").value);
  let seconds = Number(document.getElementById("seconds-input").value);
  if (minutes < 0 || minutes > 99 || seconds < 0 || seconds > 59 || (minutes === 0 && seconds === 0)) {
    alert("0분 1초부터 99분 59초까지 설정할 수 있어요.");
    return;
  }
  remainingSeconds = minutes * 60 + seconds;
  updateTimerDisplay();
  timerMessage.textContent = "설정한 시간만큼 준비해요!";
}

function startTimer() {
  if (timerInterval !== null) return;
  if (remainingSeconds === 0) setTimer();
  timerMessage.textContent = "시간이 흐르고 있어요. 서둘러요!";
  timerMusic.play().catch(function () {
    console.log("음원을 재생할 수 없습니다.");
  });
  timerInterval = setInterval(function () {
    if (remainingSeconds > 0) {
      remainingSeconds--;
      updateTimerDisplay();
    }
    if (remainingSeconds === 0) {
      pauseTimer();
      finishTimer();
    }
  }, 1000);
}

function pauseTimer() {
  timerMusic.pause();
  if (timerInterval !== null) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

function resetTimer() {
  pauseTimer();
  resetMusic();
  remainingSeconds = Number(document.getElementById("minutes-input").value) * 60 + Number(document.getElementById("seconds-input").value);
  if (remainingSeconds === 0) remainingSeconds = 10 * 60;
  updateTimerDisplay();
  timerMessage.textContent = "설정한 시간으로 돌아왔어요.";
}

function updateTimerDisplay() {
  let minutes = Math.floor(remainingSeconds / 60);
  let seconds = remainingSeconds % 60;
  let minuteText = minutes < 10 ? "0" + minutes : minutes;
  let secondText = seconds < 10 ? "0" + seconds : seconds;
  timerDisplay.textContent = minuteText + ":" + secondText;
  timerPanel.className = "timer-section";
  if (remainingSeconds <= 60) timerPanel.className += " urgent";
  if (isChecklistView === false) timerPanel.className += " hidden";
}

function finishTimer() {
  resetMusic();
  timerMessage.textContent = "시간이 다 됐어요! 준비물을 마지막으로 확인해요.";
  alert("시간이 다 됐어요! 체크리스트를 확인하고 출발해요!");
}

function resetMusic() {
  timerMusic.pause();
  if (timerMusic.readyState > 0) timerMusic.currentTime = 0;
}

function escapeHTML(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\"/g, "&quot;").replace(/'/g, "&#39;");
}

showCategories();
updateCurrentDateTime();
showCalendar();
showChecklist();
showTodayNotes();
updateTimerDisplay();
setInterval(updateCurrentDateTime, 1000);
