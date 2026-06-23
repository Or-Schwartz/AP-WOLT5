#include <gtest/gtest.h>
#include <sstream>
#include <string>
#include <vector>

#include "HelpCommand.h"
#include "IUserInterface.h"

class TestUserInterface : public IUserInterface {
public:
    std::string lastOutput;

    std::string readCommand() override { return ""; }

    void writeOutput(const std::string& text) override {
        lastOutput = text;
    }

    void displayError(const std::string& error) override {}
};

TEST(HelpCommandTest, PrintsExpectedHelpText) {
    TestUserInterface ui;
    HelpCommand command(&ui);

    command.execute({});

    const std::string expected =
        "DELETE, arguments: [userid] [productid1] [productid2] ...\n"
        "GET, arguments: [userid] [productid]\n"
        "PATCH, arguments: [userid] [productid1] [productid2] ...\n"
        "POST, arguments: [userid] [productid1] [productid2] ...\n"
        "help";

    EXPECT_EQ(ui.lastOutput, expected);
}

TEST(HelpCommandTest, PrintsExactlyFiveLines) {
    TestUserInterface ui;
    HelpCommand command(&ui);

    command.execute({});

    std::istringstream stream(ui.lastOutput);
    std::vector<std::string> lines;
    std::string line;

    while (std::getline(stream, line)) {
        lines.push_back(line);
    }

    ASSERT_EQ(lines.size(), 5u);
    EXPECT_EQ(lines[0], "DELETE, arguments: [userid] [productid1] [productid2] ...");
    EXPECT_EQ(lines[1], "GET, arguments: [userid] [productid]");
    EXPECT_EQ(lines[2], "PATCH, arguments: [userid] [productid1] [productid2] ...");
    EXPECT_EQ(lines[3], "POST, arguments: [userid] [productid1] [productid2] ...");
    EXPECT_EQ(lines[4], "help");
}

TEST(HelpCommandTest, IgnoresExtraArguments) {
    TestUserInterface ui;
    HelpCommand command(&ui);

    command.execute({"extra", "text"});

    const std::string expected =
        "DELETE, arguments: [userid] [productid1] [productid2] ...\n"
        "GET, arguments: [userid] [productid]\n"
        "PATCH, arguments: [userid] [productid1] [productid2] ...\n"
        "POST, arguments: [userid] [productid1] [productid2] ...\n"
        "help";

    EXPECT_EQ(ui.lastOutput, expected);
}

TEST(HelpCommandTest, DoesNotPrintErrors) {
    TestUserInterface ui;
    HelpCommand command(&ui);

    command.execute({});

    EXPECT_TRUE(ui.lastOutput.find("error") == std::string::npos);
    EXPECT_TRUE(ui.lastOutput.find("400") == std::string::npos);
    EXPECT_TRUE(ui.lastOutput.find("404") == std::string::npos);
}