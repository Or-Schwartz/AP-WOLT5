cmake_minimum_required(VERSION 3.10)
project(WOLT_Tests)

# Set C++ standard to 17
set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# Download and configure Google Test (GTest)
include(FetchContent)
FetchContent_Declare(
  googletest
  URL https://github.com/google/googletest/archive/refs/tags/v1.14.0.zip
)

# For Windows compatibility and preventing common link errors
set(gtest_force_shared_crt ON CACHE BOOL "" FORCE)
FetchContent_MakeAvailable(googletest)

# Add the src directory to include paths so tests can find headers
include_directories(../src)

# Collect all test source files in the TDD directory
file(GLOB TEST_SOURCES "*.cpp")

# Collect all application source files from src directory
file(GLOB_RECURSE APP_SOURCES "../src/*.cpp")

# Remove main.cpp from the application sources to avoid multiple 'main' definitions
list(FILTER APP_SOURCES EXCLUDE REGEX ".*/main\\.cpp$")

# Define the test executable
add_executable(runTDD ${TEST_SOURCES} ${APP_SOURCES})

# Link against GTest libraries
target_link_libraries(runTDD gtest_main)

# Set the output directory for the binary to keep things organized
set_target_properties(runTDD PROPERTIES RUNTIME_OUTPUT_DIRECTORY "${CMAKE_BINARY_DIR}")