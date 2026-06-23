#ifndef PATCH_COMMAND_H
#define PATCH_COMMAND_H

#include <stdexcept>
#include "ICommand.h"
#include "IUserInterface.h"
#include "IDataManager.h"

class PatchCommand : public ICommand {
    private:
        IDataManager* dm;
        IUserInterface* ui;
    public:
        PatchCommand(IDataManager* dm, IUserInterface* ui);
        // Executes PATCH: adds data only if the user already exists.
        void execute(const std::vector<std::string>& args) override;
};

#endif