#ifndef CONSOLE_UI_H
#define CONSOLE_UI_H

#include "IUserInterface.h"
#include <iostream>
#include <string>

class ConsoleUI : public IUserInterface {
private:
    std::istream& cin;
    std::ostream& cout;

public:
    ConsoleUI(std::istream& in = std::cin, std::ostream& out = std::cout);
    std::string readCommand() override;
    void writeOutput(const std::string& output) override;
    void displayError(const std::string& error) override;
};

#endif