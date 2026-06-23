FROM gcc:latest

# Install cmake
RUN apt-get update && apt-get install -y cmake

# Work from the project root
WORKDIR /usr/AP-WOLT

# Copy the entire project
COPY . .

# Move to TDD directory to build tests
WORKDIR /usr/AP-WOLT/TDD

# Create build directory and compile
RUN mkdir build
WORKDIR /usr/AP-WOLT/TDD/build

# running the cmake
RUN cmake .. && make
# Command to run tests
CMD ["./runTDD"]