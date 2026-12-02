
const Notification =
    require("../models/notification.model");

// Get current user's notifications

async function getNotifications(req, res) {

    const notifications = await Notification.find({

        user: req.user._id

    }).sort({

        createdAt: -1

    }).limit(100);

    const unreadCount =
        await Notification.countDocuments({

            user: req.user._id,

            isRead: false

        });

    res.json({

        success: true,

        unreadCount,

        notifications

    });

}

// Mark individual notification as read

async function markAsRead(req, res) {

    if (!/^[a-fA-F0-9]{24}$/.test(req.params.id)) {

        return res.status(400).json({

            errors: ["Invalid notification ID."]

        });

    }

    const notification =
        await Notification.findOneAndUpdate(

            {

                _id: req.params.id,

                user: req.user._id

            },

            {

                $set: {

                    isRead: true

                }

            },

            {

                new: true

            }

        );

    if (!notification) {

        return res.status(404).json({

            errors: ["Notification not found."]

        });

    }

    res.json({

        success: true,

        notification

    });

}

// Mark all notifications as read

async function markAllAsRead(req, res) {

    await Notification.updateMany(

        {

            user: req.user._id,

            isRead: false

        },

        {

            $set: {

                isRead: true

            }

        }

    );

    res.json({

        success: true,

        message: "All notifications marked as read."

    });

}

module.exports = {

    getNotifications,

    markAsRead,

    markAllAsRead

};
