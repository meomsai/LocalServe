
// Import existing API functions

import {
    getServices,
    createBooking,
    getBookings,
    state
} from "./storage.js";

// Import booking validation

import { validateBooking } from "./validation.js";

// TASK 7: Import location search

import { initLocation } from "./location.js";


// Initialize booking page

export async function initBooking(container) {

    const services = await getServices();

    const form =
        container.querySelector("#bookingForm");

    const select =
        container.querySelector("#service");

    const quantity =
        container.querySelector("#quantity");

    const priority =
        container.querySelector("#priority");

    const address =
        container.querySelector("#address");

    const errorsBox =
        container.querySelector("#bookingErrors");

    const submitButton =
        form.querySelector('button[type="submit"]');

    const date =
        container.querySelector("#date");

    // Set minimum booking date

    const dateParts = new Intl.DateTimeFormat("en-CA", {

        timeZone: "Asia/Kolkata",

        year: "numeric",

        month: "2-digit",

        day: "2-digit"

    }).formatToParts(new Date());

    const dateValues = Object.fromEntries(

        dateParts.map(part => [

            part.type,

            part.value

        ])

    );

    date.min =

        `${dateValues.year}-${dateValues.month}-${dateValues.day}`;

    // Populate service dropdown

    Object.entries(services).forEach(([name, price]) => {

        const option =
            document.createElement("option");

        option.value = name;

        option.textContent = `${name} — ₹${price}`;

        select.appendChild(option);

    });

    // Select service from previous page

    if (Object.hasOwn(services, state.selectedService)) {

        select.value = state.selectedService;

    }

    // Update booking summary

    function updateSummary() {

        const units = Number(quantity.value);

        const urgent = priority.value === "urgent";

        const validQuantity =

            Number.isInteger(units) &&

            units >= 1 && units <= 10;

        const validService =
            Object.hasOwn(services, select.value);

        const total =

            services[select.value] * units +

            (urgent ? 199 : 0);

        container.querySelector("#summaryService")
            .textContent = `Service: ${select.value}`;

        container.querySelector("#summaryQuantity")
            .textContent = `Quantity: ${quantity.value}`;

        container.querySelector("#summaryPriority")
            .textContent = urgent

                ? "Urgent charge: ₹199"

                : "Standard service";

        container.querySelector("#totalPrice")
            .textContent = validQuantity && validService

                ? `₹${total.toLocaleString("en-IN")}`

                : "Invalid service or quantity";

    }

    // Service change event

    select.addEventListener(

        "change",

        updateSummary

    );

    // Quantity change event

    quantity.addEventListener(

        "input",

        updateSummary

    );

    // Priority change event

    priority.addEventListener(

        "change",

        updateSummary

    );

    // Address character counter

    address.addEventListener("input", () => {

        container.querySelector("#addressCount")
            .textContent =

                `${address.value.length} / 300 characters`;

    });

    // TASK 7: Initialize external location search

    initLocation(container);

    // Display initial booking summary

    updateSummary();

    // Submit booking form

    form.addEventListener("submit", async event => {

        event.preventDefault();

        const data = Object.fromEntries(

            new FormData(form).entries()

        );

        // Validate booking form

        const errors = validateBooking(data, services);

        if (errors.length) {

            errorsBox.className = "alert alert-danger";

            errorsBox.textContent = errors.join("\n");

            return;
        }

        errorsBox.textContent = "";

        errorsBox.className = "";

        // Disable submit button

        submitButton.disabled = true;

        submitButton.textContent = "Submitting...";

        try {

            // Create booking using backend API

            const result = await createBooking(data);

            // Store latest booking for confirmation page

            state.latestBooking = result.booking;

            // Navigate to confirmation page

            window.location.hash = "confirmation";

        } catch (error) {

            errorsBox.className = "alert alert-danger";

            errorsBox.textContent = error.message;

        } finally {

            submitButton.disabled = false;

            submitButton.textContent = "Confirm Booking";

        }

    });

}

// Existing basic booking list function

export async function initBookings(container) {

    const bookings = await getBookings();

    const table =
        container.querySelector("#bookingTable");

    container.querySelector("#bookingCount")
        .textContent = bookings.length;

    container.querySelector("#emptyBookings")
        .hidden = bookings.length > 0;

    table.replaceChildren();

    bookings.forEach(booking => {

        const row =
            document.createElement("tr");

        const values = [

            `#${booking.id}`,

            booking.name,

            booking.service,

            booking.date,

            `₹${booking.total}`,

            booking.status

        ];

        values.forEach(value => {

            const cell =
                document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);

        });

        table.appendChild(row);

    });

}

// Booking confirmation page

export function initConfirmation(container) {

    const booking = state.latestBooking;

    if (!booking) {

        window.location.hash = "bookings";

        return;
    }

    const details =
        container.querySelector("#confirmationDetails");

    details.replaceChildren();

    const values = {

        "Booking ID": booking.id,

        "Customer": booking.name,

        "Service": booking.service,

        "Date": booking.date,

        "Quantity": booking.quantity,

        "Estimated Total": `₹${booking.total}`,

        "Status": booking.status

    };

    Object.entries(values).forEach(([label, value]) => {

        const paragraph =
            document.createElement("p");

        paragraph.textContent = `${label}: ${value}`;

        details.appendChild(paragraph);

    });

}
