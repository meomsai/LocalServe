
import { initServices } from "./services.js";

import {

    initRegistration,

    initLogin,

    refreshAuth,

    authState

} from "./auth.js";

import {

    initBooking,

    initConfirmation

} from "./booking.js";

import { initDashboard } from "./dashboard.js";

import {

    initNotifications

} from "./notifications.js";

const routes = {

    home: {

        file: "home.html"

    },

    services: {

        file: "services.html",

        init: initServices

    },

    booking: {

        file: "booking.html",

        init: initBooking,

        protected: true

    },

    bookings: {

        file: "bookings.html",

        init: initDashboard,

        protected: true

    },

    registration: {

        file: "registration.html",

        init: initRegistration,

        guestOnly: true

    },

    login: {

        file: "login.html",

        init: initLogin,

        guestOnly: true

    },

    confirmation: {

        file: "confirmation.html",

        init: initConfirmation,

        protected: true

    },

    notifications: {

        file: "notifications.html",

        init: initNotifications,

        protected: true

    }

};

let navigationId = 0;

export async function router() {

    const id = ++navigationId;

    const requested =

        window.location.hash.slice(1) || "home";

    const page = Object.hasOwn(routes, requested)

        ? requested

        : "home";

    const route = routes[page];

    const app = document.getElementById("app");

    try {

        if (route.protected || route.guestOnly) {

            await refreshAuth();

        }

        if (id !== navigationId) return;

        // Protected page check

        if (route.protected && !authState.user) {

            window.location.hash = "login";

            return;
        }

        // Guest-only page check

        if (route.guestOnly && authState.user) {

            window.location.hash = "bookings";

            return;
        }

        const response =

            await fetch(`/pages/${route.file}`);

        if (!response.ok) {

            throw new Error(

                "Page could not be loaded."

            );
        }

        const html = await response.text();

        if (id !== navigationId) return;

        const container =

            document.createElement("div");

        container.innerHTML = html;

        app.replaceChildren(container);

        // Update active navigation link

        document.querySelectorAll(".navbar .nav-link")

            .forEach(link => {

                const active =

                    link.getAttribute("href") ===

                    `#${page}`;

                link.classList.toggle(

                    "active",

                    active

                );

                if (active) {

                    link.setAttribute(

                        "aria-current",

                        "page"

                    );

                } else {

                    link.removeAttribute(

                        "aria-current"

                    );

                }

            });

        document.title =

            `LocalServe | ${page.charAt(0).toUpperCase() + page.slice(1)}`;

        window.scrollTo(0, 0);

        if (route.init) {

            await route.init(container);

        }

    } catch (error) {

        if (id !== navigationId) return;

        if (error.status === 401) {

            window.location.hash = "login";

            return;

        }

        const message =

            document.createElement("p");

        message.className =

            "container py-5 text-danger";

        message.textContent = error.message;

        app.replaceChildren(message);

        console.error(error);

    }

}
