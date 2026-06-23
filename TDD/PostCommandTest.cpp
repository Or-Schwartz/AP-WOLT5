#include <gtest/gtest.h>
#include <filesystem>
#include <string>
#include <vector>
#include <stdexcept>

#include "IDataManager.h"
#include "FileDataManager.h"
#include "PostCommand.h"

namespace fs = std::filesystem;

class PostCommandTest : public ::testing::Test {
protected:
    std::string filePath;
    IDataManager* dm;

    void SetUp() override {
        // unique file per test so tests don't affect each other
        filePath = "test_data_post_" +
                   std::string(::testing::UnitTest::GetInstance()->current_test_info()->name()) +
                   ".txt";
        dm = new FileDataManager(filePath);
    }

    void TearDown() override {
        delete dm;
        if (fs::exists(filePath)) {
            fs::remove(filePath);
        }
    }
};

// Throws 400 Bad Request when no arguments are given
TEST_F(PostCommandTest, Throws400WhenArgumentsAreEmpty) {
    PostCommand postCmd(dm, nullptr);

    EXPECT_THROW({
        try {
            postCmd.execute({});
        } catch (const std::invalid_argument& e) {
            EXPECT_STREQ(e.what(), "400 Bad Request");
            throw;
        }
    }, std::invalid_argument);
}

// Throws 400 Bad Request when only userID is given (no products)
TEST_F(PostCommandTest, Throws400WhenMissingProductIds) {
    PostCommand postCmd(dm, nullptr);

    EXPECT_THROW({
        try {
            postCmd.execute({"user1"});
        } catch (const std::invalid_argument& e) {
            EXPECT_STREQ(e.what(), "400 Bad Request");
            throw;
        }
    }, std::invalid_argument);
}

// Successfully creates a new user with products
TEST_F(PostCommandTest, SuccessfullyCreatesNewUser) {
    PostCommand postCmd(dm, nullptr);

    EXPECT_NO_THROW(postCmd.execute({"user1", "prod101", "prod102"}));

    std::vector<std::string> purchases = dm->getUserPurchases("user1");
    ASSERT_EQ(purchases.size(), 2u);
    EXPECT_EQ(purchases[0], "prod101");
    EXPECT_EQ(purchases[1], "prod102");
}

// Throws 404 Not Found when user already exists (POST requires new user)
TEST_F(PostCommandTest, Throws404WhenUserAlreadyExists) {
    PostCommand postCmd(dm, nullptr);
    dm->saveData("user1", {"prod101"});

    EXPECT_THROW({
        try {
            postCmd.execute({"user1", "prod200"});
        } catch (const std::runtime_error& e) {
            EXPECT_STREQ(e.what(), "404 Not Found");
            throw;
        }
    }, std::runtime_error);
}

// Two different users can both be POST-ed successfully
TEST_F(PostCommandTest, TwoDifferentUsersSucceeds) {
    PostCommand postCmd(dm, nullptr);

    EXPECT_NO_THROW(postCmd.execute({"user1", "prod101"}));
    EXPECT_NO_THROW(postCmd.execute({"user2", "prod202"}));

    EXPECT_TRUE(dm->userExists("user1"));
    EXPECT_TRUE(dm->userExists("user2"));
}