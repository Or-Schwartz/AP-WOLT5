#include <gtest/gtest.h>
#include <map>
#include <string>
#include <vector>
#include <algorithm>

#include "IDataManager.h"
#include "IRecommendationEngine.h"
#include "IUserInterface.h"
#include "RecommendCommand.h"

class TestUserInterface : public IUserInterface {
public:
    std::string lastOutput;
    TestUserInterface() : lastOutput("") {}

    void writeOutput(const std::string& text) override {
        lastOutput = text;
    }
    
    // handles error display
    void displayError(const std::string& output) override {}
    
    // returns empty command for testing
    std::string readCommand() override { return ""; }
};

class TestDataManager : public IDataManager {
public:
    std::map<std::string, std::vector<std::string>> _data;
    TestDataManager() : _data({}) {}

    void saveData(const std::string& u, const std::vector<std::string>& p) override {
        _data[u] = p;
    }

    // retrieves purchases for a specific user
    std::vector<std::string> getUserPurchases(const std::string& userId) override {
        return _data[userId];
    }

    void loadData() override {}
    
    // returns all data in the system
    std::map<std::string, std::vector<std::string>> getAllData() override {
        return _data;
    }

    // checks if user key exists in the map
    bool checkUserExists(const std::string& userId) override {
        return _data.count(userId) > 0;
    }

    // same as checkUserExists, used by DeleteCommand
    bool userExists(const std::string& userId) override {
        return _data.count(userId) > 0;
    }

    // adds products to existing user
    void appendPurchases(const std::string& userId, const std::vector<std::string>& productIds) override {
        for (const auto& p : productIds) _data[userId].push_back(p);
    }

    // removes specific products from a user
    void removePurchases(const std::string& userId, const std::vector<std::string>& productIds) override {
        if (_data.count(userId)) {
            auto& vec = _data[userId];
            for (const auto& p : productIds) {
                vec.erase(std::remove(vec.begin(), vec.end(), p), vec.end());
            }
        }
    }
};

class TestRecommendationEngine : public IRecommendationEngine {
public:
    std::vector<std::string> forcedResults;
    TestRecommendationEngine() : forcedResults({}) {}

    // provides pre-defined recommendations for testing
    std::vector<std::string> recommend(const std::string& u, const std::string& p) override {
        return forcedResults;
    }
};

TEST(RecommendCommandTest, WritesRecommendationsToUI) {
    TestUserInterface ui;
    TestDataManager dm;
    TestRecommendationEngine engine;
    
    engine.forcedResults = {"prodA", "prodB"};
    RecommendCommand cmd(&dm, &engine, &ui);
    cmd.execute({"user1", "prod1"});
    EXPECT_EQ(ui.lastOutput, "prodA prodB ");
}

TEST(RecommendCommandTest, LimitsOutputToTenProducts) {
    TestUserInterface ui;
    TestDataManager dm;
    TestRecommendationEngine engine;
    
    for(int i = 0; i < 15; ++i) {
        engine.forcedResults.push_back("p" + std::to_string(i));
    }
    
    RecommendCommand cmd(&dm, &engine, &ui);
    cmd.execute({"user1", "prod1"});
    
    std::string expected = "p0 p1 p2 p3 p4 p5 p6 p7 p8 p9 ";
    EXPECT_EQ(ui.lastOutput, expected);
}

TEST(RecommendCommandTest, HandlesEmptyResults) {
    TestUserInterface ui;
    TestDataManager dm;
    TestRecommendationEngine engine;
    
    engine.forcedResults.clear();
    ui.lastOutput = ""; 
    
    RecommendCommand cmd(&dm, &engine, &ui);
    cmd.execute({"user1", "prod1"});

    EXPECT_EQ(ui.lastOutput, "");
}