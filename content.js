(() => {

"use strict";

let currentElement = null;
let lastElement = null;
let currentInfo = "";

const savedElements = [];

const panel =
document.createElement("div");

panel.id =
"x-inspector-panel";

panel.innerHTML = `
<div id="x-inspector-title">

<span>
DOM Inspector Pro
</span>

<span id="x-help-toggle">
❔
</span>

</div>

<div
id="x-shortcuts"
style="display:none"
>

⌨ ショートカット

🔍 Enter
セレクタ検索

💾 Alt + S
要素保存

📄 Alt + D
JSON出力

📋 Ctrl + C
情報コピー

🖱 Hover
要素解析

🖱 Drag
パネル移動

</div>

<div id="x-search-box">

<input
id="x-search-input"
type="text"
placeholder="CSSセレクタ例: #header, .btn, nav a"
>

<button id="x-search-button">
🔍検索
</button>

</div>

<div id="x-coords">
X: - / Y: -
</div>

<div id="x-inspector-content">

<div id="x-inspector-info">
待機中...
</div>

<div id="x-inspector-buttons">

<button id="x-copy">
📋<br>Ctrl+C
</button>

<button id="x-save">
💾<br>Alt+S
</button>

<button id="x-download">
📄<br>Alt+D
</button>

</div>

</div>
`;

document.body.appendChild(panel);

const title =
document.getElementById(
"x-inspector-title"
);

const infoArea =
document.getElementById(
"x-inspector-info"
);

const helpToggle =
document.getElementById(
"x-help-toggle"
);

const helpPanel =
document.getElementById(
"x-shortcuts"
);

helpToggle.addEventListener(
"click",
() => {

if (
helpPanel.style.display
=== "block"
) {

helpPanel.style.display =
"none";

} else {

helpPanel.style.display =
"block";

}

}
);

let dragging =
false;

let offsetX = 0;
let offsetY = 0;

title.addEventListener(
"mousedown",
e => {

dragging = true;

const rect =
panel.getBoundingClientRect();

offsetX =
e.clientX - rect.left;

offsetY =
e.clientY - rect.top;

}
);

document.addEventListener(
"mousemove",
e => {

if (!dragging) {
return;
}

panel.style.left =
(e.clientX - offsetX)
+ "px";

panel.style.top =
(e.clientY - offsetY)
+ "px";

}
);

document.addEventListener(
"mouseup",
() => {

dragging = false;

}
);

chrome.runtime
.onMessage
.addListener(
	message => {

		if (
		message?.type
		=== "toggle-panel"
		) {

		panel.style.display =
		panel.style.display
		=== "none"
		? "block"
		: "none";

		}

	}
);

const searchInput =
document.getElementById(
	"x-search-input"
);

const searchButton =
document.getElementById(
	"x-search-button"
);

const coordsArea =
document.getElementById(
	"x-coords"
);

document.addEventListener(
	"mousemove",
	e => {

	coordsArea.textContent =
	`画面内 X: ${e.clientX} / Y: ${e.clientY}` +
	`  ページ全体 X: ${e.clientX + window.scrollX}` +
	` / Y: ${e.clientY + window.scrollY}`;

	}
);

function findBySelector() {

	const selector =
	searchInput.value
	.trim();

	if (!selector) {

		infoArea.textContent =
		"セレクタを入力してください";

		return;

	}

	let element;

	try {

		element =
		document.querySelector(
			selector
		);

	} catch {

		infoArea.textContent =
		`無効なセレクタ: ${selector}`;

		return;

	}

	if (!element) {

		infoArea.textContent =
		`要素が見つかりません: ${selector}`;

		return;

	}

	if (
		currentElement
	) {

		currentElement
		.classList
		.remove(
			"x-highlight"
		);

	}

	lastElement =
	element;

	currentElement =
	element;

	currentElement
	.classList
	.add(
		"x-highlight"
	);

	currentInfo =
	buildInfo(
		element
	);

	infoArea.textContent =
	currentInfo;

	element
	.scrollIntoView(
		{
			behavior: "smooth",
			block: "center"
		}
	);

}

searchButton
.addEventListener(
	"click",
	findBySelector
);

searchInput
.addEventListener(
	"keydown",
	e => {

		if (
		e.key === "Enter"
		) {

			findBySelector();

		}

		e.stopPropagation();

	}
);

function getDomPath(el) {

const path = [];

let current = el;

let depth = 0;

while (
current &&
current.tagName &&
depth < 15
) {

let line =
current.tagName
.toLowerCase();

if (current.id) {

line +=
"#" +
current.id;

}

const role =
current.getAttribute(
"role"
);

if (role) {

line +=
`[role="${role}"]`;

}

const aria =
current.getAttribute(
"aria-label"
);

if (aria) {

line +=
`[aria-label="${aria}"]`;

}

const testid =
current.getAttribute(
"data-testid"
);

if (testid) {

line +=
`[data-testid="${testid}"]`;

}

path.unshift(line);

current =
current.parentElement;

depth++;

}

return path.join(
"\n└─ "
);

}

function buildInfo(element) {

const rect =
element.getBoundingClientRect();

const parent =
element.parentElement;

const viewportWidth =
window.innerWidth;

const viewportHeight =
window.innerHeight;

const centerX =
Math.round(
rect.left +
(rect.width / 2)
);

const centerY =
Math.round(
rect.top +
(rect.height / 2)
);

let horizontal =
"中央";

let vertical =
"中央";

if (
centerX <
viewportWidth / 3
) {

horizontal = "左";

}
else if (
centerX >
viewportWidth * 2 / 3
) {

horizontal = "右";

}

if (
centerY <
viewportHeight / 3
) {

vertical = "上";

}
else if (
centerY >
viewportHeight * 2 / 3
) {

vertical = "下";

}

return `
SELF

tag=${element.tagName}
id=${element.id || ""}
class=${element.className || ""}
role=${element.getAttribute("role") || ""}
aria-label=${element.getAttribute("aria-label") || ""}
data-testid=${element.getAttribute("data-testid") || ""}

--------------------------------

PARENT

tag=${parent?.tagName || ""}
role=${parent?.getAttribute("role") || ""}
aria-label=${parent?.getAttribute("aria-label") || ""}

--------------------------------

POSITION

left=${Math.round(rect.left)}
top=${Math.round(rect.top)}

画面位置=${vertical}${horizontal}

--------------------------------

SIZE

width=${Math.round(rect.width)}
height=${Math.round(rect.height)}

--------------------------------

DOM PATH

${getDomPath(element)}
`;

}

document.addEventListener(
"mouseover",
event => {

if (dragging) {
return;
}

const target =
event.target;

if (
target === panel ||
panel.contains(target)
) {
return;
}

if (
target === lastElement
) {
return;
}

lastElement =
target;

if (
currentElement
) {

currentElement
.classList
.remove(
"x-highlight"
);

}

currentElement =
target;

currentElement
.classList
.add(
"x-highlight"
);

currentInfo =
buildInfo(
currentElement
);

infoArea.textContent =
currentInfo;

}
);

async function copyCurrent() {

if (!currentInfo)
return;

await navigator
.clipboard
.writeText(
currentInfo
);

}

function saveCurrent() {

if (
!currentElement
) return;

savedElements.push({

time:
new Date()
.toISOString(),

info:
currentInfo

});

alert(
`保存数: ${savedElements.length}`
);

}

function downloadJSON() {

const blob =

new Blob(
[
JSON.stringify(
savedElements,
null,
2
)
],
{
type:
"application/json"
}
);

const url =
URL.createObjectURL(
blob
);

const a =
document.createElement(
"a"
);

a.href = url;

a.download =
"elements.json";

a.click();

URL.revokeObjectURL(
url
);

}

document
.getElementById(
"x-copy"
)
.onclick =
copyCurrent;

document
.getElementById(
"x-save"
)
.onclick =
saveCurrent;

document
.getElementById(
"x-download"
)
.onclick =
downloadJSON;

document.addEventListener(
"keydown",
e => {

if (
e.ctrlKey &&
e.key.toLowerCase()
=== "c"
) {

copyCurrent();

}

if (
e.altKey &&
e.key.toLowerCase()
=== "s"
) {

e.preventDefault();

saveCurrent();

}

if (
e.altKey &&
e.key.toLowerCase()
=== "d"
) {

e.preventDefault();

downloadJSON();

}

}
);

})();