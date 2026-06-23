#ifndef RECOMMENDCOMMAND_H
#define RECOMMENDCOMMAND_H
#include <string>
#include <vector>
#include "ICommand.h"
#include "IRecommendationEngine.h"
#include "IUserInterface.h"

class RecommendCommand : public ICommand {
private:
    IDataManager* dataManager;
    IRecommendationEngine* recommendationEngine;
    IUserInterface* userInterface;

public:
    //constructor.
    RecommendCommand(IDataManager* dm, IRecommendationEngine* engine, IUserInterface* uif);
    
    // checks if the input is correct and if so calls recommend using an instance of IRecommendationEngine
    // which returns us a list of recomendations, then we print the list using an instance of IUserInterface.
    void execute(const std::vector<std::string>& args) override;
};

#endif