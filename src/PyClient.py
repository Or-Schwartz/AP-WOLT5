import socket
import sys

def main():
    # making sure that we actually get the arguments
    if len(sys.argv) != 3:
        print("Usage: python3 client.py <server_ip> <server_port>")
        sys.exit(1)

    server_ip = sys.argv[1]
    
    try:
        server_port = int(sys.argv[2])
    except ValueError:
        print("Error: Port must be an integer.")
        sys.exit(1)

    # Creating a TCP socket
    client_socket = socket.socket(socket.AF_INET, socket.SOCK_STREAM)

    try:
        # We try to establish a single connection to the server for the entire session
        client_socket.connect((server_ip, server_port))
        
        while True:
            try:
                # Waiting for user input from the console
                command = input()
                
                # Skip empty lines to prevent sending empty requests
                if not command.strip():
                    continue
                    
                # Send the command to the server, add a newline character
                client_socket.sendall((command + "\n").encode('utf-8'))
                
                # Receive the response from the server
                response = client_socket.recv(4096).decode('utf-8')
                
                # If recv returns an empty string, the server closed the connection
                if not response:
                    break
                    
                # Print the response to the screen
                # Using end='' because the server's output already includes newlines
                print(response, end='')
                
            except EOFError:
                # Handle Ctrl+D gracefully to exit the loop
                break
            except KeyboardInterrupt:
                # Handle Ctrl+C gracefully
                print()
                break
                
    except ConnectionRefusedError:
        print("Error: Could not connect to the server.")
    except Exception as e:
        print(f"An unexpected error occurred: {e}")
    finally:
        # Always ensure the socket is properly closed upon exit
        client_socket.close()

if __name__ == "__main__":
    main()