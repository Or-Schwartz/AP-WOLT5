FROM gcc:latest

RUN apt-get update && apt-get install -y cmake python3 libgtest-dev && rm -rf /var/lib/apt/lists/*

WORKDIR /usr/app

COPY . .

RUN mkdir -p data && touch data/userdata.txt

WORKDIR /usr/app/src
RUN mkdir -p build && cd build && cmake .. && make

WORKDIR /usr/app
ENV STORAGE_DIR=/usr/app/data