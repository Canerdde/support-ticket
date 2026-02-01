import * as signalR from '@microsoft/signalr';
import useAuthStore from '../store/authStore';
import useNotificationStore from '../store/notificationStore';

class NotificationService {
    connection = null;

    async start() {
        if (this.connection) return;

        const token = useAuthStore.getState().token;
        if (!token) return;

        this.connection = new signalR.HubConnectionBuilder()
            .withUrl("http://localhost:5050/notificationHub", {
                accessTokenFactory: () => token
            })
            .withAutomaticReconnect()
            .build();

        this.connection.on("ReceiveNotification", (message) => {
            useNotificationStore.getState().addNotification({
                id: Date.now(),
                message,
                time: new Date(),
                read: false
            });
            // You could also add a browser notification here if permitted
        });

        try {
            await this.connection.start();
            console.log("[SignalR] Connected.");
        } catch (err) {
            console.error("[SignalR] Connection failed: ", err);
            setTimeout(() => this.start(), 5000);
        }
    }

    async stop() {
        if (this.connection) {
            await this.connection.stop();
            this.connection = null;
        }
    }
}

const notificationService = new NotificationService();
export default notificationService;
