#ifndef IUSER_INTERFACE_H
#define IUSER_INTERFACE_H

#include <string>

//this interface has the things need to be in the user interface. all the classes that implements it need to
//have the ability to run the functions declared here.
class IUserInterface {
    public:
        virtual ~IUserInterface() = default;
        //This function reads the command of the user.
        virtual std::string readCommand() = 0;
        //This command writes the output to the user.
        virtual void writeOutput(const std::string& output) = 0;
        //This command displays an error if occurs.
        virtual void displayError(const std::string& output) = 0;
};

#endif
