#include "DeleteCommand.h"
#include "IUserInterface.h"
#include <stdexcept>
DeleteCommand::DeleteCommand(IDataManager* dm, IUserInterface* ui) : dm(dm), userI(ui) {}

void DeleteCommand::execute(const std::vector<std::string>& args) {
    //If there's less than 2 arguments we do nothing.
    if (args.size() < 2)
    {
        userI->writeOutput("400 Bad Request");
        return;
    }
    //Now we get the user id and the products ids
    std::string userID = args.at(0);
    //we check if the user exists and if not we throw an exception.
    if (!dm->userExists(userID)) {
        userI->writeOutput("404 Not Found");
        return;
    }
    //gets all the products ids and uses removePurchases of IDataManager to remove them.
    std::vector<std::string> prid;
    for (int i = 1; i < args.size(); i++)
    {
        prid.push_back(args.at(i));
    }
    dm->removePurchases(userID, prid);
    userI->writeOutput("204 No Content");
}