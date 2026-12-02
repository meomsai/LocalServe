
const BASE_URL = "/api";

async function request(endpoint, options = {}) {

    const response = await fetch(

        BASE_URL + endpoint,

        {
            ...options,

            headers: {

                "Content-Type": "application/json",

                ...options.headers

            }
        }

    );

    const data = await response.json();

    if (!response.ok) {

        throw new Error(

            data.errors?.join("\n") ||

            data.message ||

            "API request failed."

        );

    }

    return data;

}

// READ services

export function getServices() {

    return request("/services");

}

// READ all bookings

export function getBookings() {

    return request("/bookings");

}

// READ individual booking

export function getBooking(id) {

    return request(`/bookings/${id}`);

}

// CREATE

export function createBooking(data) {

    return request("/bookings", {

        method: "POST",

        body: JSON.stringify(data)

    });

}

// UPDATE

export function updateBooking(id, data) {

    return request(`/bookings/${id}`, {

        method: "PUT",

        body: JSON.stringify(data)

    });

}

// DELETE

export function deleteBooking(id) {

    return request(`/bookings/${id}`, {

        method: "DELETE"

    });

}
