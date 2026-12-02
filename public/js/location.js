
export function initLocation(container) {

    // Get required HTML elements

    const input =
        container.querySelector("#locationSearch");

    const button =
        container.querySelector("#searchLocationButton");

    const results =
        container.querySelector("#locationResults");

    const message =
        container.querySelector("#locationMessage");

    const address =
        container.querySelector("#address");

    // Verify required elements

    if (
        !input ||
        !button ||
        !results ||
        !message ||
        !address
    ) {

        console.error(
            "Location search elements are missing."
        );

        return;
    }

    // Search external location API

    async function searchLocation() {

        const query = input.value.trim();

        // Validate search query

        if (query.length < 3 || query.length > 150) {

            message.className = "text-danger mt-3";

            message.textContent =
                "Enter a valid locality or landmark.";

            return;
        }

        if (button.disabled) {
            return;
        }

        // Loading state

        button.disabled = true;

        button.textContent = "Searching...";

        results.replaceChildren();

        message.className = "text-secondary mt-3";

        message.textContent =
            "Searching location...";

        try {

            // Request backend API

            const response = await fetch(

                `/api/location/search?q=${encodeURIComponent(query)}`,

                {

                    credentials: "same-origin"

                }

            );

            const data = await response.json();

            // Authentication error

            if (response.status === 401) {

                window.location.hash = "login";

                return;
            }

            // API error

            if (!response.ok) {

                throw new Error(

                    data.errors?.join("\n") ||

                    "Location search failed."

                );
            }

            // Validate response format

            if (!Array.isArray(data.results)) {

                throw new Error(
                    "Invalid location API response."
                );
            }

            // No location found

            if (!data.results.length) {

                message.textContent =
                    "No matching locations found.";

                return;
            }

            message.textContent =
                "Select a location from the results.";

            // Display location results

            data.results.forEach(location => {

                if (
                    typeof location.name !== "string" ||
                    !Number.isFinite(location.latitude) ||
                    !Number.isFinite(location.longitude)
                ) {

                    return;
                }

                const item =
                    document.createElement("button");

                item.type = "button";

                item.className = "location-result";

                // Location name

                const name =
                    document.createElement("strong");

                name.textContent = location.name;

                // Geographic coordinates

                const coordinates =
                    document.createElement("small");

                coordinates.textContent =

                    `Latitude: ${location.latitude.toFixed(5)} | ` +

                    `Longitude: ${location.longitude.toFixed(5)}`;

                item.append(name, coordinates);

                // Select location

                item.addEventListener("click", () => {

                    // Populate existing address textarea

                    address.value =
                        location.name.slice(0, 300);

                    // Trigger address character counter

                    address.dispatchEvent(

                        new Event("input", {

                            bubbles: true

                        })

                    );

                    message.className =
                        "text-success mt-3";

                    message.textContent =
                        "Location selected. Complete your address.";

                    results.replaceChildren();

                    address.focus();

                });

                results.appendChild(item);

            });

            if (!results.childElementCount) {

                message.textContent =
                    "No valid location results found.";
            }

        } catch (error) {

            // Display API errors

            message.className = "text-danger mt-3";

            message.textContent = error.message;

        } finally {

            // Restore search button

            button.disabled = false;

            button.textContent = "Search";

        }
    }

    // Search button event

    button.addEventListener(

        "click",

        searchLocation

    );

    // Search when Enter is pressed

    input.addEventListener("keydown", event => {

        if (event.key === "Enter") {

            event.preventDefault();

            if (!button.disabled) {

                searchLocation();
            }
        }
    });

}
