
async function notificationRequest(
    endpoint = "",
    method = "GET"
) {

    const response = await fetch(

        `/api/notifications${endpoint}`,

        {

            method,

            credentials: "same-origin"

        }

    );

    const data = await response.json();

    if (response.status === 401) {

        window.location.hash = "login";

        throw new Error(
            "Please log in again."
        );

    }

    if (!response.ok) {

        throw new Error(

            data.errors?.join("\n") ||

            "Notification request failed."

        );

    }

    return data;
}

export async function initNotifications(container) {

    const list =
        container.querySelector("#notificationList");

    const count =
        container.querySelector("#unreadCount");

    const message =
        container.querySelector("#notificationMessage");

    const markAllButton =
        container.querySelector("#markAllRead");

    const refreshButton =
        container.querySelector("#refreshNotifications");

    function showError(error) {

        message.className = "alert alert-danger";

        message.textContent = error.message;
    }

    // Load notifications

    async function loadNotifications() {

        refreshButton.disabled = true;

        message.textContent = "";

        message.className = "";

        try {

            const data =
                await notificationRequest();

            count.textContent =

                `${data.unreadCount} unread notifications`;

            markAllButton.disabled =

                data.unreadCount === 0;

            list.replaceChildren();

            if (!data.notifications.length) {

                const empty =
                    document.createElement("p");

                empty.className =

                    "text-secondary text-center py-4";

                empty.textContent =

                    "You have no notifications yet.";

                list.appendChild(empty);

                return;
            }

            data.notifications.forEach(notification => {

                const article =
                    document.createElement("article");

                article.className =

                    "notification-item" +

                    (!notification.isRead

                        ? " notification-unread"

                        : "");

                const title =
                    document.createElement("h5");

                title.textContent =
                    notification.title;

                const body =
                    document.createElement("p");

                body.textContent =
                    notification.message;

                const time =
                    document.createElement("small");

                time.className =
                    "text-secondary";

                time.textContent =

                    new Date(notification.createdAt)

                        .toLocaleString("en-IN");

                article.append(

                    title,

                    body,

                    time

                );

                if (!notification.isRead) {

                    const button =
                        document.createElement("button");

                    button.type = "button";

                    button.className =

                        "btn btn-outline-success btn-sm mt-3 d-block";

                    button.textContent = "Mark as read";

                    button.addEventListener(

                        "click",

                        async () => {

                            button.disabled = true;

                            try {

                                await notificationRequest(

                                    `/${notification._id}/read`,

                                    "PATCH"

                                );

                                await loadNotifications();

                            } catch (error) {

                                showError(error);

                                button.disabled = false;

                            }

                        }

                    );

                    article.appendChild(button);
                }

                list.appendChild(article);

            });

        } catch (error) {

            showError(error);

        } finally {

            refreshButton.disabled = false;

        }
    }

    // Mark all notifications as read

    markAllButton.addEventListener(

        "click",

        async () => {

            markAllButton.disabled = true;

            try {

                await notificationRequest(

                    "/read-all",

                    "PATCH"

                );

                await loadNotifications();

            } catch (error) {

                showError(error);

                markAllButton.disabled = false;

            }

        }

    );

    // Refresh notification list

    refreshButton.addEventListener(

        "click",

        loadNotifications

    );

    await loadNotifications();

}
