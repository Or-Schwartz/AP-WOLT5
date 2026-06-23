#ifndef DELETECOMMAND_H
#define DELETECOMMAND_H

#include <string>
#include <vector>
#include "ICommand.h"
#include "IUserInterface.h"
#include "IDataManager.h"

class DeleteCommand: public ICommand {
    private:
        IDataManager* dm;
        IUserInterface* userI;
    public:
        //constructor.
        DeleteCommand(IDataManager* dm,IUserInterface* ui);
        //This is the execution function.
        void execute(const std::vector<std::string>& args) override;
};

#endif