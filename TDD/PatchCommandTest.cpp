#include <gtest/gtest.h>
#include <filesystem>
#include <string>
#include <vector>
#include <stdexcept>

#include "IDataManager.h"
#include "FileDataManager.h"
#include "PatchCommand.h"

namespace fs = std::filesystem;

class PatchCommandTest : public ::testing::Test {
protected:
    std::string filePath;
    IDataManager* dm;

    void SetUp() override {
        // unique file per test so tests don't affect each other
        filePath = "test_data_patch_" +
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
TEST_F(PatchCommandTest, Throws400WhenArgumentsAreEmpty) {
    PatchCommand patchCmd(dm, nullptr);

    EXPECT_THROW({
        try {
            patchCmd.execute({});
        } catch (const std::invalid_argument& e) {
            EXPECT_STREQ(e.what(), "400 Bad Request");
            throw;
        }
    }, std::invalid_argument);
}

// Throws 400 Bad Request when only userID is given (no products)
TEST_F(PatchCommandTest, Throws400WhenMissingProductIds) {
    PatchCommand patchCmd(dm, nullptr);

    EXPECT_THROW({
        try {
            patchCmd.execute({"user1"});
        } catch (const std::invalid_argument& e) {
            EXPECT_STREQ(e.what(), "400 Bad Request");
            throw;
        }
    }, std::invalid_argument);
}

// Throws 404 Not Found when user doesn't exist yet (PATCH requires existing user)
TEST_F(PatchCommandTest, Throws404WhenUserDoesNotExist) {
    PatchCommand patchCmd(dm, nullptr);

    EXPECT_THROW({
        try {
            patchCmd.execute({"user99", "prod101"});
        } catch (const std::runtime_error& e) {
            EXPECT_STREQ(e.what(), "404 Not Found");
            throw;
        }
    }, std::runtime_error);
}

// Successfully adds products to an existing user
TEST_F(PatchCommandTest, SuccessfullyAddsProductsToExistingUser) {
    PatchCommand patchCmd(dm, nullptr);
    dm->saveData("user1", {"prod101"});

    EXPECT_NO_THROW(patchCmd.execute({"user1", "prod202", "prod303"}));

    std::vector<std::string> purchases = dm->getUserPurchases("user1");
    ASSERT_EQ(purchases.size(), 3u);
    EXPECT_EQ(purchases[0], "prod101");
    EXPECT_EQ(purchases[1], "prod202");
    EXPECT_EQ(purchases[2], "prod303");
}

// Multiple consecutive PATCHes on the same user all work correctly
TEST_F(PatchCommandTest, MultipleConsecutivePatchesWorkCorrectly) {
    PatchCommand patchCmd(dm, nullptr);
    dm->saveData("user1", {"prod101"});

    EXPECT_NO_THROW(patchCmd.execute({"user1", "prod202"}));
    EXPECT_NO_THROW(patchCmd.execute({"user1", "prod303"}));

    std::vector<std::string> purchases = dm->getUserPurchases("user1");
    ASSERT_EQ(purchases.size(), 3u);
}