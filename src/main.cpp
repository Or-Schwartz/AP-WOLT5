#include "App.h"
#include "ConsoleUI.h"
#include "FileDataManager.h"
#include "BasicRecommendationEngine.h"
#include "CommandFactory.h"
#include <string>

int main() {
    IUserInterface* ui        = new ConsoleUI();
    IDataManager* dm          = new FileDataManager("data/userdata.txt");
    IRecommendationEngine* re = new BasicRecommendationEngine(dm);
    dm->loadData();

    ICommandFactory* factory = new CommandFactory(dm, ui, re);
    App app(ui, factory);
    app.run();
}