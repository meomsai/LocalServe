
import {

    getBookings,

    getBooking,

    getServices,

    updateBooking,

    deleteBooking

} from "./api.js";

export async function initDashboard(container) {

    let bookings = [];

    let editingId = null;

    const find = id =>
        container.querySelector(`#${id}`);

    const table = find("bookingTable");

    const search = find("bookingSearch");

    const filter = find("statusFilter");

    const message = find("dashboardMessage");

    const viewDialog = find("viewDialog");

    const editDialog = find("editDialog");

    const editForm = find("editForm");

    const services = await getServices();

    const serviceSelect = find("editService");

    Object.keys(services).forEach(service => {

        const option = document.createElement("option");

        option.value = service;

        option.textContent = service;

        serviceSelect.appendChild(option);

    });

    function showMessage(text, type = "success") {

        message.className = `alert alert-${type}`;

        message.textContent = text;

    }

    // Fetch all bookings from REST API

    async function loadBookings() {

        bookings = await getBookings();

        updateStatistics();

        renderTable();

    }

    // Update dashboard statistics

    function updateStatistics() {

        find("bookingCount").textContent =
            bookings.length;

        find("completedCount").textContent =
            bookings.filter(
                booking => booking.status === "Completed"
            ).length;

        const revenue = bookings

            .filter(
                booking => booking.status !== "Cancelled"
            )

            .reduce(
                (total, booking) =>
                    total + booking.total,
                0
            );

        find("bookingRevenue").textContent =
            `₹${revenue.toLocaleString("en-IN")}`;

    }

    // Generate action buttons

    function createButton(label, className, handler) {

        const button = document.createElement("button");

        button.type = "button";

        button.className = className;

        button.textContent = label;

        button.addEventListener("click", handler);

        return button;

    }

    // Render bookings using DOM manipulation

    function renderTable() {

        const keyword =
            search.value.toLowerCase().trim();

        const status = filter.value;

        const filtered = bookings.filter(booking => {

            const matchesSearch =
                `${booking.id} ${booking.name} ${booking.service}`
                    .toLowerCase()
                    .includes(keyword);

            const matchesStatus =
                status === "all" ||
                booking.status === status;

            return matchesSearch && matchesStatus;

        });

        table.replaceChildren();

        find("emptyBookings").hidden =
            filtered.length > 0;

        filtered.forEach(booking => {

            const row = document.createElement("tr");

            const values = [

                `#${booking.id}`,

                booking.name,

                booking.service,

                booking.date,

                `₹${booking.total}`,

                booking.status

            ];

            values.forEach(value => {

                const cell = document.createElement("td");

                cell.textContent = value;

                row.appendChild(cell);

            });

            const actions = document.createElement("td");

            actions.className = "booking-actions";

            actions.append(

                createButton(
                    "View",
                    "btn btn-outline-primary btn-sm",
                    () => viewBooking(booking.id)
                ),

                createButton(
                    "Edit",
                    "btn btn-outline-success btn-sm",
                    () => editBooking(booking.id)
                ),

                createButton(
                    "Delete",
                    "btn btn-outline-danger btn-sm",
                    () => removeBooking(booking.id)
                )

            );

            row.appendChild(actions);

            table.appendChild(row);

        });

    }

    // READ individual booking

    async function viewBooking(id) {

        try {

            const result = await getBooking(id);

            if (!container.isConnected) return;

            const booking = result.booking;

            const details = find("viewDetails");

            details.replaceChildren();

            const fields = [

                ["Booking ID", booking.id],

                ["Customer", booking.name],

                ["Mobile", booking.mobile],

                ["Email", booking.email],

                ["Service", booking.service],

                ["Date", booking.date],

                ["Address", booking.address],

                ["Quantity", booking.quantity],

                ["Priority", booking.priority],

                ["Total", `₹${booking.total}`],

                ["Status", booking.status]

            ];

            fields.forEach(([label, value]) => {

                const p = document.createElement("p");

                p.textContent = `${label}: ${value}`;

                details.appendChild(p);

            });

            viewDialog.showModal();

        } catch (error) {

            showMessage(error.message, "danger");

        }

    }

    // Load existing data for editing

    async function editBooking(id) {

        try {

            const result = await getBooking(id);

            if (!container.isConnected) return;

            const booking = result.booking;

            editingId = booking.id;

            find("editErrors").textContent = "";

            [

                "name",
                "email",
                "mobile",
                "service",
                "quantity",
                "date",
                "priority",
                "address",
                "status"

            ].forEach(field => {

                editForm.elements.namedItem(field).value =
                    booking[field];

            });

            editDialog.showModal();

        } catch (error) {

            showMessage(error.message, "danger");

        }

    }

    // UPDATE booking through PUT API

    editForm.addEventListener("submit", async event => {

        event.preventDefault();

        const data = Object.fromEntries(
            new FormData(editForm).entries()
        );

        const submitButton =
            editForm.querySelector('[type="submit"]');

        submitButton.disabled = true;

        try {

            await updateBooking(editingId, data);

            editDialog.close();

            showMessage(
                "Booking updated successfully."
            );

            await loadBookings();

        } catch (error) {

            find("editErrors").className =
                "alert alert-danger";

            find("editErrors").textContent =
                error.message;

            showMessage(error.message, "danger");

        } finally {

            submitButton.disabled = false;

        }

    });

    // DELETE booking through DELETE API

    async function removeBooking(id) {

        const confirmed = window.confirm(

            `Delete booking #${id}? This cannot be undone.`

        );

        if (!confirmed) return;

        try {

            await deleteBooking(id);

            showMessage(
                "Booking deleted successfully."
            );

            await loadBookings();

        } catch (error) {

            showMessage(error.message, "danger");

        }

    }

    // Event listeners

    search.addEventListener("input", renderTable);

    filter.addEventListener("change", renderTable);

    find("closeView").addEventListener("click", () => {

        viewDialog.close();

    });

    find("cancelEdit").addEventListener("click", () => {

        editDialog.close();

    });

    await loadBookings();

}
