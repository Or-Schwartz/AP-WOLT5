#include <gtest/gtest.h>
#include <map>
#include <vector>
#include <string>
#include <algorithm> 

#include "AddCommand.h"
#include "IDataManager.h"

class TestDataManager : public IDataManager {
public:
    std::map<std::string, std::vector<std::string>> data;

    void saveData(const std::string& userId,
                  const std::vector<std::string>& productIds) override {
        for (const auto& product : productIds) {
            data[userId].push_back(product);
        }
    }

    void loadData() override {}

    std::vector<std::string> getUserPurchases(const std::string& userId) override {
        if (data.count(userId)) return data[userId];
        return {};
    }

    std::map<std::string, std::vector<std::string>> getAllData() override {
        return data;
    }

    // checks if user key exists in the map.
    bool checkUserExists(const std::string& userId) override {
        return data.count(userId) > 0;
    }

    // same as checkUserExists, used by DeleteCommand.
    bool userExists(const std::string& userId) override {
        return data.count(userId) > 0;
    }

    // adds products to existing user.
    void appendPurchases(const std::string& userId, const std::vector<std::string>& productIds) override {
        for (const auto& p : productIds) data[userId].push_back(p);
    }

    // removes specific products from a user.
    void removePurchases(const std::string& userId, const std::vector<std::string>& productIds) override {
        if (data.count(userId)) {
            auto& vec = data[userId];
            for (const auto& p : productIds) {
                vec.erase(std::remove(vec.begin(), vec.end(), p), vec.end());
            }
        }
    }
};

TEST(AddCommandTest, SavesProductsForUser) {
    TestDataManager dm;
    AddCommand command(&dm);

    command.execute({"user1", "prod1", "prod2"});

    std::vector<std::string> products = dm.getUserPurchases("user1");

    ASSERT_EQ(products.size(), 2u);
    EXPECT_EQ(products[0], "prod1");
    EXPECT_EQ(products[1], "prod2");
}

TEST(AddCommandTest, SavesSingleProduct) {
    TestDataManager dm;
    AddCommand command(&dm);

    command.execute({"user1", "prod1"});

    std::vector<std::string> products = dm.getUserPurchases("user1");

    ASSERT_EQ(products.size(), 1u);
    EXPECT_EQ(products[0], "prod1");
}

TEST(AddCommandTest, AccumulatesProductsAcrossCalls) {
    TestDataManager dm;
    AddCommand command(&dm);

    command.execute({"user1", "prod1"});
    command.execute({"user1", "prod2", "prod3"});

    std::vector<std::string> products = dm.getUserPurchases("user1");

    ASSERT_EQ(products.size(), 3u);
    EXPECT_EQ(products[0], "prod1");
    EXPECT_EQ(products[1], "prod2");
    EXPECT_EQ(products[2], "prod3");
}

TEST(AddCommandTest, KeepsUsersSeparated) {
    TestDataManager dm;
    AddCommand command(&dm);

    command.execute({"user1", "prod1"});
    command.execute({"user2", "prod2", "prod3"});

    std::vector<std::string> user1Products = dm.getUserPurchases("user1");
    std::vector<std::string> user2Products = dm.getUserPurchases("user2");

    ASSERT_EQ(user1Products.size(), 1u);
    ASSERT_EQ(user2Products.size(), 2u);

    EXPECT_EQ(user1Products[0], "prod1");
    EXPECT_EQ(user2Products[0], "prod2");
    EXPECT_EQ(user2Products[1], "prod3");
}

TEST(AddCommandTest, IgnoresInputWithoutProducts) {
    TestDataManager dm;
    AddCommand command(&dm);

    command.execute({"user1"});

    EXPECT_TRUE(dm.getUserPurchases("user1").empty());
}

TEST(AddCommandTest, EmptyArgsDoNotCrash) {
    TestDataManager dm;
    AddCommand command(&dm);

    EXPECT_NO_THROW(command.execute({}));
}

TEST(AddCommandTest, InvalidInputDoesNotChangeExistingData) {
    TestDataManager dm;
    AddCommand command(&dm);

    command.execute({"user1", "prod1"});
    command.execute({"user1"});

    std::vector<std::string> products = dm.getUserPurchases("user1");

    ASSERT_EQ(products.size(), 1u);
    EXPECT_EQ(products[0], "prod1");
}

TEST(AddCommandTest, KeepsProductOrder) {
    TestDataManager dm;
    AddCommand command(&dm);

    command.execute({"user1", "prod3", "prod1", "prod2"});

    std::vector<std::string> products = dm.getUserPurchases("user1");

    ASSERT_EQ(products.size(), 3u);
    EXPECT_EQ(products[0], "prod3");
    EXPECT_EQ(products[1], "prod1");
    EXPECT_EQ(products[2], "prod2");
}