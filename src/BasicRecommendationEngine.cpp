#include "BasicRecommendationEngine.h"
#include "IRecommendationEngine.h"
#include "IDataManager.h"
#include <map>

//constructor.
BasicRecommendationEngine::BasicRecommendationEngine(IDataManager* dm) : dataManager(dm) {};


//the main recommendation pipeline. the functions user other functions in order to get the top 10 scores
//and returns it.
std::vector<std::string> BasicRecommendationEngine::recommend(const std::string& userId, const std::string& productId) {
    //get the entire map of the users and products and check if the user is indeed in the map.
    std::map<std::string, std::vector<std::string>> allData = dataManager->getAllData();

    if (allData.count(userId) == 0) {
        return std::vector<std::string>();
    }

    //executes the recommendation pipeline.
    std::map<std::string, int> weights = calculateUserWeights(userId, productId, allData);
    std::map<std::string, int> scores = calculateProductScores(userId, productId, weights, allData);
    //sorts the list and returns only the top 10 scores.
    return sortAndFilter(scores);
}


//iterates over all users to find those who watched the anchor product. 
//it returns a map of these users and their similarity weight (amount of common products).
std::map<std::string, int> BasicRecommendationEngine::calculateUserWeights(const std::string& userId, const std::string& productId, 
std::map<std::string, std::vector<std::string>>& allData) {
    std::vector<std::string> targetProducts = allData[userId];
    std::map<std::string, int> userWeights;

    //this entire loop calculated
    for (std::map<std::string, std::vector<std::string>>::iterator it = allData.begin(); it != allData.end(); ++it) {
        std::string otherUserId = it->first;
        std::vector<std::string> otherProducts = it->second;
        //we dont compare the user to itself
        if (otherUserId == userId) {
        continue;
        }

        //we are searching if the current user has watched the "anchor" the product we are trying to decide
        //if he did we stop searching and put true otherwise its false.
        bool watchedAnchor = false;
        for (size_t i = 0; i < otherProducts.size(); ++i) {
        if (otherProducts[i] == productId) {
            watchedAnchor = true;
            break;
            }
        }
        //if he didnt watch the anchor we dont have a reason to continue with this user.
        if (!watchedAnchor) {
        continue;
        }
        

        //this calculated the weight for the current user which means the amount of products that are the same
        //as our original user which is the weight and then puts it into the userWeight array.
        int weight = 0;
        for (size_t i = 0; i < otherProducts.size(); ++i) {
            bool foundInTarget = false;
            //we are searching if there is a product that is the same as the target product and if there is we break and add 1 to the weight.
            for (size_t j = 0; j < targetProducts.size(); ++j) {
                if (otherProducts[i] == targetProducts[j]) {
                    foundInTarget = true;
                    break;
                }
            }
            if (foundInTarget) {
                weight++;
            }
        }
        if (weight > 0) {
        userWeights[otherUserId] = weight;
        }
    }
    return userWeights;
}

//calculates the total score for all unwatched products by summing up the weights 
//of the similar users who watched them and returns the map of the weights.
std::map<std::string, int> BasicRecommendationEngine::calculateProductScores(const std::string& targetUserId, const std::string& anchorProductId, 
std::map<std::string, int>& userWeights, std::map<std::string, std::vector<std::string>>& allData) {

    std::map<std::string, int> productScores;
    std::vector<std::string> targetProducts = allData[targetUserId];
    //goes over the filtered users and their computed weights
    for (std::map<std::string, int>::iterator it = userWeights.begin(); it != userWeights.end(); ++it) {
        std::string similarUserId = it->first;
        int weight = it->second;
        std::vector<std::string> similarUserProducts = allData[similarUserId];

        //score unwatched products based on the weight of the similar to the original user.
        for (size_t i = 0; i < similarUserProducts.size(); ++i) {
            std::string p = similarUserProducts[i];
            
            //dont recommend the anchor product itself
            if (p == anchorProductId) {
                continue;
            }
            
            //check if the target user has already watched this product
            bool alreadyWatched = false;
            for (size_t j = 0; j < targetProducts.size(); ++j) {
                if (targetProducts[j] == p) {
                    alreadyWatched = true;
                    break;
                }
            }
            //add the weight to the product's total score
            if (!alreadyWatched) {
                productScores[p] += weight;
            }
        }
    }

    return productScores;
}

//this functions gets all the product scores that we calculted in calculateProductsScores function and
//sorts them using basic bubble sort and then returns only the first 10 (if there are less then 10 then the entire list).
std::vector<std::string> BasicRecommendationEngine::sortAndFilter(std::map<std::string, int>& productScores) 
{
    std::vector<std::pair<std::string, int>> sortedProducts;
    for (std::map<std::string, int>::iterator it = productScores.begin(); it != productScores.end(); ++it) {
        sortedProducts.push_back(*it);
    }
    //sorting all the recommendations using buble sort.
    for (size_t i = 0; i < sortedProducts.size(); ++i) {
        for (size_t j = 0; j < sortedProducts.size() - 1 - i; ++j) {
            bool swapNeeded = false;

            //primary sort condition descending order by score.
            if (sortedProducts[j].second < sortedProducts[j+1].second) {
                swapNeeded = true;
            }

            //secondary sort condition ascending order by product ID (converted to int).
            else if (sortedProducts[j].second == sortedProducts[j+1].second) {
                if (sortedProducts[j].first > sortedProducts[j+1].first) {
                    swapNeeded = true;
                }
            }

            if (swapNeeded) {
                std::pair<std::string, int> temp = sortedProducts[j];
                sortedProducts[j] = sortedProducts[j+1];
                sortedProducts[j+1] = temp;
            }
        }
    }

    //we only put 10 recommendations maximum.
    std::vector<std::string> finalRecommendations;
    int count = 0;

    for (size_t i = 0; i < sortedProducts.size(); ++i) {
        if (count >= 10) {
            break;
        }
        finalRecommendations.push_back(sortedProducts[i].first);
        count++;
    }

    return finalRecommendations;
}