#ifndef BASICRECOMMENDATIONENGINE_H
#define BASICRECOMMENDATIONENGINE_H
#include "IRecommendationEngine.h"
class BasicRecommendationEngine : public IRecommendationEngine {
private:
    IDataManager* dataManager;

    //iterates over all users to find those who watched the anchor product. 
    //it returns a map of these users and their similarity weight (amount of common products).
    std::map<std::string, int> calculateUserWeights(const std::string& targetUserId, const std::string& anchorProductId, std::map<std::string, std::vector<std::string>>& allData);
    
    //calculates the total score for all unwatched products by summing up the weights 
    //of the similar users who watched them and returns the map of the weights.
    std::map<std::string, int> calculateProductScores(const std::string& targetUserId, const std::string& anchorProductId, std::map<std::string, int>& userWeights, std::map<std::string, std::vector<std::string>>& allData);
    
    //this functions gets all the product scores that we calculted in calculateProductsScores function and
    //sorts them using basic bubble sort and then returns only the first 10 (if there are less then 10 then the entire list).
    std::vector<std::string> sortAndFilter(std::map<std::string, int>& productScores);

public:
    //constructor.
    BasicRecommendationEngine(IDataManager* dm);
    
    //the main recommendation pipeline. the functions user other functions in order to get the top 10 scores
    //and returns it.
    std::vector<std::string> recommend(const std::string& userId, const std::string& productId) override;
};
#endif