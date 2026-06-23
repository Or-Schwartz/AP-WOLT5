cmake_minimum_required(VERSION 3.10)
project(WOLT_App)

set(CMAKE_CXX_STANDARD 17)

include_directories(.)

file(GLOB ALL_SOURCES "*.cpp")

list(REMOVE_ITEM ALL_SOURCES "${CMAKE_CURRENT_SOURCE_DIR}/main.cpp")

add_executable(server_app main.cpp ${ALL_SOURCES})
target_link_libraries(server_app pthread)

file(GLOB TEST_SOURCES "../TDD/*.cpp")

if(TEST_SOURCES)
    add_executable(unittests ${TEST_SOURCES} ${ALL_SOURCES})
    target_link_libraries(unittests pthread gtest gtest_main)
endif()