
export const authState = {
    user: null
};

// Authentication API request

async function authRequest(endpoint, options = {}) {

    const response = await fetch(`/api/auth${endpoint}`, {
        ...options,
        credentials: "same-origin",
        headers: {
            "Content-Type": "application/json"
        }
    });

    const data = await response.json();

    if (!response.ok) {

        const error = new Error(
            data.errors?.join("\n") ||
            "Authentication request failed."
        );

        error.status = response.status;

        throw error;
    }

    return data;
}

// Check current authentication status

export async function refreshAuth() {

    try {

        const result = await authRequest("/me");

        authState.user = result.user;

    } catch (error) {

        if (error.status !== 401) {
            throw error;
        }

        authState.user = null;
    }

    updateNavigation();
}

// Update navigation bar

export function updateNavigation() {

    const guestNav = document.getElementById("guestNav");

    const userNav = document.getElementById("userNav");

    const userName = document.getElementById("userName");

    const loggedIn = Boolean(authState.user);

    guestNav?.classList.toggle("d-none", loggedIn);

    userNav?.classList.toggle("d-none", !loggedIn);

    if (userName) {

        userName.textContent = loggedIn
            ? authState.user.name
            : "";
    }
}

// Login functionality

export function initLogin(container) {

    const form =
        container.querySelector("#loginForm");

    const message =
        container.querySelector("#loginErrors");

    // Task 7: Google OAuth error handling

    const params = new URLSearchParams(
        window.location.search
    );

    const authError = params.get("authError");

    if (authError) {

        message.className = "alert alert-danger";

        message.textContent =
            authError === "account_exists"

                ? "This email already has an account. Use password login."

                : "Google Sign-In could not be completed.";

        window.history.replaceState(
            {},
            "",
            window.location.pathname +
            window.location.hash
        );
    }

    // Email and password login

    form.addEventListener("submit", async event => {

        event.preventDefault();

        const button =
            form.querySelector('button[type="submit"]');

        button.disabled = true;

        button.textContent = "Signing in...";

        message.textContent = "";

        message.className = "";

        try {

            const data = Object.fromEntries(
                new FormData(form)
            );

            const result = await authRequest("/login", {

                method: "POST",

                body: JSON.stringify(data)

            });

            authState.user = result.user;

            updateNavigation();

            if (container.isConnected) {

                window.location.hash = "bookings";
            }

        } catch (error) {

            message.className = "alert alert-danger";

            message.textContent = error.message;

        } finally {

            button.disabled = false;

            button.textContent = "Sign In";
        }
    });
}

// Registration functionality

export function initRegistration(container) {

    const form =
        container.querySelector("#registrationForm");

    const password =
        container.querySelector("#password");

    const confirm =
        container.querySelector("#confirmPassword");

    const message =
        container.querySelector("#registrationErrors");

    // Password strength validation

    function updateStrength() {

        const value = password.value;

        const rules = {

            ruleLength: value.length >= 8,

            ruleUppercase: /[A-Z]/.test(value),

            ruleLowercase: /[a-z]/.test(value),

            ruleNumber: /\d/.test(value),

            ruleSpecial: /[^A-Za-z0-9\s]/.test(value)

        };

        let score = 0;

        Object.entries(rules).forEach(([id, passed]) => {

            const element =
                container.querySelector(`#${id}`);

            element?.classList.toggle(
                "rule-valid",
                passed
            );

            if (passed) {
                score++;
            }
        });

        const bar =
            container.querySelector("#strengthBar");

        if (bar) {

            bar.style.width = `${score * 20}%`;

            bar.style.backgroundColor =

                score === 5
                    ? "#059669"
                    : score >= 3
                        ? "#d97706"
                        : "#dc2626";
        }

        const strengthText =
            container.querySelector("#strengthText");

        if (strengthText) {

            strengthText.textContent = !value

                ? "Enter a password"

                : score === 5

                    ? "Strong password"

                    : score >= 3

                        ? "Medium password"

                        : "Weak password";
        }

        return score === 5;
    }

    // Confirm password validation

    function checkMatch() {

        const matched =
            password.value === confirm.value &&
            confirm.value.length > 0;

        const element =
            container.querySelector("#matchMessage");

        if (element) {

            element.textContent = !confirm.value

                ? ""

                : matched

                    ? "Passwords match"

                    : "Passwords do not match";

            element.style.color = matched
                ? "#059669"
                : "#dc2626";
        }

        return matched;
    }

    password.addEventListener("input", () => {

        updateStrength();

        checkMatch();

    });

    confirm.addEventListener("input", checkMatch);

    // Submit registration

    form.addEventListener("submit", async event => {

        event.preventDefault();

        const errors = [];

        const name =
            container.querySelector("#regName")
                .value.trim();

        const email =
            container.querySelector("#regEmail")
                .value.trim();

        if (name.length < 3 || name.length > 80) {

            errors.push("Enter a valid name.");
        }

        if (
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
            email.length > 254
        ) {

            errors.push("Enter a valid email.");
        }

        if (!updateStrength()) {

            errors.push(
                "Password does not meet all requirements."
            );
        }

        if (
            new TextEncoder()
                .encode(password.value).length > 72
        ) {

            errors.push("Password is too long.");
        }

        if (!checkMatch()) {

            errors.push("Passwords must match.");
        }

        if (errors.length) {

            message.className = "alert alert-danger";

            message.textContent = errors.join("\n");

            return;
        }

        const button =
            form.querySelector('button[type="submit"]');

        button.disabled = true;

        button.textContent = "Creating account...";

        message.textContent = "";

        message.className = "";

        try {

            const result = await authRequest("/register", {

                method: "POST",

                body: JSON.stringify({

                    name,

                    email,

                    password: password.value,

                    confirmPassword: confirm.value

                })
            });

            authState.user = result.user;

            form.reset();

            updateNavigation();

            if (container.isConnected) {

                window.location.hash = "bookings";
            }

        } catch (error) {

            message.className = "alert alert-danger";

            message.textContent = error.message;

        } finally {

            button.disabled = false;

            button.textContent = "Create Account";
        }

    });
}

// Logout functionality

export async function logout() {

    await authRequest("/logout", {

        method: "POST"

    });

    authState.user = null;

    updateNavigation();

    window.location.hash = "login";
}
