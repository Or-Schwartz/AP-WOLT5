#include "HelpCommand.h"

HelpCommand::HelpCommand(IUserInterface* ui) : ui(ui) {}

void HelpCommand::execute(const std::vector<std::string>& args) {
    std::string helpcommand = 
    "DELETE, arguments: [userid] [productid1] [productid2] ...\n"
    "GET, arguments: [userid] [productid]\n"
    "PATCH, arguments: [userid] [productid1] [productid2] ...\n"
    "POST, arguments: [userid] [productid1] [productid2] ...\n"
    "help";
    ui->writeOutput(helpcommand);
}