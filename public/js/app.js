
import { loadComponents } from "./components.js";

import { router } from "./router.js";

import {
    refreshAuth,
    logout
} from "./auth.js";

import { state } from "./storage.js";

// Initialize application

async function startApplication() {

    try {

        // Load header and footer

        await loadComponents();

        // Check authentication status

        await refreshAuth();

        // Find logout button

        const logoutButton =
            document.getElementById("logoutButton");

        // Register logout event only if button exists

        if (logoutButton) {

            logoutButton.addEventListener(
                "click",
                async () => {

                    logoutButton.disabled = true;

                    try {

                        await logout();

                        state.latestBooking = null;

                        state.selectedService = "";

                    } catch (error) {

                        const message =
                            document.getElementById("authMessage");

                        if (message) {

                            message.textContent =
                                error.message;

                        }

                        console.error(error);

                    } finally {

                        logoutButton.disabled = false;

                    }

                }
            );

        } else {

            console.warn(
                "Logout button not found in header."
            );

        }

        // Initialize client-side routing

        window.addEventListener(
            "hashchange",
            router
        );

        await router();

    } catch (error) {

        const app =
            document.getElementById("app");

        if (app) {

            app.textContent = error.message;

        }

        console.error(
            "Application initialization failed:",
            error
        );

    }

}

// Start application after DOM is ready

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        startApplication,
        { once: true }
    );

} else {

    startApplication();

}
