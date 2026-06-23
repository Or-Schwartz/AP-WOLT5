#include "TcpSocketUI.h"
#include <unistd.h>
#include <sys/socket.h>
#include <stdexcept>

TcpSocketUI::TcpSocketUI(int cliSocket) : cliSocket(cliSocket) {}

std::string TcpSocketUI::readCommand() {
    std::string command;
    char buffer;
    ssize_t bytesRead;

    // Read byte by byte until we get a \n
    while ((bytesRead = read(cliSocket, &buffer, 1)) > 0) {
        if (buffer == '\n') {
            break;
        }
        // Ignore carriage return if the client sends \r\n
        if (buffer != '\r') {
            command += buffer;
        }
    }

    if (bytesRead < 0) {
        throw std::runtime_error("Error reading from socket.");
    }

    return command;
}

void TcpSocketUI::writeOutput(const std::string& output) {
    // adding a new line in the end
    std::string newLinedOutput = output + "\n";
    
    ssize_t bytesSent = write(cliSocket, newLinedOutput.c_str(), newLinedOutput.length());
    
    if (bytesSent < 0) {
        throw std::runtime_error("Error writing to socket.");
    }
}

void TcpSocketUI::displayError(const std::string& error) {
    writeOutput(error);
}