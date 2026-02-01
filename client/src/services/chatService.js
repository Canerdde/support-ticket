import * as signalR from '@microsoft/signalr';

class ChatService {
    connection = null;
    callbacks = [];

    itCallbacks = [];

    async start(token) {
        if (this.connection) return;

        const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5050/api';
        const hubUrl = `${baseUrl.replace(/\/api$/, '')}/chatHub`;

        this.connection = new signalR.HubConnectionBuilder()
            .withUrl(hubUrl, {
                accessTokenFactory: () => token
            })
            .withAutomaticReconnect()
            .configureLogging(signalR.LogLevel.None) // Silence logs
            .build();

        this.connection.on('ReceiveMessage', (message) => {
            this.callbacks.forEach(cb => cb(message));
        });

        this.connection.on('ITUserConnected', (user) => {
            this.itCallbacks.forEach(cb => cb({ type: 'connected', user }));
        });

        this.connection.on('ITUserDisconnected', (data) => {
            this.itCallbacks.forEach(cb => cb({ type: 'disconnected', userId: data.userId }));
        });

        try {
            await this.connection.start();
            console.log('SignalR Chat Connected');
        } catch (err) {
            // console.error('SignalR Chat connection error: ', err);
            setTimeout(() => this.start(token), 5000);
        }
    }

    onMessage(callback) {
        this.callbacks.push(callback);
        return () => {
            this.callbacks = this.callbacks.filter(cb => cb !== callback);
        };
    }

    onITStatusChange(callback) {
        this.itCallbacks.push(callback);
        return () => {
            this.itCallbacks = this.itCallbacks.filter(cb => cb !== callback);
        };
    }

    async sendMessage(content) {
        if (this.connection) {
            await this.connection.invoke('SendMessage', content);
        }
    }

    async getOnlineIT() {
        if (this.connection && this.connection.state === signalR.HubConnectionState.Connected) {
            return await this.connection.invoke('GetOnlineITPersonnel');
        }
        return [];
    }

    stop() {
        if (this.connection) {
            this.connection.stop();
            this.connection = null;
        }
    }
}

const chatService = new ChatService();
export default chatService;
