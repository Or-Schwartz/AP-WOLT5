#include "RecommendCommand.h"
#include "IDataManager.h"
#include "ICommand.h"
#include "IRecommendationEngine.h"
#include "IUserInterface.h"

//constructor.
RecommendCommand::RecommendCommand(IDataManager* dm, IRecommendationEngine* engine, IUserInterface* uif)
    : dataManager(dm), recommendationEngine(engine), userInterface(uif) {} 


// checks if the input is correct and if so calls recommend using an instance of IRecommendationEngine
// which returns us a list of recomendations, then we print the list using an instance of IUserInterface.
void RecommendCommand::execute(const std::vector<std::string>& args){
    //the first arrgument must be recommend and there must be 3 args when the second is the userID and the
    //third one is the productId so if one of those conditions aint right we just return.
    if(args.size() != 2 || !this->recommendationEngine || !this->dataManager){
        return;
    }

    //get the userId and productId from args, and create a recommendationList using recommend from BasicReommendationEngine.
    std::string userId = args[0];
    std::string productId = args[1];
    std::vector<std::string> recommendations = recommendationEngine->recommend(userId, productId);

    //means that there are no recommendations so we just return nothing
    if(recommendations.empty()){
        return;
    }

    std::string output = "";
    size_t limit = (recommendations.size() > 10) ? 10 : recommendations.size();
    for (size_t i = 0; i < limit; ++i) {
        output += recommendations[i];
        
        //added space after each recommendation except the last one.
        if (i < limit - 1) {
            output += " ";
        }
    }
    //added \n in the end of the list and print it out.
    output += " ";
    userInterface->writeOutput(output);
}

