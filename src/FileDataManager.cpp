#include "FileDataManager.h"
#include "IDataManager.h"
#include <string>
#include <vector>
#include <fstream>
#include <sstream>
#include <map>
#include <algorithm>
FileDataManager::FileDataManager(std::string fp) : filePath(fp) {}
//saves the data that is given to him and puts the data into the files.
void FileDataManager::saveData(const std::string& userId, const std::vector<std::string>& productIds){
    std::ofstream outFile(filePath, std::ios_base::app);
    if(!outFile.is_open()){
        return;
    }
    outFile << userId;
    for(const std::string& pId : productIds){
        outFile << " " << pId;
    }
    outFile << std::endl;
    outFile.close();
    for (const std::string& pId : productIds) {
        memoryData[userId].push_back(pId);
    }

}
//loads data that is already saved from the files into memoryData which
//we can utilize more easily insted of pulling them from the files each time.
void FileDataManager::loadData(){
    std::ifstream inFile(filePath);
    if(!inFile.is_open()){
        return;
    }
    std::string line;
    while(std::getline(inFile,line)){
        //"filters" the first word which is the userID
        std::stringstream ss(line);
        std::string userId;
        ss >> userId;

        //puts all the products of the user into the map which we can utilize easily.
        std::string productId;
        while (ss >> productId) {
            memoryData[userId].push_back(productId);
        }
    }
    inFile.close();
}
//returns all the user purchases that are already saved.
std::vector<std::string> FileDataManager::getUserPurchases(const std::string& userId){
    auto it = memoryData.find(userId);
    if (it != memoryData.end()) {
        return it->second;
    }
    return std::vector<std::string>();
}
//returns a map that contains all the user purchases from all the users.
std::map<std::string, std::vector<std::string>> FileDataManager::getAllData(){
    return memoryData;
}
bool FileDataManager::checkUserExists(const std::string& userId) {
    return memoryData.find(userId) != memoryData.end();
}
//this function updates the data file if there occures any changes
//for example deleting or adding data.
void FileDataManager::updateFile() {
    //get the file and check if its open.
    std::ofstream outFile(filePath, std::ios::trunc);
    if (!outFile.is_open()) return;
    //going over all the current data and updating the file with the current data using the memoryData map.
    for (const auto& pair : memoryData) {
        outFile << pair.first;
        for (const std::string& pId : pair.second) {
            outFile << " " << pId;
        }
        outFile << std::endl;
    }
    outFile.close();
}
//checks in the memoryData map if the user exists and if so returns true else returns false.
bool FileDataManager::userExists(const std::string& userId){
    return memoryData.find(userId) != memoryData.end();
}
//add purchases to the memoryData map and updates the file (for a single user).
void FileDataManager::appendPurchases(const std::string& userId, const std::vector<std::string>& productIds){
    //adds the products into the correct place in the data map for each product added.
    for (const std::string& pId : productIds) {
        memoryData[userId].push_back(pId);
    }
    //updates the file of the current data.
    updateFile();
}
//gets a user and products (that are already in the map and this check occures in DeleteCommand)
// and removes those products from the memoryData map and the file (for the user).
void FileDataManager::removePurchases(const std::string& userId, const std::vector<std::string>& productIds){
    auto& purchases = memoryData[userId];
    //removes all the products that we got from the user in memoryData map and then we update the file.
    for (const std::string& pIdToRemove : productIds) {
        purchases.erase(std::remove(purchases.begin(), purchases.end(), pIdToRemove),purchases.end());
    }
    updateFile();
}
