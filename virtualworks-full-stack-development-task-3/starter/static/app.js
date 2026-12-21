// Calls your Flask API and returns { ok, status, data }. It never throws, so one place handles every error.
async function api(method, url, body) {
  const options = { method, headers: {} };
  if (body !== undefined) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }
  try {
    const res = await fetch(url, options);
    const data = await res.json().catch(() => null);
    return { ok: res.ok, status: res.status, data };
  } catch (err) {
    return { ok: false, status: 0, data: { error: "Cannot reach the server. Is it running?" } };
  }
}

// Picks a readable message from an error reply such as {"error": "..."} or {"errors": {"name": "..."}}.
function errorText(data) {
  if (data && typeof data.error === "string") return data.error;
  if (data && data.errors && typeof data.errors === "object") return Object.values(data.errors).join(" ");
  return "Something went wrong. Please try again.";
}

// Coffee Rating page.
const COFFEE_DETAILS = {
  "Filter Kaapi": {
    description: "South Indian coffee with chicory, brewed in a steel filter and mixed with hot milk.",
    icon: "/static/icons/filter-kaapi.svg",
  },
  Espresso: {
    description: "A small, strong shot made by pushing hot water through finely ground coffee.",
    icon: "/static/icons/espresso.svg",
  },
  Cappuccino: {
    description: "Espresso with steamed milk and a thick layer of milk foam.",
    icon: "/static/icons/cappuccino.svg",
  },
  "Cold Brew": {
    description: "Coffee steeped in cold water for many hours: smooth and less bitter.",
    icon: "/static/icons/cold-brew.svg",
  },
  "Cafe Mocha": {
    description: "Espresso, chocolate and steamed milk.",
    icon: "/static/icons/cafe-mocha.svg",
  },
  "Iced Latte": {
    description: "Espresso and cold milk over ice.",
    icon: "/static/icons/iced-latte.svg",
  },
};

const list = document.getElementById("items");
const message = document.getElementById("message");
let items = [];

function showMessage(text, isError = false) {
  message.textContent = text;
  message.className = isError ? "error" : "";
}

function render() {
  const sorted = [...items].sort((a, b) => b.votes - a.votes || a.name.localeCompare(b.name));
  list.replaceChildren();
  sorted.forEach((item, index) => {
    const li = document.createElement("li");
    if (index === 0 && item.votes > 0) {
      li.className = "leader";
    }

    const details = COFFEE_DETAILS[item.name];
    if (details?.icon) {
      const img = document.createElement("img");
      img.src = details.icon;
      img.alt = "";
      li.appendChild(img);
    }

    const nameBox = document.createElement("div");
    nameBox.className = "name";
    nameBox.textContent = item.name;
    if (details?.description) {
      const desc = document.createElement("small");
      desc.textContent = details.description;
      nameBox.appendChild(desc);
    }

    const votes = document.createElement("span");
    votes.className = "votes";
    votes.textContent = `${item.votes} ${item.votes === 1 ? "vote" : "votes"}`;

    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Vote";
    button.setAttribute("aria-label", `Vote for ${item.name}`);
    button.addEventListener("click", () => vote(item.id, button));

    li.append(nameBox, votes, button);
    list.appendChild(li);
  });
}

async function loadItems() {
  const result = await api("GET", "/items");
  if (!result.ok || !Array.isArray(result.data)) {
    showMessage(errorText(result.data), true);
    return;
  }
  showMessage("");
  items = result.data;
  render();
}

async function vote(id, button) {
  if (button) button.disabled = true;
  const result = await api("POST", `/items/${id}/vote`);
  if (!result.ok || !result.data) {
    if (button) button.disabled = false;
    showMessage(errorText(result.data), true);
    return;
  }
  showMessage("");
  const exists = items.some((item) => item.id === result.data.id);
  items = exists
    ? items.map((item) => (item.id === result.data.id ? result.data : item))
    : [...items, result.data];
  render();
}

loadItems();
