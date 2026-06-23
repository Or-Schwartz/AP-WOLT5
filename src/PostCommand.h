#ifndef POST_COMMAND_H
#define POST_COMMAND_H

#include <stdexcept>
#include "ICommand.h"
#include "IUserInterface.h"
#include "IDataManager.h"

class PostCommand : public ICommand {
    private:
        IDataManager* dm;
        IUserInterface* ui;
    public:
        PostCommand(IDataManager* dm, IUserInterface* ui);
        // Executes POST: adds user only if they don't exist yet.
        void execute(const std::vector<std::string>& args) override;
};

#endif