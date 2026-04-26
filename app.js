const OWNER = "ROYAL76";
const currentUser = localStorage.getItem("currentUser") || OWNER;

const GIFS = ["giphy1.gif", "giphy2.gif"];
const STICKERS = ["sticker.png"];

const EMOJIS = [
    { emoji: "😀", name: "grinning" },
    { emoji: "😂", name: "laugh" },
    { emoji: "😍", name: "heart" },
    { emoji: "😎", name: "cool" },
    { emoji: "😭", name: "cry" },
    { emoji: "😡", name: "angry" },
    { emoji: "🔥", name: "fire" },
    { emoji: "💀", name: "skull" },
    { emoji: "👀", name: "eyes" },
    { emoji: "💯", name: "hundred" },
    { emoji: "❤️", name: "heart" },
    { emoji: "💔", name: "broken" },
    { emoji: "💙", name: "blue" },
    { emoji: "💚", name: "green" },
    { emoji: "💜", name: "purple" },
    { emoji: "🤔", name: "thinking" },
    { emoji: "🙄", name: "eyeroll" },
    { emoji: "😴", name: "sleep" },
    { emoji: "🤯", name: "mind blown" },
    { emoji: "🥶", name: "cold" }
];

let currentServer = 0;
let currentChannel = 0;

const input = document.getElementById("messageInput");
const chatBox = document.getElementById("chatBox");


function getServers() {
    let servers = JSON.parse(localStorage.getItem("servers")) || [];

    servers = servers.map(server => {
        if (!server.channels) server.channels = [{ name: "general", messages: [] }];
        if (!server.members) server.members = [];

        server.owner = OWNER;

        server.members = server.members.map(m => ({
            username: m.username,
            role: m.username === OWNER ? "owner" : "member"
        }));

        if (!server.members.find(m => m.username === OWNER)) {
            server.members.push({ username: OWNER, role: "owner" });
        }

        return server;
    });

    localStorage.setItem("servers", JSON.stringify(servers));
    return servers;
}

function saveServers(s) {
    localStorage.setItem("servers", JSON.stringify(s));
}


function init() {
    let servers = getServers();

    if (servers.length === 0) {
        servers.push({
            name: "hidden inventory",
            owner: OWNER,
            members: [{ username: OWNER, role: "owner" }],
            channels: [{ name: "general", messages: [] }]
        });
        saveServers(servers);
    }

    loadServers();
}

function isOwner() {
    return currentUser === OWNER;
}


function loadServers() {
    let servers = getServers();
    let container = document.getElementById("serverIcons");

    container.innerHTML = "";

    servers.forEach((s, i) => {
        let div = document.createElement("div");
        div.className = "server-icon";
        div.innerText = s.name[0];
        div.onclick = () => selectServer(i);
        container.appendChild(div);
    });

    document.getElementById("addServerBtn").style.display =
        isOwner() ? "block" : "none";

    selectServer(0);
}

function selectServer(i) {
    currentServer = i;
    let server = getServers()[i];

    document.getElementById("serverName").innerText = server.name;
    document.getElementById("addChannelBtn").style.display =
        isOwner() ? "block" : "none";

    loadChannels();
    loadMembers();
}


function loadChannels() {
    let channels = getServers()[currentServer].channels;
    let list = document.getElementById("channelList");

    list.innerHTML = "";

    channels.forEach((c, i) => {
        let div = document.createElement("div");
        div.className = "channel-item";
        div.innerText = "# " + c.name;
        div.onclick = () => selectChannel(i);
        list.appendChild(div);
    });

    selectChannel(0);
}

function selectChannel(i) {
    currentChannel = i;
    document.getElementById("channelName").innerText =
        getServers()[currentServer].channels[i].name;

    loadMessages();
}


function loadMembers() {
    let server = getServers()[currentServer];
    let list = document.getElementById("memberList");
    let count = document.getElementById("memberCount");

    list.innerHTML = "";
    count.innerText = `Members (${server.members.length})`;

    server.members.forEach((m, i) => {
        let div = document.createElement("div");
        div.className = "member";
        let crown = m.role === "owner" ? " 👑" : "";
        div.innerText = `${i + 1}. ${m.username}${crown}`;
        list.appendChild(div);
    });
}


function sendMessage() {
    let text = input.value.trim();
    if (!text) return;

    let servers = getServers();

    servers[currentServer].channels[currentChannel].messages.push({
        user: currentUser,
        text,
        time: new Date().toLocaleTimeString()
    });

    saveServers(servers);
    input.value = "";
    loadMessages();
}

function openEmojiPicker() {
    let panel = document.getElementById("mediaPanel");

    panel.innerHTML = `
        <input id="emojiSearch" placeholder="Search emoji..." />
        <div id="emojiGrid"></div>
    `;

    panel.style.display = "block";

    renderEmojis(EMOJIS);

    document.getElementById("emojiSearch").addEventListener("input", (e) => {
        let q = e.target.value.toLowerCase();
        let filtered = EMOJIS.filter(e => e.name.includes(q));
        renderEmojis(filtered);
    });
}

function renderEmojis(list) {
    let grid = document.getElementById("emojiGrid");
    grid.innerHTML = "";

    list.forEach(e => {
        let span = document.createElement("span");
        span.innerText = e.emoji;
        span.className = "emoji";

        span.onclick = () => {
            input.value += e.emoji;
            document.getElementById("mediaPanel").style.display = "none";
        };

        grid.appendChild(span);
    });
}


function openGIFPicker() {
    showMedia(GIFS, "gif");
}


function openStickerPicker() {
    showMedia(STICKERS, "sticker");
}


function showMedia(list, type) {
    let panel = document.getElementById("mediaPanel");
    panel.innerHTML = "";
    panel.style.display = "block";

    list.forEach(src => {
        let img = document.createElement("img");
        img.src = src;
        img.onclick = () => sendMedia(src, type);
        panel.appendChild(img);
    });
}

function sendMedia(src, type) {
    let servers = getServers();

    servers[currentServer].channels[currentChannel].messages.push({
        user: currentUser,
        [type]: src,
        time: new Date().toLocaleTimeString()
    });

    saveServers(servers);
    document.getElementById("mediaPanel").style.display = "none";
    loadMessages();
}


function loadMessages() {
    let msgs = getServers()[currentServer].channels[currentChannel].messages;
    chatBox.innerHTML = "";

    msgs.forEach(m => {
        let div = document.createElement("div");
        let isOwn = m.user === currentUser;

        div.className = "message " + (isOwn ? "right" : "left");

        let content = m.text
            ? `<div class="bubble">${m.text}</div>`
            : m.gif
                ? `<img src="${m.gif}" style="max-width:200px;">`
                : `<img src="${m.sticker}" style="width:120px;">`;

        div.innerHTML = `
            <div class="meta">${m.user} • ${m.time}</div>
            ${content}
        `;

        chatBox.appendChild(div);
    });
}

init();