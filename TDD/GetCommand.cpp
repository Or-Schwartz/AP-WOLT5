#include <gtest/gtest.h>
#include <string>
#include <vector>

#include "GetCommand.h"
#include "IUserInterface.h"
#include "IDataManager.h"
#include "IRecommendationEngine.h"

class MockUIForGet : public IUserInterface {
public:
    std::string lastOutput;

    std::string readCommand() override { return ""; }
    
    void writeOutput(const std::string& text) override {
        lastOutput = text;
    }
    
    void displayError(const std::string& error) override {}
};

class MockDataManagerForGet : public IDataManager {
public:
    bool shouldExist = true; 

    bool checkUserExists(const std::string& userId) override {
        return shouldExist;
    }

    bool userExists(const std::string& userId) override {
        return shouldExist;
    }

    void saveData(const std::string& userId, const std::vector<std::string>& productIds) override {}
    void loadData() override {}
    std::vector<std::string> getUserPurchases(const std::string& userId) override { return {}; }
    std::map<std::string, std::vector<std::string>> getAllData() override { return {}; }
    void appendPurchases(const std::string& userId, const std::vector<std::string>& productIds) override {}
    void removePurchases(const std::string& userId, const std::vector<std::string>& productIds) override {}
};

class MockEngineForGet : public IRecommendationEngine {
public:
    std::vector<std::string> mockRecs; 

    std::vector<std::string> recommend(const std::string& userId, const std::string& productId) override {
        return mockRecs;
    }
};

class GetCommandTest : public ::testing::Test {
protected:
    MockUIForGet mockUI;
    MockDataManagerForGet mockDM;
    MockEngineForGet mockEngine;
    GetCommand* getCmd;

    void SetUp() override {
        getCmd = new GetCommand(&mockDM, &mockEngine, &mockUI);
    }

    void TearDown() override {
        delete getCmd;
    }
};

TEST_F(GetCommandTest, MissingAllArgumentsReturns400) {
    getCmd->execute({});
    EXPECT_EQ(mockUI.lastOutput, "400 Bad Request");
}

TEST_F(GetCommandTest, MissingOneArgumentReturns400) {
    getCmd->execute({"user1"});
    EXPECT_EQ(mockUI.lastOutput, "400 Bad Request");
}

TEST_F(GetCommandTest, TooManyArgumentsReturns400) {
    getCmd->execute({"user1", "prod1", "extraArg"});
    EXPECT_EQ(mockUI.lastOutput, "400 Bad Request");
}

TEST_F(GetCommandTest, NonExistentUserReturns404) {
    mockDM.shouldExist = false;
    getCmd->execute({"ghostUser", "104"});
    EXPECT_EQ(mockUI.lastOutput, "404 Not Found");
}

TEST_F(GetCommandTest, ValidRequestReturns200WithRecommendations) {
    mockDM.shouldExist = true;
    mockEngine.mockRecs = {"105", "106", "111"};
    getCmd->execute({"user1", "104"});
    std::string expectedOutput = "200 Ok\n\n105 106 111";
    EXPECT_EQ(mockUI.lastOutput, expectedOutput);
}

TEST_F(GetCommandTest, ValidRequestWithNoRecommendationsReturnsEmpty200) {
    mockDM.shouldExist = true;
    mockEngine.mockRecs = {};
    getCmd->execute({"user1", "104"});
    std::string expectedOutput = "200 Ok\n\n";
    EXPECT_EQ(mockUI.lastOutput, expectedOutput);
}

TEST_F(GetCommandTest, ExactlyTenRecommendations) {
    mockDM.shouldExist = true;
    mockEngine.mockRecs = {"p1", "p2", "p3", "p4", "p5", "p6", "p7", "p8", "p9", "p10"};
    getCmd->execute({"user1", "104"});
    std::string expectedOutput = "200 Ok\n\np1 p2 p3 p4 p5 p6 p7 p8 p9 p10";
    EXPECT_EQ(mockUI.lastOutput, expectedOutput);
}

TEST_F(GetCommandTest, MoreThanTenRecommendationsTruncatesToTen) {
    mockDM.shouldExist = true;
    mockEngine.mockRecs = {
        "p1", "p2", "p3", "p4", "p5", "p6", "p7", "p8", "p9", "p10", 
        "p11", "p12", "p13", "p14", "p15"
    };
    getCmd->execute({"user1", "104"});
    std::string expectedOutput = "200 Ok\n\np1 p2 p3 p4 p5 p6 p7 p8 p9 p10";
    EXPECT_EQ(mockUI.lastOutput, expectedOutput);
}

TEST_F(GetCommandTest, NullptrSafetyPreventsCrashes) {
    GetCommand nullCmd(nullptr, nullptr, &mockUI);
    nullCmd.execute({"user1", "104"});
    EXPECT_EQ(mockUI.lastOutput, "400 Bad Request");
}