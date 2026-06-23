#ifndef COMMAND_FACTORY_H
#define COMMAND_FACTORY_H

#include "ICommandFactory.h"
#include "IDataManager.h"
#include "IUserInterface.h"
#include "IRecommendationEngine.h"
#include <map>

class CommandFactory : public ICommandFactory {
    private:
        std::map<std::string, ICommand*> commands;
    public:
        CommandFactory(IDataManager* dm, IUserInterface* ui, IRecommendationEngine* re);
        ~CommandFactory();
        // Returns the command matching the given name, or nullptr if unknown.
        ICommand* createCommand(const std::string& name) override;
};

#endif