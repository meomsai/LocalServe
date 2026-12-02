
import { getServices, state } from "./storage.js";

export async function initServices(container) {

    const services = await getServices();

    const search = container.querySelector("#serviceSearch");

    const filter = container.querySelector("#priceFilter");

    const grid = container.querySelector("#serviceGrid");

    const count = container.querySelector("#serviceCount");

    function renderServices() {

        const query = search.value.toLowerCase().trim();

        const maxPrice = filter.value;

        const filtered = Object.entries(services)
            .filter(([name, price]) => {

                return name.toLowerCase().includes(query)
                    && (
                        maxPrice === "all" ||
                        price <= Number(maxPrice)
                    );

            });

        grid.replaceChildren();

        count.textContent =
            `${filtered.length} services found`;

        filtered.forEach(([name, price]) => {

            const column = document.createElement("div");

            column.className = "col-sm-6 col-lg-4";

            const card = document.createElement("article");

            card.className = "service-card fade-up";

            const icon = document.createElement("i");

            icon.className = "bi bi-tools";

            const title = document.createElement("h3");

            title.textContent = name;

            const amount = document.createElement("p");

            amount.textContent = `Starting from ₹${price}`;

            const button = document.createElement("button");

            button.className = "btn btn-success";

            button.textContent = "Book Service";

            button.addEventListener("click", () => {

                state.selectedService = name;

                window.location.hash = "booking";

            });

            card.append(icon, title, amount, button);

            column.appendChild(card);

            grid.appendChild(column);

        });

        if (!filtered.length) {

            const message = document.createElement("p");

            message.textContent = "No matching services found.";

            grid.appendChild(message);

        }

    }

    search.addEventListener("input", renderServices);

    filter.addEventListener("change", renderServices);

    renderServices();

}
