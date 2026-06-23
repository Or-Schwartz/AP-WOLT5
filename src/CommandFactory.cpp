#include "CommandFactory.h"
#include "PostCommand.h"
#include "PatchCommand.h"
#include "HelpCommand.h"
#include "DeleteCommand.h"
#include "GetCommand.h"

CommandFactory::CommandFactory(IDataManager* dm, IUserInterface* ui, IRecommendationEngine* re) {
    // Register all known commands here.
    commands["POST"]  = new PostCommand(dm, ui);
    commands["PATCH"] = new PatchCommand(dm, ui);
    commands["help"]  = new HelpCommand(ui);
    commands["DELETE"] = new DeleteCommand(dm, ui);
    commands["GET"]    = new GetCommand(dm, re, ui);
}

CommandFactory::~CommandFactory() {
    for (auto& pair : commands) {
        delete pair.second;
    }
}

ICommand* CommandFactory::createCommand(const std::string& name) {
    auto it = commands.find(name);
    if (it != commands.end()) {
        return it->second;
    }
    return nullptr;
}