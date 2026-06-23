#ifndef ICOMMAND_FACTORY_H
#define ICOMMAND_FACTORY_H

#include "ICommand.h"
#include <string>

// Interface for creating commands by name.
class ICommandFactory {
    public:
        virtual ~ICommandFactory() = default;
        virtual ICommand* createCommand(const std::string& name) = 0;
};

#endif