#ifndef ADD_H
#define ADD_H

#include <string>
#include <vector>
#include "ICommand.h"
#include "IUserInterface.h"
#include "IDataManager.h"

class AddCommand: public ICommand {
    private:
        IDataManager* dm;
    public:
        AddCommand(IDataManager* dm);
        //This is the execution function.
        void execute(const std::vector<std::string>& args) override;
};

#endif