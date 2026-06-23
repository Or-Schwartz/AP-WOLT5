#ifndef TCPSOCKETUI_H
#define TCPSOCKETUI_H

#include "IUserInterface.h"
#include <iostream>
#include <string>

class TcpSocketUI : public IUserInterface {
private:
    int cliSocket;

public:
    TcpSocketUI(int cliSocket);
    std::string readCommand() override;
    void writeOutput(const std::string& output) override;
    void displayError(const std::string& error) override;
};

#endif