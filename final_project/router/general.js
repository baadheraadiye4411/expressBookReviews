const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();
// Internal data endpoint for asynchronous book requests
public_users.get('/data/books', (req, res) => {
  res.status(200).json(books);
});


public_users.post("/register", (req, res) => {
  const username = req.body.username;
  const password = req.body.password;

  if (!username || !password) {
    return res.status(400).json({
      message: "Username and password are required"
    });
  }

  if (isValid(username)) {
    return res.status(409).json({
      message: "User already exists"
    });
  }

  users.push({
    username: username,
    password: password
  });

  return res.status(201).json({
    message: "User successfully registered. Now you can login"
  });
});

// Get the book list available in the shop
// Get all books using Axios and async/await
public_users.get('/', async (req, res) => {
  try {
    const response = await axios.get(
      'http://localhost:5000/data/books'
    );

    return res.status(200).json(response.data);

  } catch (error) {
    return res.status(500).json({
      message: "Error retrieving books",
      error: error.message
    });
  }
});

// Get book details based on ISBN
// Get book details based on ISBN using Axios and async/await
public_users.get('/isbn/:isbn', async (req, res) => {
  try {
    const response = await axios.get(
      'http://localhost:5000/data/books'
    );

    const isbn = req.params.isbn;
    const book = response.data[isbn];

    if (book) {
      return res.status(200).json(book);
    }

    return res.status(404).json({
      message: "Book not found"
    });

  } catch (error) {
    return res.status(500).json({
      message: "Error retrieving book",
      error: error.message
    });
  }
});
// Get books by author using Axios and async/await
public_users.get('/author/:author', async (req, res) => {
  try {
    const response = await axios.get(
      'http://localhost:5000/data/books'
    );

    const author = req.params.author.toLowerCase();
    const books = response.data;

    const matchedBooks = {};

    Object.keys(books).forEach((isbn) => {
      if (books[isbn].author.toLowerCase() === author) {
        matchedBooks[isbn] = books[isbn];
      }
    });

    if (Object.keys(matchedBooks).length > 0) {
      return res.status(200).json(matchedBooks);
    }

    return res.status(404).json({
      message: "Author not found"
    });

  } catch (error) {
    return res.status(500).json({
      message: "Error retrieving books by author",
      error: error.message
    });
  }
});

// Get all books based on title
// Get books by title using Axios and async/await
public_users.get('/title/:title', async (req, res) => {
  try {
    const response = await axios.get(
      'http://localhost:5000/data/books'
    );

    const title = req.params.title.toLowerCase();
    const books = response.data;

    const matchedBooks = {};

    Object.keys(books).forEach((isbn) => {
      if (books[isbn].title.toLowerCase() === title) {
        matchedBooks[isbn] = books[isbn];
      }
    });

    if (Object.keys(matchedBooks).length > 0) {
      return res.status(200).json(matchedBooks);
    }

    return res.status(404).json({
      message: "Book title not found"
    });

  } catch (error) {
    return res.status(500).json({
      message: "Error retrieving books by title",
      error: error.message
    });
  }
});

// Get book review
public_users.get('/review/:isbn', function (req, res) {
  const isbn = req.params.isbn;

  if (books[isbn]) {
    return res.status(200).json(books[isbn].reviews);
  }

  return res.status(404).json({
    message: "Book not found"
  });
});

module.exports.general = public_users;
