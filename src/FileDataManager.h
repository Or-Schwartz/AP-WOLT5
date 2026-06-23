#ifndef FILEDATAMANAGER_H
#define FILEDATAMANAGER_H
#include "IDataManager.h"
#include <string>
#include <vector>
#include <map>

// this class will manage all the data (from files or not from files) using 4 basic functions
// the functions allow him to load data into something, to save data and to get the user purchases
// which is essential in order to keep the data from the user.
class FileDataManager : public IDataManager {
private:
    std::string filePath;
    std::map<std::string, std::vector<std::string>> memoryData;
    //this function updates the data file if there occures any changes
    //for example deleting or adding data.
    void updateFile();

public:
    //constructor.
    FileDataManager(std::string fp);
    
    // saves the data that is given to him and puts the data into the files.
    void saveData(const std::string& userId, const std::vector<std::string>& productIds) override;
    
    // loads data that is already saved from the files into memoryData which
    // we can utilize more easily insted of pulling them from the files each time.
    void loadData() override;
    
    // returns all the user purchases that are already saved for a specific user.
    std::vector<std::string> getUserPurchases(const std::string& userId) override;

    //returns a map that contains all the user purchases from all the users.
    std::map<std::string, std::vector<std::string>> getAllData() override;
// Returns true if the user already exists in memory.
bool checkUserExists(const std::string& userId) override;
    //checks in the memoryData map if the user exists and if so returns true else returns false.
    bool userExists(const std::string& userId);
    //add purchases to the memoryData map and updates the file (for a single user).
    void appendPurchases(const std::string& userId, const std::vector<std::string>& productIds);
    //gets a user and products (that are already in the map and this check occures in DeleteCommand)
    // and removes those products from the memoryData map and the file (for the user).
    void removePurchases(const std::string& userId, const std::vector<std::string>& productIds);
};
#endif