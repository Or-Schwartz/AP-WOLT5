#ifndef ICOMMAND_H
#define ICOMMAND_H
#include <string>
#include <vector>
//this interface has the execute function which makes every class that implemnts 
//this interface run this function which will do the thing that the class is supposed to do
class ICommand {
    public:
        virtual ~ICommand() = default;
        virtual void execute(const std::vector<std::string>& args) = 0;
};


#endif
