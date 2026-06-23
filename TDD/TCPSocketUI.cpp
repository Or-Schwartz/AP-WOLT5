#include <gtest/gtest.h>
#include <sys/socket.h>
#include <unistd.h>
#include <string>
#include <stdexcept>
#include "TcpSocketUI.h"

class TcpSocketUITest : public ::testing::Test {
protected:
    int fds[2]; // שינינו מ-fd ל-fds
    TcpSocketUI* ui;

    void SetUp() override {
        // Creating a pair of connected sockets for testing
        // fds[0] is like the client, fds[1] is like the server
        ASSERT_EQ(socketpair(AF_UNIX, SOCK_STREAM, 0, fds), 0); // הותאם ל-fds
        ui = new TcpSocketUI(fds[1]);
    }

    void TearDown() override {
        delete ui;
        close(fds[0]);
        close(fds[1]);
    }
};

//Verify reading a command stops at newline and ignores carriage returns
TEST_F(TcpSocketUITest, ReadCommandReadsUntilNewline) {
    std::string mockI = "GET 1 101\r\n";
    write(fds[0], mockI.c_str(), mockI.length());

    std::string result = ui->readCommand();

    EXPECT_EQ(result, "GET 1 101"); 
}

//Verify thaat writing output automatically appends a newline character
TEST_F(TcpSocketUITest, WriteOutputAppendsNewline) {
    ui->writeOutput("200 Ok");

    char buffer[256] = {0};
    int bytesRead = read(fds[0], buffer, sizeof(buffer) - 1);
    
    ASSERT_GT(bytesRead, 0); 
    EXPECT_STREQ(buffer, "200 Ok\n");
}

//Verify good behavior when the client closes the connection
TEST_F(TcpSocketUITest, ReadCommandHandlesClientDisconnect) {
    // The client disconnected
    close(fds[0]); 

    // Should not block
    std::string result = ui->readCommand();
    EXPECT_EQ(result, "");
}

//Verify exception handling on invalid socket descriptors
TEST_F(TcpSocketUITest, WriteOutputThrowsOnInvalidSocket) {
    // Initialize with an invalid file descriptor
    TcpSocketUI broken(-1);
    
    EXPECT_THROW(broken.writeOutput("Should Fail"), std::runtime_error);
}