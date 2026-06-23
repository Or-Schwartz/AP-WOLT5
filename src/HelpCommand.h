#ifndef HELP_H
#define HELP_H

#include <string>
#include <vector>
#include "ICommand.h"
#include "IUserInterface.h"

class HelpCommand: public ICommand {
    private:
        IUserInterface* ui;
    public:
        HelpCommand(IUserInterface* ui);
        //This is the execution function.
        void execute(const std::vector<std::string>& args) override;
};

#endif
