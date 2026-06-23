#include "AddCommand.h"

AddCommand::AddCommand(IDataManager* dm) : dm(dm) {}

void AddCommand::execute(const std::vector<std::string>& args) {
    //If there's less than 2 arguments we do nothing.
    if (args.size() < 2)
    {
        return;
    }
    //Now we get the user id and the products ids
    std::string userID = args.at(0);
    std::vector<std::string> prid;
    for (int i = 1; i < args.size(); i++)
    {
        prid.push_back(args.at(i));
    }
    dm->saveData(userID, prid);
}