const title = document.getElementById("title");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const actionBtn = document.getElementById("actionBtn");
const toggleText = document.getElementById("toggleText");

const message = document.createElement("div");
message.style.marginTop = "10px";
message.style.textAlign = "center";
document.querySelector(".container").appendChild(message);

let isLogin = true;

toggleText.addEventListener("click", () => {
    isLogin = !isLogin;

    if (isLogin) {
        title.innerText = "Login";
        actionBtn.innerText = "Login";
        toggleText.innerText = "Don't have an account? Sign up";
    } else {
        title.innerText = "Sign Up";
        actionBtn.innerText = "Sign Up";
        toggleText.innerText = "Already have an account? Login";
    }

    message.innerText = "";
});


function getUsers() {
    return JSON.parse(localStorage.getItem("users")) || [];
}

function saveUsers(users) {
    localStorage.setItem("users", JSON.stringify(users));
}


usernameInput.addEventListener("input", () => {
    if (isLogin) return;

    let username = usernameInput.value.trim();
    let users = getUsers();

    let exists = users.find(u => u.username === username);

    if (username === "") {
        message.innerText = "";
    } else if (exists) {
        message.innerText = "❌ Username already taken";
        message.style.color = "red";
    } else {
        message.innerText = "✅ Username available";
        message.style.color = "lightgreen";
    }
});


actionBtn.addEventListener("click", () => {
    let username = usernameInput.value.trim();
    let password = passwordInput.value.trim();

    if (!username || !password) {
        message.innerText = "⚠️ Fill all fields";
        message.style.color = "orange";
        return;
    }

    let users = getUsers();

    if (isLogin) {
        let user = users.find(
            u => u.username === username && u.password === password
        );

        if (user) {
            message.innerText = "✅ Login successful";
            message.style.color = "lightgreen";

            localStorage.setItem("loggedIn", "true");
            localStorage.setItem("currentUser", username);

            setTimeout(() => {
                window.location.href = "app.html";
            }, 1000);

        } else {
            message.innerText = "❌ Invalid credentials";
            message.style.color = "red";
        }

    } else {
    
        let exists = users.find(u => u.username === username);

        if (exists) {
            message.innerText = "❌ Username already taken";
            message.style.color = "red";
            return;
        }

        users.push({ username, password });
        saveUsers(users);

        message.innerText = "✅ Account created! Please login";
        message.style.color = "lightgreen";

        isLogin = true;
        title.innerText = "Login";
        actionBtn.innerText = "Login";
        toggleText.innerText = "Don't have an account? Sign up";
    }
});


document.querySelector(".container").appendChild(eye);

eye.addEventListener("click", () => {
    if (passwordInput.type === "password") {
        passwordInput.type = "text";
    } else {
        passwordInput.type = "password";
    }
});