const uploadInput = document.getElementById("template-upload");
const fileInfo = document.getElementById("file-info");
const thumbList = document.getElementById("thumb-list");
const eventDateInput = document.getElementById("event-date");
const brandColorInput = document.getElementById("brand-color");
const marketingNodeInput = document.getElementById("marketing-node");
const generateThemeBtn = document.getElementById("generate-theme");
const generatedThemesDiv = document.getElementById("generated-themes");
const downloadBtn = document.getElementById("download-btn");

const canvas = document.getElementById("preview-canvas");
const ctx = canvas.getContext("2d");

const state = {
  templates: [],
  selectedTemplate: 0,
  selectedTheme: "",
  themeOptions: [],
  brandColor: "#E2231A",
  date: "",
  redPacketStartTime: "",
  hostName1: "",
  hostName2: "",
  productOverlay: null,
};

uploadInput.addEventListener("change", handleUpload);
eventDateInput.addEventListener("input", () => {
  state.date = eventDateInput.value;
  renderCanvas();
});
brandColorInput.addEventListener("input", () => {
  state.brandColor = brandColorInput.value;
  renderCanvas();
});
generateThemeBtn.addEventListener("click", generateThemes);
downloadBtn.addEventListener("click", downloadCanvas);

function handleUpload(e) {
  const files = Array.from(e.target.files || []);
  if (!files.length) return;

  state.templates = [];
  thumbList.innerHTML = "";
  fileInfo.textContent = `已选择 ${files.length} 张文件`;

  let loadedCount = 0;

  files.forEach((file, index) => {
    const reader = new FileReader();

    reader.onload = function (event) {
      const img = new Image();
      img.onload = function () {
        state.templates.push({
          name: file.name,
          src: event.target.result,
          image: img,
        });

        createThumb(state.templates.length - 1, event.target.result);

        loadedCount++;
        if (loadedCount === files.length) {
          state.selectedTemplate = 0;
          refreshThumbActive();
          renderCanvas();
        }
      };

      img.src = event.target.result;
    };

    reader.readAsDataURL(file);
  });
}

function createThumb(index, src) {
  const item = document.createElement("div");
  item.className = "thumb-item";
  item.dataset.index = index;

  const img = document.createElement("img");
  img.src = src;
  img.alt = `模板${index + 1}`;

  item.appendChild(img);
  item.addEventListener("click", () => {
    state.selectedTemplate = Number(item.dataset.index);
    refreshThumbActive();
    renderCanvas();
  });

  thumbList.appendChild(item);
}

function refreshThumbActive() {
  const items = thumbList.querySelectorAll(".thumb-item");
  items.forEach((item) => {
    item.classList.toggle(
      "active",
      Number(item.dataset.index) === state.selectedTemplate
    );
  });
}

function generateThemes() {
  const node = marketingNodeInput.value.trim();
  if (!node) {
    alert("请先输入营销节点");
    return;
  }

  state.themeOptions = getCreativeThemes(node);
  if (!state.selectedTheme && state.themeOptions.length > 0) {
    state.selectedTheme = state.themeOptions[0];
  }

  renderThemeOptions();
  renderCanvas();
}

function getCreativeThemes(node) {
  const n = node.toLowerCase();

  if (n.includes("母亲节") || n.includes("妈妈")) {
    return [
      "妈上有惊喜，PLUS宠爱提前购",
      "宠妈不手软，PLUS好礼抢先囤",
      "把爱“价”给妈妈，PLUS福利别错过",
      "妈妈值得更PLUS一点",
    ];
  }

  if (n.includes("520")) {
    return [
      "5动心意，2倍宠爱，0距离开抢",
      "520就要会挑礼，PLUS替你省心意",
      "告白别空手，PLUS甜礼抢先购",
      "心动520，PLUS好礼刚刚好",
    ];
  }

  if (n.includes("618")) {
    return [
      "618省到位，PLUS好物抢先推",
      "抢跑618，PLUS爆款先上车",
      "618别忙乱，PLUS先帮你挑一遍",
      "年中囤货局，PLUS省出松弛感",
    ];
  }

  if (n.includes("七夕")) {
    return [
      "七夕礼要会挑，PLUS替你出招",
      "把浪漫安排上，PLUS好礼不踩雷",
      "七夕送礼不用愁，PLUS来救场",
      "心意不打烊，PLUS七夕好礼提前备",
    ];
  }

  return [
    `PLUS大促抢先购`,
    `提前过夏季折扣，PLUS会员专享`,
    `月底抢福利，PLUS送豪礼`,
  ];
}

function renderThemeOptions() {
  generatedThemesDiv.innerHTML = "";
  state.themeOptions.forEach((theme, index) => {
    const themeCard = document.createElement("div");
    themeCard.classList.add("theme-card");
    themeCard.dataset.index = index;
    themeCard.innerHTML = `<div class="theme-index">${index + 1}</div>${theme}`;
    themeCard.addEventListener("click", () => {
      state.selectedTheme = theme;
      renderCanvas();
    });

    generatedThemesDiv.appendChild(themeCard);
  });
}

function renderCanvas() {
  if (state.templates.length === 0) {
    alert("请先上传模板图片！");
    return;
  }

  const template = state.templates[state.selectedTemplate];
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(template.image, 0, 0, canvas.width, canvas.height);

  // Add brand color
  ctx.fillStyle = state.brandColor;
  ctx.fillRect(0, 0, 120, 50);

  // Add title (marketing theme)
  ctx.font = "bold 28px Arial";
  ctx.fillStyle = "#fff";
  ctx.fillText(state.selectedTheme, 40, 70);

  // Add red packet start time
  ctx.font = "14px Arial";
  ctx.fillStyle = "#fff";
  ctx.fillText(`红包雨开始时间: ${state.redPacketStartTime}`, 40, 100);

  // Add host names
  ctx.fillText(`主播1: ${state.hostName1}`, 40, 130);
  ctx.fillText(`主播2: ${state.hostName2}`, 40, 160);
}

function downloadCanvas() {
  const link = document.createElement("a");
  link.download = "直播间视觉图.png";
  link.href = canvas.toDataURL();
  link.click();
}
