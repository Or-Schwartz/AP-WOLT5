#ifndef IDATAMANAGER_H
#define IDATAMANAGER_H
#include <string>
#include <vector>
#include <map>

// Manages all data loading/saving operations.
class IDataManager {
    public:
        virtual ~IDataManager() = default;
        // Saves user purchases to storage.
        virtual void saveData(const std::string& userId, const std::vector<std::string>& productIds) = 0;
        // Loads saved data into memory.
        virtual void loadData() = 0;
        // Returns all purchases for a specific user.
        virtual std::vector<std::string> getUserPurchases(const std::string& userId) = 0;
        // Returns all purchases from all users.
        virtual std::map<std::string, std::vector<std::string>> getAllData() = 0;
        // Returns true if the user already exists.
        virtual bool checkUserExists(const std::string& userId) = 0;
        //checks in the memoryData map if the user exists and if so returns true else returns false.
        virtual bool userExists(const std::string& userId) = 0;
        //add purchases to the memoryData map and updates the file (for a single user).
        virtual void appendPurchases(const std::string& userId, const std::vector<std::string>& productIds) = 0;
        //gets a user and products (that are already in the map and this check occures in DeleteCommand)
        // and removes those products from the memoryData map and the file (for the user).
        virtual void removePurchases(const std::string& userId, const std::vector<std::string>& productIds) = 0;
};

#endif