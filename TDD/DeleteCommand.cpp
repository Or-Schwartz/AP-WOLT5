#include <gtest/gtest.h>
#include <filesystem>
#include <string>
#include <vector>

#include "IDataManager.h"
#include "FileDataManager.h"
#include "DeleteCommand.h"
#include "IUserInterface.h"

namespace fs = std::filesystem;

class MockUIDelete : public IUserInterface {
public:
    std::string lastOutput;

    std::string readCommand() override { return ""; }
    
    void writeOutput(const std::string& text) override {
        lastOutput = text;
    }
    
    void displayError(const std::string& error) override {}
};

class DeleteCommandTest : public ::testing::Test {
protected:
    std::string filePath;
    IDataManager* dm;
    MockUIDelete mockUI;
    DeleteCommand* deleteCmd;

    void SetUp() override {
        filePath = "test_data_delete_" + std::string(::testing::UnitTest::GetInstance()->current_test_info()->name()) + ".txt";
        dm = new FileDataManager(filePath);
        deleteCmd = new DeleteCommand(dm, &mockUI);
    }

    void TearDown() override {
        delete deleteCmd;
        delete dm;

        if (fs::exists(filePath)) {
            fs::remove(filePath);
        }
    }
};

TEST_F(DeleteCommandTest, Outputs400WhenArgumentsAreEmpty) {
    std::vector<std::string> args = {};
    deleteCmd->execute(args);
    EXPECT_EQ(mockUI.lastOutput, "400 Bad Request");
}

TEST_F(DeleteCommandTest, Outputs400WhenMissingProductIds) {
    std::vector<std::string> args = {"user1"};
    deleteCmd->execute(args);
    EXPECT_EQ(mockUI.lastOutput, "400 Bad Request");
}

TEST_F(DeleteCommandTest, Outputs404WhenUserDoesNotExist) {
    std::vector<std::string> args = {"user1", "prod101"};
    deleteCmd->execute(args);
    EXPECT_EQ(mockUI.lastOutput, "404 Not Found");
}

TEST_F(DeleteCommandTest, SuccessfullyDeletesSingleProduct) {
    dm->saveData("user1", {"prod101", "prod102", "prod103"});
    std::vector<std::string> args = {"user1", "prod102"};
    deleteCmd->execute(args);

    std::vector<std::string> remaining = dm->getUserPurchases("user1");
    ASSERT_EQ(remaining.size(), 2u);
    EXPECT_EQ(remaining[0], "prod101");
    EXPECT_EQ(remaining[1], "prod103");
    EXPECT_EQ(mockUI.lastOutput, "204 No Content");
}

TEST_F(DeleteCommandTest, SuccessfullyDeletesMultipleProducts) {
    dm->saveData("user1", {"prod101", "prod102", "prod103", "prod104"});
    std::vector<std::string> args = {"user1", "prod101", "prod104"};
    deleteCmd->execute(args);

    std::vector<std::string> remaining = dm->getUserPurchases("user1");
    ASSERT_EQ(remaining.size(), 2u);
    EXPECT_EQ(remaining[0], "prod102");
    EXPECT_EQ(remaining[1], "prod103");
    EXPECT_EQ(mockUI.lastOutput, "204 No Content");
}

TEST_F(DeleteCommandTest, DeletingAllProductsLeavesUserEmpty) {
    dm->saveData("user1", {"prod101"});
    std::vector<std::string> args = {"user1", "prod101"};
    deleteCmd->execute(args);

    EXPECT_TRUE(dm->getUserPurchases("user1").empty());
    EXPECT_TRUE(dm->userExists("user1")); 
    EXPECT_EQ(mockUI.lastOutput, "204 No Content");
}

TEST_F(DeleteCommandTest, DeletingUnwatchedProductDoesNotThrow) {
    dm->saveData("user1", {"prod101", "prod102"});
    std::vector<std::string> args = {"user1", "prod999"};
    deleteCmd->execute(args);

    std::vector<std::string> remaining = dm->getUserPurchases("user1");
    ASSERT_EQ(remaining.size(), 2u);
    EXPECT_EQ(mockUI.lastOutput, "204 No Content");
}

TEST_F(DeleteCommandTest, MultipleConsecutiveDeletesWorkCorrectly) {
    dm->saveData("user1", {"prod101", "prod102", "prod103"});
    deleteCmd->execute({"user1", "prod101"});
    deleteCmd->execute({"user1", "prod103"});

    std::vector<std::string> remaining = dm->getUserPurchases("user1");
    ASSERT_EQ(remaining.size(), 1u);
    EXPECT_EQ(remaining[0], "prod102");
}