const net = require('net');

class RecommendationTcpClient {
    constructor(host, port) {
        this.host = host;
        this.port = port;
        this.clientSocket = new net.Socket();
        this.isConnected = false;
        // Queue to handle multiple requests from the server
        this.requestQueue = [];
        this.setupListeners();
    }

    setupListeners() {
        this.clientSocket.on('data', (data) => {
            const response = data.toString().trim();
            
            // free the oldest pending request in the queue
            if (this.requestQueue.length > 0) {
                const pendingRequest = this.requestQueue.shift();
                pendingRequest.resolve(response);
            }
        });

        this.clientSocket.on('error', (err) => {
            console.error('[TCP Client] Connection error:', err.message);
            
            // Reject all pending requests if the socket crashes
            while (this.requestQueue.length > 0) {
                const pendingRequest = this.requestQueue.shift();
                pendingRequest.reject(err);
            }
        });

        this.clientSocket.on('close', () => {
            this.isConnected = false;
            console.log('[TCP Client] Connection closed.');
        });
    }

    connect() {
        return new Promise((resolve, reject) => {
            if (this.isConnected) {
                return resolve();
            }

            this.clientSocket.connect(this.port, this.host, () => {
                this.isConnected = true;
                console.log(`[TCP Client] Connected to C++ server at ${this.host}:${this.port}`);
                resolve();
            });

            // Handle connection failure
            this.clientSocket.once('error', (err) => {
                reject(err);
            });
        });
    }

    /*
       Generic method to send a command and wait for the Cpp server's response
     */
    sendCommand(command) {
        return new Promise((resolve, reject) => {
            if (!this.isConnected) {
                return reject(new Error('TCP Client is not connected.'));
            }

            // Push the resolve/reject to the queue
            this.requestQueue.push({resolve, reject});
            
            // Send the command with a \n character
            this.clientSocket.write('${command}\n');
        });
    }

    /*
       Reports a product view for a new user
     */
    async sendPostRequest(userId, productId) {
        try {
            const response = await this._sendCommand('POST ${userId} ${productId}');
            // Check if the Cpp server returned '201 Created'
            return response.includes('201');
        } catch (error) {
            console.error('[TCP Client] POST request failed:', error);
            return false;
        }
    }

    /*
       Reports a product view for an existing user
     */
    async sendPatchRequest(userId, productId) {
        try {
            const response = await this._sendCommand('PATCH ${userId} ${productId}');
            // Check if the Cpp server returned '204 No Content'
            return response.includes('204');
        } catch (error) {
            console.error('[TCP Client] PATCH request failed:', error);
            return false;
        }
    }
}

module.exports = RecommendationTcpClient;