#ifndef IRECOMMENDATIONENGINE_H
#define IRECOMMENDATIONENGINE_H
#include <string>
#include <vector>
#include "IDataManager.h"
//this interface has the recomend function which makes every class that implemnts it
//have the ability to run the recommend function which will recommend an item from the app
class IRecommendationEngine {
    public:
        //constructor.
        virtual ~IRecommendationEngine() = default;
        //the main recommendation pipeline. the functions user other functions in order to get the top 10 scores
        //and returns it.
        virtual std::vector<std::string> recommend(const std::string& userId, const std::string& productId) = 0;
};

#endif


