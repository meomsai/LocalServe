
export function validateBooking(data, services) {

    const errors = [];

    if (data.name.trim().length < 3 ||
        data.name.trim().length > 80) {

        errors.push("Name must contain 3 to 80 characters.");

    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())
        || data.email.length > 254) {

        errors.push("Enter a valid email address.");

    }

    if (!/^[6-9]\d{9}$/.test(data.mobile.trim())) {

        errors.push("Enter a valid mobile number.");

    }

    if (!Object.hasOwn(services, data.service)) {

        errors.push("Select a valid service.");

    }

    if (data.address.trim().length < 10 ||
        data.address.trim().length > 300) {

        errors.push("Enter an address with 10 to 300 characters.");

    }

    const quantity = Number(data.quantity);

    if (!Number.isInteger(quantity) ||
        quantity < 1 || quantity > 10) {

        errors.push("Quantity must be between 1 and 10.");

    }

    const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(new Date());

    if (!data.date || data.date < today) {

        errors.push("Select today or a future date.");

    }

    if (!["standard", "urgent"].includes(data.priority)) {

        errors.push("Invalid service priority.");

    }

    return errors;
}

export function initRegistration(container) {

    const form =
        container.querySelector("#registrationForm");

    const password =
        container.querySelector("#password");

    const confirm =
        container.querySelector("#confirmPassword");

    const errorsBox =
        container.querySelector("#registrationErrors");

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

            container.querySelector(`#${id}`)
                .classList.toggle("rule-valid", passed);

            if (passed) score++;

        });

        const bar =
            container.querySelector("#strengthBar");

        bar.style.width = `${score * 20}%`;

        bar.style.backgroundColor =
            score === 5 ? "#059669" :
            score >= 3 ? "#d97706" : "#dc2626";

        container.querySelector("#strengthText")
            .textContent = !value
                ? "Enter a password"
                : score === 5
                    ? "Strong password"
                    : score >= 3
                        ? "Medium password"
                        : "Weak password";

        return score === 5;

    }

    function checkMatch() {

        const matched =
            password.value === confirm.value &&
            confirm.value.length > 0;

        const message =
            container.querySelector("#matchMessage");

        message.textContent = !confirm.value
            ? ""
            : matched
                ? "Passwords match"
                : "Passwords do not match";

        message.style.color =
            matched ? "#059669" : "#dc2626";

        return matched;

    }

    password.addEventListener("input", () => {

        updateStrength();
        checkMatch();

    });

    confirm.addEventListener("input", checkMatch);

    form.addEventListener("submit", event => {

        event.preventDefault();

        const errors = [];

        const name =
            container.querySelector("#regName").value.trim();

        const email =
            container.querySelector("#regEmail").value.trim();

        if (name.length < 3) {

            errors.push("Enter a valid name.");

        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {

            errors.push("Enter a valid email.");

        }

        if (!updateStrength()) {

            errors.push("Password is not strong enough.");

        }

        if (!checkMatch()) {

            errors.push("Passwords must match.");

        }

        if (errors.length) {

            errorsBox.className = "alert alert-danger";

            errorsBox.textContent = errors.join("\n");

            return;

        }

        errorsBox.className = "alert alert-success";

        errorsBox.textContent =
            "Validation successful! No account was created.";

        form.reset();

        updateStrength();

        checkMatch();

    });

}
