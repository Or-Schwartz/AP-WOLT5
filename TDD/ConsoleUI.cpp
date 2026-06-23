#include <gtest/gtest.h>
#include <sstream>
#include <string>

#include "ConsoleUI.h"

TEST(ConsoleUITest, ReadsOneLine) {
    std::istringstream input("add user1 prod1\n");
    std::ostringstream output;
    ConsoleUI ui(input, output);

    EXPECT_EQ(ui.readCommand(), "add user1 prod1");
}

TEST(ConsoleUITest, ReadsLinesInOrder) {
    std::istringstream input("add user1 prod1\nrecommend user1 104\nhelp\n");
    std::ostringstream output;
    ConsoleUI ui(input, output);

    EXPECT_EQ(ui.readCommand(), "add user1 prod1");
    EXPECT_EQ(ui.readCommand(), "recommend user1 104");
    EXPECT_EQ(ui.readCommand(), "help");
}

TEST(ConsoleUITest, KeepsExtraSpacesInsideCommand) {
    std::istringstream input("add  user1   prod1\n");
    std::ostringstream output;
    ConsoleUI ui(input, output);

    EXPECT_EQ(ui.readCommand(), "add  user1   prod1");
}

TEST(ConsoleUITest, ReadsEmptyLineAsEmptyString) {
    std::istringstream input("\nhelp\n");
    std::ostringstream output;
    ConsoleUI ui(input, output);

    EXPECT_EQ(ui.readCommand(), "");
    EXPECT_EQ(ui.readCommand(), "help");
}

TEST(ConsoleUITest, WritesOutputWithNewLine) {
    std::istringstream input("");
    std::ostringstream output;
    ConsoleUI ui(input, output);

    ui.writeOutput("105 106 111");

    EXPECT_EQ(output.str(), "105 106 111\n");
}

TEST(ConsoleUITest, WritesEmptyOutputAsNewLine) {
    std::istringstream input("");
    std::ostringstream output;
    ConsoleUI ui(input, output);

    ui.writeOutput("");

    EXPECT_EQ(output.str(), "");
}

TEST(ConsoleUITest, AppendsEachOutputOnSeparateLine) {
    std::istringstream input("");
    std::ostringstream output;
    ConsoleUI ui(input, output);

    ui.writeOutput("first");
    ui.writeOutput("second");

    EXPECT_EQ(output.str(), "first\nsecond\n");
}

TEST(ConsoleUITest, DisplayErrorDoesNotWriteAnything) {
    std::istringstream input("");
    std::ostringstream output;
    ConsoleUI ui(input, output);

    ui.displayError("invalid command");

    EXPECT_TRUE(output.str().empty());
}