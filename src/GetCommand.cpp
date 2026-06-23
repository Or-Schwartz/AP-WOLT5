#include "GetCommand.h"
#include "IDataManager.h"
#include "ICommand.h"
#include "IRecommendationEngine.h"
#include "IUserInterface.h"

GetCommand::GetCommand(IDataManager* dm, IRecommendationEngine* engine, IUserInterface* uif)
    : dataManager(dm), recommendationEngine(engine), userInterface(uif) {} 

void GetCommand::execute(const std::vector<std::string>& args) {
    // 1. Syntactic Validation: GET requires exactly 2 arguments (userId, productId).
    // If invalid, send 400 Bad Request so the TCP client does not hang.
    if (args.size() != 2 || !this->recommendationEngine || !this->dataManager || !this->userInterface) {
        if (this->userInterface) {
            this->userInterface->writeOutput("400 Bad Request");
        }
        return;
    }

    std::string userId = args[0];
    std::string productId = args[1];

    // 2. Logical Validation: Ensure the user exists in the system.
    // If missing, protocol requires sending 404 Not Found.
    if (!this->dataManager->userExists(userId)) {
        this->userInterface->writeOutput("404 Not Found");
        return;
    }

    // 3. Fetch recommendations using the existing engine
    std::vector<std::string> recommendations = this->recommendationEngine->recommend(userId, productId);

    // 4. Protocol formatting: Must start with "200 Ok" followed by two newlines.
    std::string output = "200 Ok\n\n";

    if (!recommendations.empty()) {
        size_t limit = (recommendations.size() > 10) ? 10 : recommendations.size();
        for (size_t i = 0; i < limit; ++i) {
            output += recommendations[i];
            
            // Add space between recommendation IDs
            if (i < limit - 1) {
                output += " ";
            }
        }
    }


    this->userInterface->writeOutput(output);
}