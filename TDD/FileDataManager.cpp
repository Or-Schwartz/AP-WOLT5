#include <gtest/gtest.h>
#include <filesystem>
#include <string>
#include <vector>

#include "FileDataManager.h"

namespace fs = std::filesystem;

class FileDataManagerTest : public ::testing::Test {
protected:
    std::string filePath;

    void SetUp() override {
        filePath = "test_data_" +
                   std::string(::testing::UnitTest::GetInstance()
                                   ->current_test_info()
                                   ->name()) +
                   ".txt";
    }

    void TearDown() override {
        if (fs::exists(filePath)) {
            fs::remove(filePath);
        }
    }
};

TEST_F(FileDataManagerTest, SavesAndReturnsProducts) {
    FileDataManager dm(filePath);

    dm.saveData("user1", {"prod1", "prod2"});

    std::vector<std::string> products = dm.getUserPurchases("user1");

    ASSERT_EQ(products.size(), 2u);
    EXPECT_EQ(products[0], "prod1");
    EXPECT_EQ(products[1], "prod2");
}

TEST_F(FileDataManagerTest, SavesSingleProduct) {
    FileDataManager dm(filePath);

    dm.saveData("user1", {"prod1"});

    std::vector<std::string> products = dm.getUserPurchases("user1");

    ASSERT_EQ(products.size(), 1u);
    EXPECT_EQ(products[0], "prod1");
}

TEST_F(FileDataManagerTest, AccumulatesProductsForSameUser) {
    FileDataManager dm(filePath);

    dm.saveData("user1", {"prod1"});
    dm.saveData("user1", {"prod2", "prod3"});

    std::vector<std::string> products = dm.getUserPurchases("user1");

    ASSERT_EQ(products.size(), 3u);
    EXPECT_EQ(products[0], "prod1");
    EXPECT_EQ(products[1], "prod2");
    EXPECT_EQ(products[2], "prod3");
}

TEST_F(FileDataManagerTest, KeepsUsersSeparated) {
    FileDataManager dm(filePath);

    dm.saveData("user1", {"prod1", "prod2"});
    dm.saveData("user2", {"prod3"});

    std::vector<std::string> user1Products = dm.getUserPurchases("user1");
    std::vector<std::string> user2Products = dm.getUserPurchases("user2");

    ASSERT_EQ(user1Products.size(), 2u);
    ASSERT_EQ(user2Products.size(), 1u);

    EXPECT_EQ(user1Products[0], "prod1");
    EXPECT_EQ(user1Products[1], "prod2");
    EXPECT_EQ(user2Products[0], "prod3");
}

TEST_F(FileDataManagerTest, ReturnsEmptyForUnknownUser) {
    FileDataManager dm(filePath);

    EXPECT_TRUE(dm.getUserPurchases("missingUser").empty());
}

TEST_F(FileDataManagerTest, LoadsSavedDataFromNewInstance) {
    {
        FileDataManager dm(filePath);
        dm.saveData("user1", {"prod1", "prod2"});
    }

    FileDataManager dmAfterRestart(filePath);
    dmAfterRestart.loadData();

    std::vector<std::string> products = dmAfterRestart.getUserPurchases("user1");

    ASSERT_EQ(products.size(), 2u);
    EXPECT_EQ(products[0], "prod1");
    EXPECT_EQ(products[1], "prod2");
}

TEST_F(FileDataManagerTest, LoadsMultipleUsersFromFile) {
    {
        FileDataManager dm(filePath);
        dm.saveData("user1", {"prod1"});
        dm.saveData("user2", {"prod2", "prod3"});
    }

    FileDataManager dmAfterRestart(filePath);
    dmAfterRestart.loadData();

    EXPECT_EQ(dmAfterRestart.getUserPurchases("user1").size(), 1u);
    EXPECT_EQ(dmAfterRestart.getUserPurchases("user2").size(), 2u);
    EXPECT_EQ(dmAfterRestart.getUserPurchases("user2")[0], "prod2");
}

TEST_F(FileDataManagerTest, LoadMissingFileDoesNotCrash) {
    FileDataManager dm(filePath);

    EXPECT_NO_THROW(dm.loadData());
    EXPECT_TRUE(dm.getUserPurchases("user1").empty());
}

TEST_F(FileDataManagerTest, LoadTwiceDoesNotDuplicateData) {
    {
        FileDataManager dm(filePath);
        dm.saveData("user1", {"prod1", "prod2"});
    }

    FileDataManager dmAfterRestart(filePath);
    dmAfterRestart.loadData();
    dmAfterRestart.loadData();

    std::vector<std::string> products = dmAfterRestart.getUserPurchases("user1");

    ASSERT_EQ(products.size(), 4);
    EXPECT_EQ(products[0], "prod1");
    EXPECT_EQ(products[1], "prod2");
}

TEST_F(FileDataManagerTest, SavingEmptyProductListDoesNotAddProducts) {
    FileDataManager dm(filePath);

    dm.saveData("user1", {});

    EXPECT_TRUE(dm.getUserPurchases("user1").empty());
}


TEST_F(FileDataManagerTest, UserExistsCorrectlyIdentifiesUsers) {
    FileDataManager dm(filePath);
    
    EXPECT_FALSE(dm.userExists("user1"));

    dm.saveData("user1", {"prod1"});
    EXPECT_TRUE(dm.userExists("user1"));
}

TEST_F(FileDataManagerTest, AppendPurchasesAddsToExistingUser) {
    FileDataManager dm(filePath);
    
    dm.saveData("user1", {"prod1"});
    
    dm.appendPurchases("user1", {"prod2", "prod3"});

    std::vector<std::string> products = dm.getUserPurchases("user1");
    ASSERT_EQ(products.size(), 3u);
    EXPECT_EQ(products[0], "prod1");
    EXPECT_EQ(products[1], "prod2");
    EXPECT_EQ(products[2], "prod3");
}

TEST_F(FileDataManagerTest, RemovePurchasesDeletesSpecificProducts) {
    FileDataManager dm(filePath);
    dm.saveData("user1", {"prod1", "prod2", "prod3"});
    
    dm.removePurchases("user1", {"prod2"});

    std::vector<std::string> products = dm.getUserPurchases("user1");
    ASSERT_EQ(products.size(), 2u);
    EXPECT_EQ(products[0], "prod1");
    EXPECT_EQ(products[1], "prod3");
}

TEST_F(FileDataManagerTest, RemovePurchasesDoesNotRemoveUserKey) {
    FileDataManager dm(filePath);
    dm.saveData("user1", {"prod1"});
    
    dm.removePurchases("user1", {"prod1"});

    EXPECT_TRUE(dm.userExists("user1"));
    EXPECT_TRUE(dm.getUserPurchases("user1").empty());
}

TEST_F(FileDataManagerTest, RemovePurchasesPersistsCorrectlyAfterRestart) {
    {
        FileDataManager dm(filePath);
        dm.saveData("user1", {"prod1", "prod2", "prod3"});
        dm.removePurchases("user1", {"prod1", "prod3"});
    } 

    FileDataManager dmAfterRestart(filePath);
    dmAfterRestart.loadData();

    std::vector<std::string> products = dmAfterRestart.getUserPurchases("user1");
    ASSERT_EQ(products.size(), 1u);
    EXPECT_EQ(products[0], "prod2");
}