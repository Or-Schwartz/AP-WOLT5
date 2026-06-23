#ifndef APP_H
#define APP_H

#include "IUserInterface.h"
#include "ICommandFactory.h"

class App {
    private:
        IUserInterface* ui;
        ICommandFactory* factory;
    public:
        App(IUserInterface* ui, ICommandFactory* factory);
        ~App();
        // Runs the main loop.
        void run();
};

#endif