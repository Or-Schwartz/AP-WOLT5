#include "PostCommand.h"

PostCommand::PostCommand(IDataManager* dm, IUserInterface* ui) : dm(dm), ui(ui) {}

void PostCommand::execute(const std::vector<std::string>& args) {
    if (args.size() < 2) {
        throw std::invalid_argument("400 Bad Request");
    }

    std::string userID = args.at(0);

    // User must not exist yet for POST.
    if (dm->checkUserExists(userID)) {
        throw std::runtime_error("404 Not Found");
    }

    std::vector<std::string> products(args.begin() + 1, args.end());
    dm->saveData(userID, products);
    if (ui != nullptr) {
        ui->writeOutput("201 Created");
    }
}