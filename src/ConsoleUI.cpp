#include "ConsoleUI.h"

ConsoleUI::ConsoleUI(std::istream& in, std::ostream& out) : cin(in), cout(out) {}

std::string ConsoleUI::readCommand() {
    std::string line;
    //While the input is not empty we get it.
    if (!std::getline(cin, line)) {
        return "";
    }
    return line;
}

void ConsoleUI::writeOutput(const std::string& output) {
    //If the output is not empty, we keep writing it
    if (!output.empty()) {
        cout << output << std::endl;
    }
}

void ConsoleUI::displayError(const std::string& error) {
    // Right now we keep that empty.
}