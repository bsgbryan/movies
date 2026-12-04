movies
======

Hey! Thanks for checking this out! Below are the details covering how to run the project locally.

To be clear: **Absolutely no AI was used at any point in any way for this project**. This was all artisanally hand-crafted 🧐

Setup
-----

```bash
curl -fsSL https://bun.sh/install | bash # Installs Bun
bun i -g @bsgbryan/jyn # Install jyn; the http/WebSocket server this project runs on
# cd into whatever directory you want the project
git clone git@github.com:bsgbryan/movies.git
cd movies
bun i # Installs project dependencies
jyn -i 1 # Starts jyn
```

The Test Client
---------------

I implemented a simple test client for this project. Nothing fancy, I just thought it'd be a nice way to demonstrate the API functionality and show that the ACs have been satisfied.

To use the test client, just navigate to http://localhost:1138/index.html

A nod to Bun
------------

This project was created using `bun init` in bun v1.4.2. [Bun](https://bun.com) is a fast all-in-one JavaScript runtime.
