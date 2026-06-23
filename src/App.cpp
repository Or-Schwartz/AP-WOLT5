#include "App.h"
#include <sstream>
#include <vector>
#include <stdexcept>

App::App(IUserInterface* ui, ICommandFactory* factory) : ui(ui), factory(factory) {}
App::~App() {}

void App::run() {
    while (true) {
        std::string line = ui->readCommand();
        if (line.empty()) continue;

        std::stringstream ss(line);
        std::string name;
        ss >> name;

        ICommand* cmd = factory->createCommand(name);

        if (cmd == nullptr) {
            ui->writeOutput("400 Bad Request");
            continue;
        }

        std::vector<std::string> args;
        std::string arg;
        while (ss >> arg) args.push_back(arg);

        // Catch errors thrown by commands and send them to the client.
        try {
            cmd->execute(args);
        } catch (const std::exception& e) {
            ui->writeOutput(e.what());
        }
    }
}